"use client";

import { useActionState, useState } from "react";
import { driverAcceptBooking, driverDeclineBooking } from "@/lib/actions/driver";

type BookingRow = {
  id:          string;
  status:      string;
  bookingType: "PASSENGER" | "PARCEL";
  seatsCount:  number;
  totalPrice:  number;
  ticketCode:  string;
  createdAt:   string;
  passenger: {
    fullName: string;
    phone:    string;
  };
  trip: {
    fromCity:       string;
    toCity:         string;
    date:           string;
    departureTime:  string;
    pickupPoint:    string;
    availableSeats: number;
    totalSeats:     number;
  };
};

const i18n = {
  ru: {
    title: "Заявки клиентов",
    subtitle: "Пассажиры и отправители посылок на ваши поездки. При принятии заявки свободные места уменьшаются автоматически.",
    newCount: (n: number) => `${n} новых`,
    filters: { all: "Все", pending: "Ожидают", confirmed: "Подтверждены", rejected: "Отклонены" },
    status: { pending: "Ожидает", confirmed: "Подтверждена", paid: "Оплачена", rejected: "Отклонена" },
    passenger: "Пассажир",
    parcel: "Посылка",
    seats: (n: number) => `${n} ${n === 1 ? "место" : n < 5 ? "места" : "мест"}`,
    client: "Клиент",
    amount: "Сумма",
    currency: "сом",
    pickup: "Посадка",
    freeSeats: (a: number, t: number) => `Свободно ${a} из ${t}`,
    requestedAt: "Заявка от",
    call: "Позвонить",
    whatsapp: "WhatsApp",
    noPhone: "Телефон не указан",
    accept: "Принять заявку",
    decline: "Отклонить",
    awaitingPayment: "Заявка подтверждена — ожидается оплата клиента",
    empty: "Заявок пока нет. Добавьте поездку, чтобы начать получать заявки.",
    emptyFilter: "Заявок с таким статусом нет.",
    waText: (route: string, date: string) => `Здравствуйте! Это водитель GETTIK.KG по вашей заявке: ${route}, ${date}.`,
    dateLocale: "ru-RU",
  },
  kg: {
    title: "Кардарлардын өтүнүчтөрү",
    subtitle: "Сапарларыңызга жүргүнчүлөр жана посылка жөнөтүүчүлөр. Өтүнүч кабыл алынганда бош орундар автоматтык түрдө азаят.",
    newCount: (n: number) => `${n} жаңы`,
    filters: { all: "Баары", pending: "Күтүүдө", confirmed: "Ырасталды", rejected: "Четке кагылды" },
    status: { pending: "Күтүүдө", confirmed: "Ырасталды", paid: "Төлөндү", rejected: "Четке кагылды" },
    passenger: "Жүргүнчү",
    parcel: "Посылка",
    seats: (n: number) => `${n} орун`,
    client: "Кардар",
    amount: "Сумма",
    currency: "сом",
    pickup: "Отуруу жайы",
    freeSeats: (a: number, t: number) => `${t} ичинен ${a} бош`,
    requestedAt: "Өтүнүч",
    call: "Чалуу",
    whatsapp: "WhatsApp",
    noPhone: "Телефон көрсөтүлгөн эмес",
    accept: "Кабыл алуу",
    decline: "Четке кагуу",
    awaitingPayment: "Өтүнүч ырасталды — кардардын төлөмү күтүлүүдө",
    empty: "Азырынча өтүнүчтөр жок. Өтүнүч алуу үчүн сапар кошуңуз.",
    emptyFilter: "Мындай статустагы өтүнүчтөр жок.",
    waText: (route: string, date: string) => `Саламатсызбы! Бул GETTIK.KG айдоочусу, сиздин өтүнүчүңүз боюнча: ${route}, ${date}.`,
    dateLocale: "ky-KG",
  },
  en: {
    title: "Client requests",
    subtitle: "Passengers and parcel senders on your trips. Accepting a request reduces the free seats automatically.",
    newCount: (n: number) => `${n} new`,
    filters: { all: "All", pending: "Pending", confirmed: "Confirmed", rejected: "Declined" },
    status: { pending: "Pending", confirmed: "Confirmed", paid: "Paid", rejected: "Declined" },
    passenger: "Passenger",
    parcel: "Parcel",
    seats: (n: number) => `${n} ${n === 1 ? "seat" : "seats"}`,
    client: "Client",
    amount: "Amount",
    currency: "KGS",
    pickup: "Pickup",
    freeSeats: (a: number, t: number) => `${a} of ${t} free`,
    requestedAt: "Requested",
    call: "Call",
    whatsapp: "WhatsApp",
    noPhone: "No phone number",
    accept: "Accept request",
    decline: "Decline",
    awaitingPayment: "Request confirmed — waiting for the client's payment",
    empty: "No requests yet. Add a trip to start receiving requests.",
    emptyFilter: "No requests with this status.",
    waText: (route: string, date: string) => `Hello! This is your GETTIK.KG driver about your request: ${route}, ${date}.`,
    dateLocale: "en-US",
  },
} as const;
type Lang = keyof typeof i18n;
type T = (typeof i18n)[Lang];

type StatusGroup = "pending" | "confirmed" | "rejected";

function statusGroup(status: string): StatusGroup {
  if (status === "PENDING_DRIVER" || status === "WAITING_CONFIRMATION") return "pending";
  if (status === "REJECTED") return "rejected";
  return "confirmed"; // APPROVED_FOR_PAYMENT, PAID, CONFIRMED, PENDING_PAYMENT
}

function StatusBadge({ status, t }: { status: string; t: T }) {
  const group = statusGroup(status);
  const label = status === "PAID" ? t.status.paid : t.status[group];
  const cls =
    group === "pending"   ? "bg-amber-100 text-amber-800" :
    group === "rejected"  ? "bg-red-100 text-red-700" :
                            "bg-emerald-100 text-emerald-800";
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${cls}`}>{label}</span>;
}

function ActionButton({
  bookingId,
  kind,
  t,
}: {
  bookingId: string;
  kind: "accept" | "decline";
  t: T;
}) {
  const [state, formAction, pending] = useActionState(
    kind === "accept" ? driverAcceptBooking : driverDeclineBooking,
    undefined,
  );
  return (
    <form action={formAction}>
      <input type="hidden" name="bookingId" value={bookingId} />
      <button
        type="submit"
        disabled={pending}
        className={
          kind === "accept"
            ? "rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-500/20 transition hover:-translate-y-0.5 disabled:opacity-60"
            : "rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
        }
      >
        {pending ? "…" : kind === "accept" ? `✓ ${t.accept}` : `✕ ${t.decline}`}
      </button>
      {state && "error" in state && (
        <p className="mt-1 text-xs text-red-600">{state.error}</p>
      )}
    </form>
  );
}

function BookingCard({ booking, t }: { booking: BookingRow; t: T }) {
  const group = statusGroup(booking.status);
  const isParcel = booking.bookingType === "PARCEL";
  const canAct = booking.status === "PENDING_DRIVER";
  const route = `${booking.trip.fromCity} → ${booking.trip.toCity}`;
  const tripDate = new Intl.DateTimeFormat(t.dateLocale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${booking.trip.date}T12:00:00`));
  const createdAt = new Date(booking.createdAt).toLocaleString(t.dateLocale, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  const phoneDigits = booking.passenger.phone.replace(/\D/g, "");
  const waHref = phoneDigits
    ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(t.waText(route, `${tripDate} ${booking.trip.departureTime}`))}`
    : "";

  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
        group === "pending" ? "border-amber-200 shadow-amber-100" : "border-[#E5E7EB]"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-base font-extrabold text-[#1E1B2E]">{route}</p>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            {tripDate} · {booking.trip.departureTime} · {t.pickup}: {booking.trip.pickupPoint}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              isParcel ? "bg-sky-100 text-sky-800" : "bg-[#EDE9FE] text-[#6D28D9]"
            }`}
          >
            {isParcel ? `📦 ${t.parcel}` : `👤 ${t.passenger} · ${t.seats(booking.seatsCount)}`}
          </span>
          <StatusBadge status={booking.status} t={t} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F9FAFB] p-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">{t.client}</p>
          <p className="font-bold text-[#1E1B2E]">{booking.passenger.fullName}</p>
          <p className="text-sm text-[#6B7280]">{booking.passenger.phone || t.noPhone}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">{t.amount}</p>
          <p className="text-lg font-extrabold text-[#059669]">
            {booking.totalPrice} {t.currency}
          </p>
          <p className="text-xs text-[#6B7280]">{booking.ticketCode}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {booking.passenger.phone && (
          <>
            <a
              href={`tel:${booking.passenger.phone.replace(/[^\d+]/g, "")}`}
              className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] px-4 py-2.5 text-sm font-bold text-[#6D28D9] transition hover:bg-[#EDE9FE]"
            >
              📞 {t.call}
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
            >
              💬 {t.whatsapp}
            </a>
          </>
        )}
        {canAct && (
          <div className="ml-auto flex flex-wrap gap-2">
            <ActionButton bookingId={booking.id} kind="decline" t={t} />
            <ActionButton bookingId={booking.id} kind="accept" t={t} />
          </div>
        )}
      </div>

      {canAct && (
        <p className="mt-2 text-xs text-[#6B7280]">
          {t.freeSeats(booking.trip.availableSeats, booking.trip.totalSeats)} · {t.requestedAt} {createdAt}
        </p>
      )}

      {booking.status === "APPROVED_FOR_PAYMENT" && (
        <p className="mt-3 rounded-xl bg-[#EDE9FE] px-4 py-2.5 text-sm font-semibold text-[#6D28D9]">
          ⏳ {t.awaitingPayment}
        </p>
      )}
    </article>
  );
}

type Filter = "all" | StatusGroup;

export function DriverRequestsClient({
  bookings,
  lang = "ru",
}: {
  bookings: BookingRow[];
  lang?: string;
}) {
  const t = i18n[(lang in i18n ? lang : "ru") as Lang];
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = filter === "all" ? bookings : bookings.filter((b) => statusGroup(b.status) === filter);
  const pendingCount = bookings.filter((b) => statusGroup(b.status) === "pending").length;

  const filters: Filter[] = ["all", "pending", "confirmed", "rejected"];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-extrabold text-[#1E1B2E]">{t.title}</h2>
          {pendingCount > 0 && (
            <span className="rounded-full bg-red-500 px-2.5 py-0.5 text-xs font-bold text-white">
              {t.newCount(pendingCount)}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-[#6B7280]">{t.subtitle}</p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              filter === value
                ? "border-[#7C3AED] bg-[#7C3AED] text-white"
                : "border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#F5F3FF]"
            }`}
          >
            {t.filters[value]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white px-8 py-12 text-center text-[#6B7280] shadow-sm">
          <p className="text-4xl" aria-hidden="true">📭</p>
          <p className="mt-3 font-semibold">{filter === "all" ? t.empty : t.emptyFilter}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((booking) => (
            <BookingCard key={booking.id} booking={booking} t={t} />
          ))}
        </div>
      )}
    </div>
  );
}
