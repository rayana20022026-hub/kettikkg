"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession, getSession } from "@/lib/session";

export type AuthState =
  | { errors?: Record<string, string[]>; message?: string; localFallback?: boolean; registered?: boolean }
  | undefined;

// ── Register ──────────────────────────────────────────────────────────────────

export async function register(
  _state: AuthState,
  formData: FormData
): Promise<AuthState> {
  const role = formData.get("role") as string;
  const fullName = (formData.get("fullName") as string)?.trim();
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
      phone,
      balance,
      verified: role !== "DRIVER",
    });
    return { localFallback: true };
  }

  // Basic validation
  const errors: Record<string, string[]> = {};
  if (!fullName || fullName.length < 2)
    errors.fullName = ["Аты-жөнү 2 символдон кем болбосун"];
  if (!phone || phone.length < 9)
    errors.phone = ["Телефон номерин туура жазыңыз"];
  if (!password || password.length < 6)
    errors.password = ["Сырсөз 6 символдон кем болбосун"];
  if (!["PASSENGER", "DRIVER"].includes(role))
    errors.role = ["Ролду тандаңыз"];

  if (role === "DRIVER") {
    const carModel = (formData.get("carModel") as string)?.trim();
    const carNumber = (formData.get("carNumber") as string)?.trim();
    const paymentDetails = (formData.get("paymentDetails") as string)?.trim();
    if (!carModel) errors.carModel = ["Унаанын маркасын жазыңыз"];
    if (!carNumber) errors.carNumber = ["Мамлекеттик номерди жазыңыз"];
    if (!paymentDetails) errors.paymentDetails = ["Реквизитти жазыңыз"];
  }

  if (Object.keys(errors).length > 0) return { errors };

  // Check phone uniqueness
  let existing;
  try {
    existing = await prisma.user.findUnique({ where: { phone } });
  } catch {
    return await continueWithLocalAccount();
  }
  if (existing) return { errors: { phone: ["Бул номер катталган"] } };

  const passwordHash = await bcrypt.hash(password, 12);

  const driverFields =
    role === "DRIVER"
      ? {
          licenseNumber: (formData.get("licenseNumber") as string)?.trim() || null,
          carModel: (formData.get("carModel") as string)?.trim(),
          carNumber: (formData.get("carNumber") as string)?.trim(),
          paymentDetails: (formData.get("paymentDetails") as string)?.trim(),
          about: (formData.get("about") as string)?.trim() || null,
          balance: 1000,
          verified: false,
          driverStatus: "pending",
        }
      : {};

  let user;
  try {
    user = await prisma.user.create({
      data: { fullName, phone, password: passwordHash, role, ...driverFields },
    });
  } catch (error) {
    const errorCode = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
    if (errorCode !== "P2002") return await continueWithLocalAccount();
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { errors: { phone: ["Бул номер катталган"] } };
    }
    return { message: "Катталуу учурунда ката кетти. Маалыматтарды текшерип кайра аракет кылыңыз." };
  }

  await createSession({
    userId: user.id,
    role: user.role as "PASSENGER" | "DRIVER",
    fullName: user.fullName,
    phone: user.phone,
    balance: user.balance,
    verified: user.verified,
    driverStatus: (user as { driverStatus?: string }).driverStatus ?? "none",
  });

  return { registered: true };
}

// ── Login ─────────────────────────────────────────────────────────────────────

export async function login(
  _state: AuthState,
  formData: FormData
): Promise<AuthState> {
  const phone = (formData.get("phone") as string)?.trim();
  const password = formData.get("password") as string;
  const lang = (formData.get("lang") as string) || "ru";
  const next = (formData.get("next") as string) || "";
  const safeLang = ["ru", "kg", "en"].includes(lang) ? lang : "kg";

  const errors: Record<string, string[]> = {};
  if (!phone) errors.phone = ["Телефон номерин жазыңыз"];
  if (!password) errors.password = ["Сырсөздү жазыңыз"];
  if (Object.keys(errors).length > 0) return { errors };

  let user;
  try {
    user = await prisma.user.findUnique({ where: { phone } });
  } catch {
    return { message: "Базага туташуу катасы. Кийинчерээк кайра аракет кылыңыз." };
  }
  if (!user) {
    return { message: "Телефон же сырсөз туура эмес" };
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return { message: "Телефон же сырсөз туура эмес" };
  }

  const driverStatus = user.driverStatus ?? "none";

  await createSession({
    userId: user.id,
    role: user.role as "PASSENGER" | "DRIVER",
    fullName: user.fullName,
    phone: user.phone,
    balance: user.balance,
    verified: user.verified,
    driverStatus,
  });

  // Gate pending / rejected drivers so they can't navigate to trip pages
  if (user.role === "DRIVER" && (driverStatus === "pending" || driverStatus === "rejected")) {
    redirect(`/${safeLang}/driver-pending`);
  }

  redirect(
    next === `/${safeLang}` || next.startsWith(`/${safeLang}/`) || next.startsWith(`/${safeLang}?`)
      ? next
      : `/${safeLang}`,
  );
}

// ── Logout ────────────────────────────────────────────────────────────────────

export async function logout(lang: string = "ru") {
  await deleteSession();
  redirect(`/${lang}`);
}
