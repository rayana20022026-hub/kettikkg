import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import { hasLocale, type Locale } from "@/app/[lang]/dictionaries-shared";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { TicketCard } from "@/components/TicketCard";
import { LocalTickets } from "@/components/LocalTickets";
import { PayWithFinikButton } from "@/components/PayWithFinikButton";
import type { Prisma } from "@prisma/client";

export const instant = false;

type BookingRow = Prisma.BookingGetPayload<{
  include: { trip: { include: { driver: true } } };
}>;

export default async function MyTicketsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const locale = lang as Locale;

  const copy =
    lang === "kg"
      ? { eyebrow: "Билеттер", title: "Менин билеттерим", empty: "Билеттер азырынча жок.", seats: "Орундар" }
      : lang === "ru"
        ? { eyebrow: "Билеты", title: "Мои билеты", empty: "Билетов пока нет.", seats: "Места" }
        : { eyebrow: "Tickets", title: "My tickets", empty: "No tickets yet.", seats: "Seats" };

  const statusCopy: Record<string, Record<string, string>> = {
    ru: {
      PENDING_DRIVER:       "Ожидает одобрения водителя",
      APPROVED_FOR_PAYMENT: "Одобрено — необходима оплата",
      PAID:                 "Оплачено ✓",
      WAITING_CONFIRMATION: "Ожидает подтверждения",
      CONFIRMED:            "Подтверждено",
      REJECTED:             "Отклонено",
    },
    kg: {
      PENDING_DRIVER:       "Айдоочунун жактыруусун күтүүдө",
      APPROVED_FOR_PAYMENT: "Жакталды — төлөм керек",
      PAID:                 "Төлөндү ✓",
      WAITING_CONFIRMATION: "Ырастоону күтүүдө",
      CONFIRMED:            "Ырасталды",
      REJECTED:             "Баш тартылды",
    },
    en: {
      PENDING_DRIVER:       "Awaiting driver approval",
      APPROVED_FOR_PAYMENT: "Approved — payment required",
      PAID:                 "Paid ✓",
      WAITING_CONFIRMATION: "Awaiting confirmation",
      CONFIRMED:            "Confirmed",
      REJECTED:             "Declined",
    },
  };
  const sc = statusCopy[lang] ?? statusCopy.ru;

  const session = await getSession();
  // Unauthenticated users → send to login with return URL
  if (!session) redirect(`/${lang}/auth?mode=login&open=1&next=${encodeURIComponent(`/${lang}/my-tickets`)}`);
  // Drivers have no tickets
  if (session.role !== "PASSENGER") redirect(`/${lang}/driver-trips`);

  // isRealSession = server-side JWT session (not a local- fallback)
  const isRealSession = !session.userId.startsWith("local-");

  let bookings: BookingRow[] = [];
  if (isRealSession) {
    try {
      bookings = await prisma.booking.findMany({
        where:   { passengerId: session.userId },
        include: { trip: { include: { driver: true } } },
        orderBy: { createdAt: "desc" },
      });
    } catch { bookings = []; }
  }

  return (
    <main className="min-h-[calc(100vh-70px)] bg-[var(--background)] px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{copy.eyebrow}</p>
        <h1 className="mt-1 text-3xl font-bold">{copy.title}</h1>

        {/* localStorage / demo tickets — only shown for local/guest sessions */}
        {!isRealSession && (
          <LocalTickets locale={locale} showEmptyState={bookings.length === 0} emptyMessage={copy.empty} />
        )}
        {isRealSession && bookings.length === 0 && (
          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center text-[var(--muted)] shadow-lg">
            {copy.empty}
          </div>
        )}

        {bookings.length > 0 && (
          <div className="mt-6 grid gap-5">
            {await Promise.all(
              bookings.map(async (booking) => {
                let seats: number[] = [];
                try { seats = JSON.parse(booking.seatNumbers) as number[]; } catch { seats = []; }

                // ── PENDING_DRIVER ───────────────────────────────────────────
                if (booking.status === "PENDING_DRIVER") {
                  return (
                    <article key={booking.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-lg">
                      <p className="text-xl font-bold">{booking.trip.fromCity} → {booking.trip.toCity}</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        {booking.trip.date} · {booking.trip.departureTime} · {copy.seats}: {seats.join(", ")}
                      </p>
                      <p className="mt-1 text-sm text-[var(--muted)]">{booking.totalPrice} сом · {booking.ticketCode}</p>
                      <span className="mt-4 inline-block rounded-full bg-[#FEF3C7] px-3 py-1.5 text-sm font-bold text-[#92400E]">
                        {sc["PENDING_DRIVER"]}
                      </span>
                      <p className="mt-3 text-sm text-[var(--muted)]">
                        {lang === "ru"
                          ? "Ожидайте, пока водитель одобрит вашу заявку."
                          : lang === "kg"
                            ? "Айдоочу арызыңызды жактыруусун күтүңүз."
                            : "Wait for the driver to approve your request."}
                      </p>
                    </article>
                  );
                }

                // ── APPROVED_FOR_PAYMENT — show Pay button ───────────────────
                if (booking.status === "APPROVED_FOR_PAYMENT") {
                  return (
                    <article key={booking.id} className="overflow-hidden rounded-2xl border border-[#7C3AED] bg-[var(--card)] shadow-lg">
                      <div className="bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-5 py-3 text-sm font-bold text-white">
                        ✓{" "}
                        {lang === "ru"
                          ? "Вас одобрили! Оплатите поездку"
                          : lang === "kg"
                            ? "Сиз жакталдыңыз! Сапарды төлөңүз"
                            : "Approved! Pay for your trip"}
                      </div>
                      <div className="p-5">
                        <p className="text-xl font-bold">{booking.trip.fromCity} → {booking.trip.toCity}</p>
                        <p className="mt-2 text-sm text-[var(--muted)]">
                          {booking.trip.date} · {booking.trip.departureTime}
                        </p>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {copy.seats}: {seats.join(", ")} · {booking.trip.driver.phone}
                        </p>
                        <p className="mt-1 text-sm font-bold text-[var(--foreground)]">
                          {booking.totalPrice} сом
                        </p>
                        <PayWithFinikButton
                          bookingId={booking.id}
                          amount={booking.totalPrice}
                          locale={locale}
                        />
                      </div>
                    </article>
                  );
                }

                // ── PAID — show full ticket ───────────────────────────────────
                if (booking.status === "PAID") {
                  const qrSvg = await QRCode.toString(
                    `GETTIK:${booking.ticketCode}:${booking.passengerId}:${booking.tripId}`,
                    { type: "svg", width: 140, margin: 1 },
                  );
                  return (
                    <div key={booking.id} className="space-y-2">
                      <TicketCard
                        locale={locale}
                        code={booking.ticketCode}
                        route={`${booking.trip.fromCity} → ${booking.trip.toCity}`}
                        dateTime={`${booking.trip.date} · ${booking.trip.departureTime}`}
                        car={booking.trip.driver.carModel}
                        plate={booking.trip.driver.carNumber}
                        phone={booking.trip.driver.phone}
                        seats={seats}
                        qrSvg={qrSvg}
                        receiptUrl={`/${locale}/tickets/${booking.id}/receipt`}
                      />
                    </div>
                  );
                }

                // ── CONFIRMED (legacy) — show full ticket ────────────────────
                if (booking.status === "CONFIRMED") {
                  const qrSvg = await QRCode.toString(
                    `GETTIK:${booking.ticketCode}:${booking.passengerId}:${booking.tripId}`,
                    { type: "svg", width: 140, margin: 1 },
                  );
                  return (
                    <div key={booking.id} className="space-y-2">
                      <TicketCard
                        locale={locale}
                        code={booking.ticketCode}
                        route={`${booking.trip.fromCity} → ${booking.trip.toCity}`}
                        dateTime={`${booking.trip.date} · ${booking.trip.departureTime}`}
                        car={booking.trip.driver.carModel}
                        plate={booking.trip.driver.carNumber}
                        phone={booking.trip.driver.phone}
                        seats={seats}
                        qrSvg={qrSvg}
                        receiptUrl={`/${locale}/tickets/${booking.id}/receipt`}
                      />
                    </div>
                  );
                }

                // ── WAITING_CONFIRMATION (legacy) ────────────────────────────
                if (booking.status === "WAITING_CONFIRMATION") {
                  return (
                    <article key={booking.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-lg">
                      <p className="text-xl font-bold">{booking.trip.fromCity} → {booking.trip.toCity}</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        {booking.trip.date} · {booking.trip.departureTime} · {copy.seats}: {seats.join(", ")}
                      </p>
                      <span className="mt-4 inline-block rounded-full bg-[#FEF3C7] px-3 py-1.5 text-sm font-bold text-[#92400E]">
                        {sc["WAITING_CONFIRMATION"]}
                      </span>
                    </article>
                  );
                }

                // ── REJECTED / other ─────────────────────────────────────────
                return (
                  <article key={booking.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
                    <p className="font-bold">{booking.trip.fromCity} → {booking.trip.toCity}</p>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                      {sc[booking.status] ?? booking.status}
                    </p>
                  </article>
                );
              }),
            )}
          </div>
        )}
      </div>
    </main>
  );
}
