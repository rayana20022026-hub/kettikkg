import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { AdminRidesClient } from "@/components/AdminRidesClient";
import { TableSkeleton } from "@/components/AdminSkeleton";

export default function RidesPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={8} />}>
      <RidesContent />
    </Suspense>
  );
}

async function RidesContent() {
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

  const trips = await prisma.trip
    .findMany({
      include: { driver: { select: { fullName: true, phone: true } } },
      orderBy: [{ date: "asc" }, { departureTime: "asc" }],
    })
    .catch(() => []);

  return (
    <AdminRidesClient
      trips={trips.map((trip) => ({
        id: trip.id,
        fromCity: trip.fromCity,
        toCity: trip.toCity,
        date: trip.date,
        departureTime: trip.departureTime,
        price: trip.price,
        availableSeats: trip.availableSeats,
        totalSeats: trip.totalSeats,
        vehicleType: trip.vehicleType,
        status: trip.status,
        driverName: trip.driver.fullName,
        driverPhone: trip.driver.phone,
      }))}
    />
  );
}
