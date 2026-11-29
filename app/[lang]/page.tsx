import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale, type Locale } from "@/app/[lang]/dictionaries-shared";
import { HomeLanding, type HomeTrip } from "@/components/HomeLanding";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function Home({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ bookingFrom?: string; bookingTo?: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const query = await searchParams;
  const initialBookingRoute = query.bookingFrom && query.bookingTo
    ? { from: query.bookingFrom, to: query.bookingTo }
    : null;
  const session = await getSession();
  await connection();
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bishkek",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const today = `${dateParts.find((part) => part.type === "year")?.value}-${dateParts.find((part) => part.type === "month")?.value}-${dateParts.find((part) => part.type === "day")?.value}`;
  const [year, month, day] = today.split("-").map(Number);
  const nextDay = new Date(Date.UTC(year, month - 1, day + 1));
  const demoTripDate = `${nextDay.getUTCFullYear()}-${String(nextDay.getUTCMonth() + 1).padStart(2, "0")}-${String(nextDay.getUTCDate()).padStart(2, "0")}`;
  let driverCanPublish = session?.role === "DRIVER" && session.verified === true;
  let homeTrips: HomeTrip[] = [];
  if (session?.role === "DRIVER" && !session.userId.startsWith("local-")) {
    try {
      const driver = await prisma.user.findUnique({ where: { id: session.userId }, select: { verified: true } });
      driverCanPublish = driver?.verified === true;
    } catch {
      driverCanPublish = false;
    }
  }
  try {
    const trips = await prisma.trip.findMany({
      where: { status: "ACTIVE", availableSeats: { gt: 0 }, date: { gte: today } },
      include: {
        driver: { select: { fullName: true, carModel: true, verified: true, rating: true } },
        bookings: {
          where: { status: { in: ["WAITING_CONFIRMATION", "CONFIRMED"] } },
          select: { seatNumbers: true, seatsCount: true, status: true },
        },
      },
      orderBy: [{ date: "asc" }, { departureTime: "asc" }],
      take: 100,
    });
    homeTrips = trips.map((trip) => {
      const occupiedSeats = trip.bookings.flatMap((booking) => {
        try {
          const parsed: unknown = JSON.parse(booking.seatNumbers);
          return Array.isArray(parsed) && parsed.every((seat) => Number.isInteger(seat) && seat > 0)
            ? parsed as number[]
            : [];
        } catch {
          return [];
        }
      });
      const pendingSeats = trip.bookings
        .filter((booking) => booking.status === "WAITING_CONFIRMATION")
        .reduce((count, booking) => count + booking.seatsCount, 0);
      return {
        id: trip.id,
        fromCity: trip.fromCity,
        toCity: trip.toCity,
        date: trip.date,
        departureTime: trip.departureTime,
        availableSeats: Math.max(0, trip.availableSeats - pendingSeats),
        price: trip.price,
        parcelPrice: trip.parcelPrice,
        seatMap: trip.seatMap === "MINIVAN" || trip.seatMap === "SPRINTER" || trip.seatMap === "BUS"
          ? trip.seatMap
          : "SEDAN" as HomeTrip["seatMap"],
        occupiedSeats,
        driver: trip.driver,
      };
    }).filter((trip) => trip.availableSeats > 0);
  } catch (error) {
    console.error("Could not load upcoming trips for the home page.", error);
  }
  return (
    <HomeLanding
      locale={lang as Locale}
      driverCanPublish={driverCanPublish}
      isAuthenticated={!!session}
      trips={homeTrips}
      demoTripDate={demoTripDate}
      initialBookingRoute={initialBookingRoute}
      key={initialBookingRoute ? `${lang}-${initialBookingRoute.from}-${initialBookingRoute.to}` : `${lang}-home`}
    />
  );
}
