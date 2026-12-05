import { redirect, notFound } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ApproveBookingButton } from "@/components/ApproveBookingButton";
import { RejectBookingButton } from "@/components/RejectBookingButton";
import { ConfirmBookingButton } from "@/components/ConfirmBookingButton";
import { LocalDriverTrips } from "@/components/LocalDriverTrips";
import type { Prisma } from "@prisma/client";

export const instant = false;

type DriverTripRow = Prisma.TripGetPayload<{
  include: {
    bookings: {
      include: { passenger: true };
      orderBy: { createdAt: "desc" };
    };
  };
}>;

export default async function DriverTripsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const copy =
    lang === "kg"
      ? { title: "Заявки клиентов", empty: "Заявок пока нет.", seats: "мест", noBookings: "Заявок пока нет" }
      : lang === "ru"
        ? { title: "Заявки клиентов", empty: "Заявок пока нет.", seats: "мест", noBookings: "Заявок пока нет" }
        : { title: "Passenger requests", empty: "No requests yet.", seats: "seats", noBookings: "No requests yet" };

  const statusLabel = (status: string) => {
    const ru: Record<string, string> = {
      ACTIVE: "Активна", COMPLETED: "Завершена", CANCELLED: "Отменена",
      PENDING_DRIVER: "Ожидает одобрения", APPROVED_FOR_PAYMENT: "Одобрено — ждёт оплаты",
      PAID: "Оплачено ✓", WAITING_CONFIRMATION: "Ожидает подтверждения",
      CONFIRMED: "Принята", REJECTED: "Отклонена",
    };
    const kg: Record<string, string> = {
      ACTIVE: "Активдүү", COMPLETED: "Аяктады", CANCELLED: "Жокко чыгарылды",
      PENDING_DRIVER: "Жактыруусун күтүүдө", APPROVED_FOR_PAYMENT: "Жакталды — төлөмдү күтүүдө",
      PAID: "Төлөндү ✓", WAITING_CONFIRMATION: "Ырастоону күтүүдө",
      CONFIRMED: "Ырасталды", REJECTED: "Отклонено",
    };
    const en: Record<string, string> = {
      ACTIVE: "Active", COMPLETED: "Completed", CANCELLED: "Cancelled",
      PENDING_DRIVER: "Awaiting approval", APPROVED_FOR_PAYMENT: "Approved — awaiting payment",
      PAID: "Paid ✓", WAITING_CONFIRMATION: "Awaiting confirmation",
      CONFIRMED: "Confirmed", REJECTED: "Rejected",
    };
    const map = lang === "kg" ? kg : lang === "en" ? en : ru;
    return map[status] ?? status;
  };

  const session = await getSession();
  // Unauthenticated → login
  if (!session) redirect(`/${lang}/auth?mode=login&open=1&next=${encodeURIComponent(`/${lang}/driver-trips`)}`);
  if (session.role !== "DRIVER") redirect(`/${lang}`);

  if (session && !session.userId.startsWith("local-")) {
    const driver = await prisma.user
      .findUnique({ where: { id: session.userId }, select: { verified: true } })
      .catch(() => null);
    if (!driver?.verified) {
      return (
        <main className="min-h-[calc(100vh-64px)] px-4 py-10">
          <div className="mx-auto max-w-5xl">
            <h1 className="text-2xl font-bold">{copy.title}</h1>
            <div role="status" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 font-semibold text-amber-900">
              {lang === "en" ? "Your driver account is waiting for administrator approval."
                : lang === "ru" ? "Аккаунт водителя ожидает одобрения администратора."
                : "Айдоочунун аккаунту администратордун жактыруусун күтүп жатат."}
            </div>
          </div>
        </main>
      );
    }
  }

  let trips: DriverTripRow[] = [];
  try {
    trips = await prisma.trip.findMany({
      where:   { driverId: session?.userId ?? "__none__" },
      include: { bookings: { include: { passenger: true }, orderBy: { createdAt: "desc" } } },
      orderBy: [{ date: "desc" }, { departureTime: "desc" }],
    });
  } catch { trips = []; }

  return (
    <main className="min-h-[calc(100vh-64px)] px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold">{copy.title}</h1>
        <LocalDriverTrips locale={lang} />
        {trips.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">{copy.empty}</div>
        ) : (
          <div className="mt-6 space-y-5">
            {trips.map((trip) => (
              <section key={trip.id} className="three-d-card rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{trip.fromCity} → {trip.toCity}</h2>
                    <p className="text-sm text-slate-500">{trip.date} · {trip.departureTime} · {trip.availableSeats}/{trip.totalSeats} {copy.seats}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{statusLabel(trip.status)}</span>
                </div>
                <div className="mt-4 space-y-3">
                  {trip.bookings.length === 0 ? (
                    <p className="text-sm text-slate-500">{copy.noBookings}</p>
                  ) : trip.bookings.map((booking) => (
                    <BookingRow
                      key={booking.id}
                      booking={booking}
                      lang={lang}
                      statusLabel={statusLabel}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

// ─── BookingRow helper ────────────────────────────────────────────────────────
function BookingRow({
  booking,
  lang,
  statusLabel,
}: {
  booking: {
    id: string;
    status: string;
    totalPrice: number;
    ticketCode: string;
    passenger: { fullName: string; phone: string };
  };
  lang: string;
  statusLabel: (s: string) => string;
}) {
  const isPending  = booking.status === "PENDING_DRIVER";
  const isApproved = booking.status === "APPROVED_FOR_PAYMENT";
  const isLegacy   = booking.status === "WAITING_CONFIRMATION";
  const isPaid     = booking.status === "PAID";
  const isConfirmed = booking.status === "CONFIRMED";
  const isRejected = booking.status === "REJECTED";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F8F7F4] p-4">
      <div>
        <p className="font-semibold">{booking.passenger.fullName}</p>
        <p className="text-sm text-slate-500">
          {booking.passenger.phone} · {booking.totalPrice} сом · {booking.ticketCode}
        </p>
        <p className={`mt-1 text-xs font-semibold ${
          isPaid || isConfirmed ? "text-[#0D9488]"
          : isRejected          ? "text-red-600"
          : isApproved          ? "text-[#6D28D9]"
          : "text-slate-500"
        }`}>
          {statusLabel(booking.status)}
        </p>
      </div>

      {isPending && (
        <div className="flex flex-wrap gap-2">
          <ApproveBookingButton bookingId={booking.id} lang={lang} />
          <RejectBookingButton  bookingId={booking.id} lang={lang} />
        </div>
      )}

      {isApproved && (
        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
          {lang === "ru" ? "Ожидание оплаты пассажира"
            : lang === "kg" ? "Жүргүнчүнүн төлөмүн күтүп жатат"
            : "Awaiting passenger payment"}
        </span>
      )}

      {isLegacy && (
        <div className="flex flex-wrap gap-2">
          <ConfirmBookingButton
            bookingId={booking.id}
            lang={lang}
            ticketCode={booking.ticketCode}
            totalPrice={booking.totalPrice}
          />
          <RejectBookingButton bookingId={booking.id} lang={lang} />
        </div>
      )}
    </div>
  );
}
