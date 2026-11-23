import { redirect, notFound } from "next/navigation";
import QRCode from "qrcode";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { TicketCard } from "@/components/TicketCard";
import { LocalTickets } from "@/components/LocalTickets";

export const instant = false;
import type { Prisma } from "@prisma/client";

type BookingRow = Prisma.BookingGetPayload<{
  include: { trip: { include: { driver: true } } };
}>;

export default async function MyTicketsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const copy = lang === "kg"
    ? { eyebrow: "Билеттер", title: "Менин билеттерим", empty: "Билеттер азырынча жок.", waiting: "Ырастоону күтүүдө", seats: "Орундар" }
    : lang === "ru"
      ? { eyebrow: "Билеты", title: "Мои билеты", empty: "Билетов пока нет.", waiting: "Ожидает подтверждения", seats: "Места" }
      : { eyebrow: "Tickets", title: "My tickets", empty: "You don't have any tickets yet.", waiting: "Awaiting confirmation", seats: "Seats" };
  const session = await getSession();
  if (session && session.role !== "PASSENGER") redirect(`/${lang}`);

  let bookings: BookingRow[] = [];
  try {
    bookings = await prisma.booking.findMany({
      where: { passengerId: session?.userId ?? "__none__" },
      include: { trip: { include: { driver: true } } },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    bookings = [];
  }

  return (
    <main className="min-h-[calc(100vh-70px)] bg-[var(--background)] px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{copy.eyebrow}</p>
        <h1 className="mt-1 text-3xl font-bold">{copy.title}</h1>
        <LocalTickets locale={lang} />
        {bookings.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center text-[var(--muted)] shadow-lg">{copy.empty}</div>
        ) : (
          <div className="mt-6 grid gap-5">
            {await Promise.all(bookings.map(async (booking) => {
              let seats: number[] = [];
              try { seats = JSON.parse(booking.seatNumbers) as number[]; } catch { seats = []; }
              if (booking.status === "WAITING_CONFIRMATION") {
                return (
                  <article key={booking.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-lg">
                    <p className="text-xl font-bold">{booking.trip.fromCity} → {booking.trip.toCity}</p>
                    <p className="mt-2 text-sm text-[var(--muted)]">{booking.trip.date} · {booking.trip.departureTime} · {copy.seats}: {seats.join(", ")}</p>
                    <span className="mt-4 inline-block rounded-full bg-[#FEF3C7] px-3 py-1.5 text-sm font-bold text-[#92400E]">{copy.waiting}</span>
                  </article>
                );
              }
              if (booking.status === "CONFIRMED") {
                const qrSvg = await QRCode.toString(`GETTIK:${booking.ticketCode}:${booking.passengerId}:${booking.tripId}`, { type: "svg", width: 140, margin: 1 });
                return (
                  <TicketCard
                    key={booking.id}
                    locale={lang}
                    code={booking.ticketCode}
                    route={`${booking.trip.fromCity} → ${booking.trip.toCity}`}
                    dateTime={`${booking.trip.date} · ${booking.trip.departureTime}`}
                    car={booking.trip.driver.carModel}
                    plate={booking.trip.driver.carNumber}
                    phone={booking.trip.driver.phone}
                    seats={seats}
                    qrSvg={qrSvg}
                  />
                );
              }
              return (
                <article key={booking.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
                  <p className="font-bold">{booking.trip.fromCity} → {booking.trip.toCity}</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">{booking.status}</p>
                </article>
              );
            }))}
          </div>
        )}
      </div>
    </main>
  );
}
