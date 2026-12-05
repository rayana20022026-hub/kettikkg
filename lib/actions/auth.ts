"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession, getSession } from "@/lib/session";
import { sendPasswordResetEmail } from "@/lib/mailer";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export type AuthState =
  | { errors?: Record<string, string[]>; message?: string; localFallback?: boolean; registered?: boolean }
  | undefined;

// ── Register ──────────────────────────────────────────────────────────────────

export async function register(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const role = formData.get("role") as string;
  const fullName = (formData.get("fullName") as string)?.trim();
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const phone = (formData.get("phone") as string)?.trim();
  const password = formData.get("password") as string;
  const lang = (formData.get("lang") as string) || "ru";
  const safeLang = ["ru", "kg", "en"].includes(lang) ? lang : "ru";

  const currentSession = await getSession();
  if (currentSession) redirect(`/${safeLang}`);

  const balance = 1000;

  async function continueWithLocalAccount(): Promise<AuthState> {
    await createSession({
      userId: `local-${randomUUID()}`,
      role: role as "PASSENGER" | "DRIVER",
      fullName,
      phone: phone || undefined,
      email: email || undefined,
      balance,
      verified: role !== "DRIVER",
    });
    return { localFallback: true };
  }

  // Basic validation
  const errors: Record<string, string[]> = {};
  if (!fullName || fullName.length < 2)
    errors.fullName = ["Аты-жөнү 2 символдон кем болбосун"];
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = ["Туура email жазыңыз"];
  if (!password || password.length < 6)
    errors.password = ["Сырсөз 6 символдон кем болбосун"];
  if (!["PASSENGER", "DRIVER"].includes(role))
    errors.role = ["Ролду тандаңыз"];

  if (role === "DRIVER") {
    const carModel = (formData.get("carModel") as string)?.trim();
    const carNumber = (formData.get("carNumber") as string)?.trim();
    if (!carModel) errors.carModel = ["Унаанын маркасын жазыңыз"];
    if (!carNumber) errors.carNumber = ["Мамлекеттик номерди жазыңыз"];
  }

  if (Object.keys(errors).length > 0) return { errors };

  // Check email uniqueness
  let existing;
  try {
    existing = await prisma.user.findFirst({
      where: { email },
      select: { id: true },
    });
  } catch {
    return await continueWithLocalAccount();
  }
  if (existing) return { errors: { email: ["Бул email катталган"] } };

  const passwordHash = await bcrypt.hash(password, 12);

  // phone is optional contact info; keep it unique only if provided
  let phoneConflict = false;
  if (phone) {
    try {
      const withPhone = await prisma.user.findUnique({ where: { phone }, select: { id: true } });
      if (withPhone) phoneConflict = true;
    } catch { /* ignore */ }
  }
  if (phoneConflict) return { errors: { phone: ["Бул номер катталган"] } };

  const driverFields =
    role === "DRIVER"
      ? {
          licenseNumber: (formData.get("licenseNumber") as string)?.trim() || null,
          carModel: (formData.get("carModel") as string)?.trim(),
          carNumber: (formData.get("carNumber") as string)?.trim(),
          paymentDetails: (formData.get("paymentDetails") as string)?.trim() || null,
          about: (formData.get("about") as string)?.trim() || null,
          balance: 1000,
          verified: false,
          driverStatus: "pending",
        }
      : {};

  let user;
  try {
    user = await prisma.user.create({
      data: {
        fullName,
        phone: phone || `email-${randomUUID().slice(0, 8)}`, // phone is DB-required; use placeholder if not given
        email,
        password: passwordHash,
        role,
        ...driverFields,
      },
    });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? (error as { code: string }).code : undefined;
    if (code === "P2002") {
      return { errors: { email: ["Бул email катталган"] } };
    }
    return await continueWithLocalAccount();
  }

  await createSession({
    userId: user.id,
    role: user.role as "PASSENGER" | "DRIVER",
    fullName: user.fullName,
    phone: user.phone,
    email: user.email ?? undefined,
    balance: user.balance,
    verified: user.verified,
    driverStatus: user.driverStatus ?? "none",
  });

  return { registered: true };
}

// ── Login ─────────────────────────────────────────────────────────────────────

export async function login(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const emailOrPhone = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;
  const lang = (formData.get("lang") as string) || "ru";
  const next = (formData.get("next") as string) || "";
  const safeLang = ["ru", "kg", "en"].includes(lang) ? lang : "kg";

  const errors: Record<string, string[]> = {};
  if (!emailOrPhone) errors.email = ["Email жазыңыз"];
  if (!password) errors.password = ["Сырсөздү жазыңыз"];
  if (Object.keys(errors).length > 0) return { errors };

  let user;
  try {
    // Allow login by email OR phone (for backwards compat)
    const isEmail = emailOrPhone.includes("@");
    user = await prisma.user.findFirst({
      where: isEmail ? { email: emailOrPhone } : { phone: emailOrPhone },
    });
  } catch {
    return { message: "Базага туташуу катасы. Кийинчерээк кайра аракет кылыңыз." };
  }

  if (!user) {
    return { message: "Email же сырсөз туура эмес" };
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return { message: "Email же сырсөз туура эмес" };
  }

  if (user.isBlocked) {
    return { message: "Аккаунтуңуз блокталган. Администраторго кайрылыңыз." };
  }

  const driverStatus = user.driverStatus ?? "none";

  await createSession({
    userId: user.id,
    role: user.role as "PASSENGER" | "DRIVER",
    fullName: user.fullName,
    phone: user.phone,
    email: user.email ?? undefined,
    balance: user.balance,
    verified: user.verified,
    driverStatus,
  });

  // Gate pending / rejected drivers
  if (user.role === "DRIVER" && (driverStatus === "pending" || driverStatus === "rejected")) {
    redirect(`/${safeLang}/driver-pending`);
  }

  // Approved drivers go to the private driver dashboard (locale-aware)
  if (user.role === "DRIVER" && (driverStatus === "approved" || user.verified)) {
    redirect(`/${safeLang}/driver`);
  }

  redirect(
    next === `/${safeLang}` || next.startsWith(`/${safeLang}/`) || next.startsWith(`/${safeLang}?`)
      ? next
      : `/${safeLang}`,
  );
}

// ── Request password reset (step 1 — send email) ──────────────────────────────

export type ResetState =
  | { step: "sent"; email: string; devResetUrl?: string }
  | { step: "done" }
  | { step: "error"; message: string }
  | undefined;

export async function requestPasswordReset(
  _state: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const lang = (formData.get("lang") as string) || "ru";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { step: "error", message: "Введите корректный email" };
  }

  let user;
  try {
    user = await prisma.user.findFirst({ where: { email } });
  } catch (e) {
    const message = e instanceof Error ? e.message : "unknown";
    console.error("[password-reset] DB lookup failed:", message);
    // Distinguish connection issues from schema/validation issues
    const isConnection =
      message.includes("Can't reach database server") ||
      message.includes("connect ECONNREFUSED") ||
      message.includes("Timed out") ||
      message.includes("P1001");
    return {
      step: "error",
      message: isConnection
        ? "База данных недоступна. Проверьте подключение и попробуйте позже."
        : `Ошибка базы данных: ${message}`,
    };
  }

  // Always return success to avoid email enumeration
  if (!user) {
    return { step: "sent", email };
  }

  // Generate token
  const token = randomUUID();
  const exp = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: token, resetTokenExp: exp },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "unknown";
    console.error("[password-reset] Token save failed:", message);
    return { step: "error", message: `Не удалось создать токен сброса: ${message}` };
  }

  const resetUrl = `${APP_URL}/${lang}/auth/reset-password?token=${token}`;

  // Determine if SMTP is configured
  const smtpConfigured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS,
  );

  try {
    await sendPasswordResetEmail({ to: email, resetUrl, locale: lang });
  } catch (err) {
    console.error("[password-reset] Failed to send email:", err);
    // Don't fail — the dev fallback below may still be usable
  }

  // DEV FALLBACK: always log to console for testing
  console.log(
    `\n[password-reset] 🔗 Reset link for ${email}:\n${resetUrl}\n(Expires: ${exp.toISOString()})\n`,
  );

  // In development without SMTP, include the reset URL in the state
  // so it can be shown as a dev notification in the UI for testing.
  const includeInState =
    !smtpConfigured && process.env.NODE_ENV !== "production";

  return {
    step: "sent",
    email,
    ...(includeInState ? { devResetUrl: resetUrl } : {}),
  };
}

// ── Confirm password reset (step 2 — set new password) ───────────────────────

export type ConfirmResetState =
  | { ok: true }
  | { error: string }
  | undefined;

export async function confirmPasswordReset(
  _state: ConfirmResetState,
  formData: FormData,
): Promise<ConfirmResetState> {
  const token = (formData.get("token") as string)?.trim();
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!token) return { error: "Недействительная ссылка сброса" };
  if (!newPassword || newPassword.length < 6) return { error: "Пароль должен содержать минимум 6 символов" };
  if (newPassword !== confirmPassword) return { error: "Пароли не совпадают" };

  let user;
  try {
    user = await prisma.user.findFirst({
      where: { resetToken: token },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "unknown";
    console.error("[password-reset] Token lookup failed:", message);
    const isConnection =
      message.includes("Can't reach database server") ||
      message.includes("connect ECONNREFUSED") ||
      message.includes("P1001");
    return {
      error: isConnection
        ? "База данных недоступна. Попробуйте позже."
        : `Ошибка базы данных: ${message}`,
    };
  }

  if (!user || !user.resetTokenExp || user.resetTokenExp < new Date()) {
    return { error: "Ссылка недействительна или устарела. Запросите новую." };
  }

  const hash = await bcrypt.hash(newPassword, 12);
  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hash, resetToken: null, resetTokenExp: null },
    });
  } catch (e) {
    console.error("[password-reset] Password update failed:", e instanceof Error ? e.message : e);
    return { error: "Не удалось сохранить новый пароль. Попробуйте снова." };
  }

  return { ok: true };
}

// ── Change Password (authenticated user) ─────────────────────────────────────

export type ChangePasswordState =
  | { ok: true }
  | { error: string }
  | undefined;

export async function changePassword(
  _state: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const session = await getSession();
  if (!session || session.userId.startsWith("local-")) {
    return { error: "Не авторизован" };
  }

  const currentPassword = formData.get("currentPassword") as string;
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return { error: "Новый пароль должен содержать минимум 6 символов" };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Пароли не совпадают" };
  }

  let user;
  try {
    user = await prisma.user.findUnique({ where: { id: session.userId } });
  } catch {
    return { error: "Ошибка соединения с базой данных" };
  }
  if (!user) return { error: "Пользователь не найден" };

  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) return { error: "Текущий пароль введён неверно" };

  const hash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: session.userId }, data: { password: hash } });

  return { ok: true };
}

// ── Logout ────────────────────────────────────────────────────────────────────

export async function logout(lang: string = "ru") {
  await deleteSession();
  redirect(`/${lang}`);
}
