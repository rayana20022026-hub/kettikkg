"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/session";

export type AuthState =
  | { errors?: Record<string, string[]>; message?: string }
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
  const next = formData.get("next");
  const initialBalance = Number(formData.get("initialBalance") || 1000);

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
    const totalSeats = formData.get("totalSeats") as string;
    const paymentDetails = (formData.get("paymentDetails") as string)?.trim();
    if (!carModel) errors.carModel = ["Унаанын маркасын жазыңыз"];
    if (!carNumber) errors.carNumber = ["Мамлекеттик номерди жазыңыз"];
    if (!totalSeats || isNaN(Number(totalSeats)) || Number(totalSeats) < 1)
      errors.totalSeats = ["Орундардын санын жазыңыз"];
    if (!paymentDetails) errors.paymentDetails = ["Реквизитти жазыңыз"];
  }

  if (Object.keys(errors).length > 0) return { errors };

  // Check phone uniqueness
  let existing;
  try {
    existing = await prisma.user.findUnique({ where: { phone } });
  } catch {
    return { message: "Базага туташуу катасы. Браузер маалыматтарын текшерип кайра аракет кылыңыз." };
  }
  if (existing) return { errors: { phone: ["Бул номер катталган"] } };

  const passwordHash = await bcrypt.hash(password, 12);

  const driverFields =
    role === "DRIVER"
      ? {
          carModel: (formData.get("carModel") as string)?.trim(),
          carNumber: (formData.get("carNumber") as string)?.trim(),
          totalSeats: Number(formData.get("totalSeats")),
          paymentDetails: (formData.get("paymentDetails") as string)?.trim(),
          balance: Math.max(0, Number.isFinite(initialBalance) ? initialBalance : 1000),
        }
      : {};

  let user;
  try {
    user = await prisma.user.create({
      data: { fullName, phone, password: passwordHash, role, ...driverFields },
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { errors: { phone: ["Бул номер катталган"] } };
    }
    return { message: "Катталуу учурунда ката кетти. Маалыматтарды текшерип кайра аракет кылыңыз." };
  }

  await createSession({
    userId: user.id,
    role: user.role as "PASSENGER" | "DRIVER",
    fullName: user.fullName,
    balance: user.balance,
  });

  redirect(
    role === "DRIVER" && next === "driver-onboarding"
      ? `/${lang}/create-trip?onboarding=1`
      : `/${lang}`,
  );
}

// ── Login ─────────────────────────────────────────────────────────────────────

export async function login(
  _state: AuthState,
  formData: FormData
): Promise<AuthState> {
  const phone = (formData.get("phone") as string)?.trim();
  const password = formData.get("password") as string;
  const lang = (formData.get("lang") as string) || "ru";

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

  await createSession({
    userId: user.id,
    role: user.role as "PASSENGER" | "DRIVER",
    fullName: user.fullName,
    balance: user.balance,
  });

  redirect(`/${lang}`);
}

// ── Logout ────────────────────────────────────────────────────────────────────

export async function logout(lang: string = "ru") {
  await deleteSession();
  redirect(`/${lang}`);
}
