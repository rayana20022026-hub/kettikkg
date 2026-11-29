import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale, type Locale } from "@/app/[lang]/dictionaries-shared";
import { TripSearchClient } from "@/components/TripSearchClient";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";

export const instant = false;

type TripRow = Prisma.TripGetPayload<{
  include: {
    driver: true;
    bookings: {
      where: { status: { in: ("WAITING_CONFIRMATION" | "CONFIRMED")[] } };
      select: { seatNumbers: true; status: true };
    };
  };
}>;

function parseSeatNumbers(value: string) {
  try {
    const seats = JSON.parse(value) as unknown;
    return Array.isArray(seats) && seats.every((seat) => Number.isInteger(seat) && seat > 0)
      ? seats as number[]
      : [];
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const titles = lang === "kg" ? "Сапарлар — GETTIK.KG" : lang === "ru" ? "Поездки — GETTIK.KG" : "Trips — GETTIK.KG";
  return {
    title: titles,
  };
}

export default async function TripsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ from?: string; to?: string; seats?: string; type?: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const locale = lang as Locale;
  const sp = await searchParams;
  const fromQ = typeof sp?.from === "string" ? sp.from : "";
  const toQ = typeof sp?.to === "string" ? sp.to : "";
  const typeQ = sp?.type === "PARCEL" ? "PARCEL" : "PASSENGER";
  const seatsQ = typeof sp?.seats === "string" && /^\d+$/.test(sp.seats)
    ? Math.max(1, Math.min(35, Number(sp.seats)))
    : 1;
  await connection();
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Bishkek" }));
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const dayAfterTomorrow = new Date(today);
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
  const lastDateIso = `${dayAfterTomorrow.getFullYear()}-${String(dayAfterTomorrow.getMonth() + 1).padStart(2, "0")}-${String(dayAfterTomorrow.getDate()).padStart(2, "0")}`;
  const session = await getSession();
  let trips: TripRow[] = [];
  try {
    trips = await prisma.trip.findMany({
      where: {
        status: "ACTIVE",
        availableSeats: { gt: 0 },
        date: { gte: todayIso, lte: lastDateIso },
        ...(fromQ ? { fromCity: { equals: fromQ, mode: "insensitive" } } : {}),
        ...(toQ ? { toCity: { equals: toQ, mode: "insensitive" } } : {}),
      },
      include: { driver: true, bookings: { where: { status: { in: ["WAITING_CONFIRMATION", "CONFIRMED"] } }, select: { seatNumbers: true, status: true } } },
      orderBy: [{ date: "asc" }, { departureTime: "asc" }],
      take: 100,
    });
  } catch {
    trips = [];
  }

  return (
    <>
      <main className="flex-1 bg-[var(--background)] py-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TripSearchClient
            locale={locale}
            isAuthenticated={!!session}
            listingOnly
            initialFrom={fromQ}
            initialTo={toQ}
            initialType={typeQ}
            initialSeats={seatsQ}
            trips={trips.map((trip) => ({
              id: trip.id,
              fromCity: trip.fromCity,
              toCity: trip.toCity,
              date: trip.date,
              departureTime: trip.departureTime,
              availableSeats: Math.max(
                0,
                trip.availableSeats - trip.bookings
                  .filter((booking) => booking.status === "WAITING_CONFIRMATION")
                  .reduce((count, booking) => count + parseSeatNumbers(booking.seatNumbers).length, 0),
              ),
              price: trip.price,
              comment: trip.comment,
              parcelPrice: trip.parcelPrice,
              pickupPoint: trip.pickupPoint,
              vehicleType: trip.vehicleType,
              seatMap: trip.seatMap as "SEDAN" | "MINIVAN" | "SPRINTER" | "BUS",
              urgent: trip.urgent,
              occupiedSeats: trip.bookings.flatMap((booking) => parseSeatNumbers(booking.seatNumbers)),
              driver: {
                id: trip.driver.id,
                fullName: trip.driver.fullName,
                phone: trip.driver.phone,
                carModel: trip.driver.carModel,
                carNumber: trip.driver.carNumber,
                paymentDetails: trip.driver.paymentDetails,
                verified: trip.driver.verified,
                rating: trip.driver.rating,
              },
            }))}
          />
        </div>
      </main>
    </>
  );
}
