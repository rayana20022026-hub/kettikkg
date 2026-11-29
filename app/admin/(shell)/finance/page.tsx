import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { AdminFinanceClient } from "@/components/AdminFinanceClient";
import { TableSkeleton } from "@/components/AdminSkeleton";

export default function FinancePage() {
  return (
    <Suspense fallback={<TableSkeleton rows={8} />}>
      <FinanceContent />
    </Suspense>
  );
}

async function FinanceContent() {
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

  const [bookings, drivers] = await Promise.all([
    prisma.booking
      .findMany({
        include: {
          passenger: { select: { fullName: true, phone: true } },
          trip: { select: { fromCity: true, toCity: true, date: true, driverId: true } },
        },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
    prisma.user
      .findMany({
        where: { role: "DRIVER" },
        select: { id: true, fullName: true, phone: true, balance: true, verified: true },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
  ]);

  return (
    <AdminFinanceClient
      bookings={bookings.map((b) => ({
        id: b.id,
        route: `${b.trip.fromCity} → ${b.trip.toCity}`,
        date: b.trip.date,
        passengerName: b.passenger.fullName,
        totalPrice: b.totalPrice,
        status: b.status,
        ticketCode: b.ticketCode,
      }))}
      drivers={drivers.map((d) => ({
        id: d.id,
        fullName: d.fullName,
        phone: d.phone,
        balance: d.balance,
        verified: d.verified,
      }))}
    />
  );
}
