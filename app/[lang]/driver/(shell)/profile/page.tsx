import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { getDriverAccess } from "@/lib/driver-access";
import { prisma } from "@/lib/prisma";
import { TRIPS_WINDOW_DAYS, addDaysIso, bishkekNow, isUpcoming } from "@/lib/trip-time";
import { DriverProfileClient } from "@/components/DriverProfileClient";

export const instant = false;

// Bookings that mean the client actually travels / sends a parcel
const ACCEPTED = ["APPROVED_FOR_PAYMENT", "PAID", "CONFIRMED"];

export default async function LocalizedDriverProfilePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const access = await getDriverAccess();
  if (access.state !== "approved") redirect(`/${lang}/driver-pending`);
  const userId = access.session.userId;

  const driver = await prisma.user
    .findUnique({
      where:  { id: userId },
      select: {
        fullName: true, phone: true, email: true, balance: true, rating: true,
        carModel: true, carNumber: true, licenseNumber: true, totalSeats: true,
        about: true, photoUrl: true, verified: true, driverStatus: true, createdAt: true,
      },
    })
    .catch(() => null);

  if (!driver) redirect(`/${lang}`);

  const now = bishkekNow();
  const lastListedDate = addDaysIso(now.todayIso, TRIPS_WINDOW_DAYS);

  const [trips, reviews] = await Promise.all([
    prisma.trip.findMany({
      where:   { driverId: userId },
      orderBy: [{ date: "desc" }, { departureTime: "desc" }],
      select: {
        id: true, fromCity: true, toCity: true, date: true, departureTime: true,
        price: true, totalSeats: true, availableSeats: true, status: true,
        comment: true, vehicleType: true, pickupPoint: true, urgent: true, createdAt: true,
        bookings: { where: { status: { in: ACCEPTED } }, select: { seatsCount: true } },
      },
    }).catch(() => []),
    prisma.review.findMany({
      where:   { driverId: userId },
      orderBy: { createdAt: "desc" },
      take:    50,
    }).catch(() => []),
  ]);

  const serializedTrips = trips.map((t) => {
    const isActive = t.status === "ACTIVE" && isUpcoming(t, now);
    return {
      id: t.id, fromCity: t.fromCity, toCity: t.toCity, date: t.date,
      departureTime: t.departureTime, price: t.price, totalSeats: t.totalSeats,
      availableSeats: t.availableSeats, status: t.status, comment: t.comment,
      vehicleType: t.vehicleType, pickupPoint: t.pickupPoint, urgent: t.urgent,
      createdAt: t.createdAt.toISOString(), isActive,
      listedOnSite: isActive && t.date <= lastListedDate && t.availableSeats > 0,
    };
  });

  // Stats: trips whose departure has passed (or marked completed) and the
  // clients whose bookings on them were accepted.
  const finishedTrips = trips.filter(
    (t) => t.status === "COMPLETED" || (t.status === "ACTIVE" && !isUpcoming(t, now)),
  );
  const completedTrips = finishedTrips.length;
  const clientsCarried = finishedTrips.reduce(
    (sum, t) => sum + t.bookings.reduce((s, b) => s + b.seatsCount, 0),
    0,
  );

  return (
    <DriverProfileClient
      lang={lang}
      profile={{
        fullName: driver.fullName,
        phone: driver.phone.startsWith("email-") ? "" : driver.phone,
        email: driver.email ?? null,
        photoUrl: driver.photoUrl ?? null, balance: driver.balance, rating: driver.rating,
        carModel: driver.carModel, carNumber: driver.carNumber,
        licenseNumber: driver.licenseNumber, about: driver.about,
        verified: driver.verified || driver.driverStatus === "approved",
        createdAt: driver.createdAt.toISOString(),
        totalSeats: driver.totalSeats,
        completedTrips,
        clientsCarried,
      }}
      trips={serializedTrips}
      reviews={reviews.map((r) => ({
        id: r.id, authorName: r.authorName, rating: r.rating,
        comment: r.comment, createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}
