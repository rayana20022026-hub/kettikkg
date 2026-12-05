import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { getDriverAccess } from "@/lib/driver-access";
import { prisma } from "@/lib/prisma";
import { DriverRequestsClient } from "@/components/DriverRequestsClient";

export const instant = false;

export default async function LocalizedDriverRequestsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const access = await getDriverAccess();
  if (access.state !== "approved") redirect(`/${lang}/driver-pending`);
  const session = access.session;

  const bookings = await prisma.booking
    .findMany({
      where: { trip: { driverId: session.userId } },
      include: {
        passenger: { select: { fullName: true, phone: true } },
        trip: {
          select: {
            fromCity:       true,
            toCity:         true,
            date:           true,
            departureTime:  true,
            pickupPoint:    true,
            availableSeats: true,
            totalSeats:     true,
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
    bookingType: b.bookingType === "PARCEL" ? ("PARCEL" as const) : ("PASSENGER" as const),
    seatsCount:  b.seatsCount,
    totalPrice:  b.totalPrice,
    ticketCode:  b.ticketCode,
    createdAt:   b.createdAt.toISOString(),
    passenger: {
      fullName: b.passenger.fullName,
      // Email-only accounts have a placeholder instead of a phone number
      phone:    b.passenger.phone.startsWith("email-") ? "" : b.passenger.phone,
    },
    trip: {
      fromCity:       b.trip.fromCity,
      toCity:         b.trip.toCity,
      date:           b.trip.date,
      departureTime:  b.trip.departureTime,
      pickupPoint:    b.trip.pickupPoint,
      availableSeats: b.trip.availableSeats,
      totalSeats:     b.trip.totalSeats,
    },
  }));

  return <DriverRequestsClient bookings={serialized} lang={lang} />;
}
