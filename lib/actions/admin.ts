"use server";

import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const secret = process.env.ADMIN_JWT_SECRET;
  const token = (await cookies()).get("admin_token")?.value;
  if (!secret || !token) return false;
  try {
    const payload = jwt.verify(token, secret) as { role?: string };
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function addDriverBalance(formData: FormData) {
  if (!(await requireAdmin())) return;
  const driverId = String(formData.get("driverId") || "");
  const amount = Number(formData.get("amount"));
  if (!driverId || ![500, 1000].includes(amount)) return;

  await prisma.user.update({
    where: { id: driverId },
    data: { balance: { increment: amount } },
  });
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/drivers");
}

export async function verifyDriver(formData: FormData) {
  if (!(await requireAdmin())) return;
  const driverId = String(formData.get("driverId") || "");
  if (!driverId) return;
  await prisma.user.update({
    where: { id: driverId },
    data: { verified: true, driverStatus: "approved", rejectionReason: null },
  });
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/drivers");
  revalidatePath("/kg");
  revalidatePath("/ru");
  revalidatePath("/en");
}

export async function rejectDriver(formData: FormData) {
  if (!(await requireAdmin())) return;
  const driverId = String(formData.get("driverId") || "");
  const reason = String(formData.get("reason") || "").trim() || null;
  if (!driverId) return;
  await prisma.user.update({
    where: { id: driverId },
    data: { verified: false, driverStatus: "rejected", rejectionReason: reason },
  });
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/drivers");
}
