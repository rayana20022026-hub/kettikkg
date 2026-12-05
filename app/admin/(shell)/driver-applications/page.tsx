import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { AdminDriverApplicationsClient } from "@/components/AdminDriverApplicationsClient";
import { PageSkeleton } from "@/components/AdminSkeleton";

export const instant = false;

export default function DriverApplicationsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DriverApplicationsContent />
    </Suspense>
  );
}

async function DriverApplicationsContent() {
  await connection();
  const cookieStore = await cookies();
  const secret = process.env.ADMIN_JWT_SECRET;
  const token = cookieStore.get("admin_token")?.value;
  if (!secret || !token) redirect("/admin");
  try {
    const payload = jwt.verify(token, secret) as { role?: string };
    if (payload.role !== "admin") redirect("/admin");
  } catch {
    redirect("/admin");
  }

  const drivers = await prisma.user
    .findMany({
      where: { role: "DRIVER" },
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        carModel: true,
        carNumber: true,
        licenseNumber: true,
        about: true,
        photoUrl: true,
        verified: true,
        driverStatus: true,
        rejectionReason: true,
        balance: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: "desc" }],
    })
    .catch(() => []);

  return (
    <AdminDriverApplicationsClient
      drivers={drivers.map((d) => ({
        id: d.id,
        fullName: d.fullName,
        phone: d.phone,
        email: d.email ?? null,
        carModel: d.carModel,
        carNumber: d.carNumber,
        licenseNumber: d.licenseNumber,
        about: d.about,
        photoUrl: d.photoUrl,
        verified: d.verified,
        driverStatus: d.driverStatus,
        rejectionReason: d.rejectionReason,
        balance: d.balance,
        createdAt: d.createdAt.toISOString(),
      }))}
    />
  );
}
