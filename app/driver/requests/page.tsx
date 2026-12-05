import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { DriverDashboardShell } from "@/components/DriverDashboardShell";
import { DriverRequestsClient } from "@/components/DriverRequestsClient";

export const instant = false;

export default async function DriverRequestsPage() {
  const session = await getSession();
  if (!session || session.role !== "DRIVER") redirect("/");
  if (!session.verified && session.driverStatus !== "approved") redirect("/");

  const driver = await prisma.user
    .findUnique({
      where:  { id: session.userId },
      select: { fullName: true, phone: true, balance: true, rating: true },
    })
    .catch(() => null);

  if (!driver) redirect("/");

  // Load all bookings for this driver's trips, most recent first
  const bookings = await prisma.booking
    .findMany({
      where: {
        trip: { driverId: session.userId },
      },
      include: {
        passenger: {
          select: { fullName: true, phone: true },
        },
        trip: {
          select: {
            fromCity:   true,
            toCity:     true,
            date:       true,
            departureTime: true,
            price:      true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    })
    .catch(() => []);

  const serialized = bookings.map((b) => ({
    id:          b.id,
    status:      b.status,
    bookingType: "PASSENGER" as const,
    seatsCount:  b.seatsCount,
    totalPrice:  b.totalPrice,
    ticketCode:  b.ticketCode,
    createdAt:   b.createdAt.toISOString(),
    passenger: {
      fullName: b.passenger.fullName,
      phone:    b.passenger.phone,
    },
    trip: {
      fromCity:      b.trip.fromCity,
      toCity:        b.trip.toCity,
      date:          b.trip.date,
      departureTime: b.trip.departureTime,
      pickupPoint:    "",
      availableSeats: 0,
      totalSeats:     0,
    },
  }));

  return (
    <DriverDashboardShell
      driver={{
        fullName: driver.fullName,
        phone:    driver.phone,
        balance:  driver.balance,
        rating:   driver.rating,
      }}
      pageTitle="Заявки клиентов"
    >
      <DriverRequestsClient bookings={serialized} />
    </DriverDashboardShell>
  );
}
