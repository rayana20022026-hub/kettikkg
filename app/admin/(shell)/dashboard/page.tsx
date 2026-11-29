import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { DashboardSkeleton } from "@/components/AdminSkeleton";

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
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

  const [users, trips, bookings] = await Promise.all([
    prisma.user
      .findMany({
        select: {
          id: true,
          fullName: true,
          phone: true,
          role: true,
          verified: true,
          driverStatus: true,
          balance: true,
          carModel: true,
          carNumber: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
    prisma.trip
      .findMany({
        include: { driver: { select: { fullName: true, phone: true } } },
        orderBy: [{ date: "asc" }, { departureTime: "asc" }],
      })
      .catch(() => []),
    prisma.booking
      .findMany({
        include: {
          passenger: { select: { fullName: true, phone: true } },
          trip: { select: { fromCity: true, toCity: true, date: true } },
        },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
  ]);

  const commission = bookings
    .filter((b) => b.status === "CONFIRMED")
    .reduce((s, b) => s + Math.floor(b.totalPrice * 0.1), 0);

  return (
    <AdminDashboardClient
      totalUsers={users.filter((u) => u.role === "PASSENGER").length}
      totalDrivers={users.filter((u) => u.role === "DRIVER").length}
      activeTrips={trips.filter((t) => t.status === "ACTIVE").length}
      commission={commission}
      pendingDrivers={users
        .filter((u) => u.role === "DRIVER" && u.driverStatus === "pending")
        .map((d) => ({
          id: d.id,
          fullName: d.fullName,
          phone: d.phone,
          carModel: d.carModel,
          carNumber: d.carNumber,
          balance: d.balance,
        }))}
      recentBookings={bookings.slice(0, 5).map((b) => ({
        id: b.id,
        route: `${b.trip.fromCity} → ${b.trip.toCity}`,
        date: b.trip.date,
        passengerName: b.passenger.fullName,
        totalPrice: b.totalPrice,
        status: b.status,
        ticketCode: b.ticketCode,
      }))}
    />
  );
}
