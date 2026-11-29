"use client";

import type { Locale } from "@/app/[lang]/dictionaries-shared";
import { useTrips } from "./LocaleProvider";

export function LocalTickets({
  locale,
  showEmptyState = false,
  emptyMessage = "",
}: {
  locale: Locale;
  showEmptyState?: boolean;
  emptyMessage?: string;
}) {
  const { tickets } = useTrips();
  const t = {
    kg: { confirmed: "Ырасталды", waiting: "Ырастоону күтүүдө", locallySaved: "Браузерде сакталды", route: "Сапар", seat: "Орун", parcel: "Посылка", passenger: "Жүргүнчү", code: "Билет коду", demo: "Демо-өтүнүч: чыныгы айдоочуга жөнөтүлгөн жок." },
    ru: { confirmed: "Подтверждено", waiting: "Ожидает подтверждения", locallySaved: "Сохранено в браузере", route: "Поездка", seat: "Место", parcel: "Посылка", passenger: "Пассажир", code: "Код билета", demo: "Демо-заявка: не отправлена реальному водителю." },
    en: { confirmed: "Confirmed", waiting: "Awaiting confirmation", locallySaved: "Saved in this browser", route: "Trip", seat: "Seat", parcel: "Parcel", passenger: "Passenger", code: "Ticket code", demo: "Demo request: it was not sent to a real driver." },
  }[locale];
  t.confirmed = locale === "en" ? "Approved" : locale === "ru" ? "Одобрено" : "Бекитилди";
  if (tickets.length === 0) {
    return showEmptyState
      ? <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center text-[var(--muted)] shadow-lg">{emptyMessage}</div>
      : null;
  }

  return (
    <div className="mt-6 grid gap-4">
      {tickets.map((ticket, index) => (
        <article
          key={`${ticket.tripId}-${index}`}
          className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg"
        >
          {ticket.demo ? (
            <div className="bg-violet-100 px-5 py-3 text-sm font-bold text-violet-800">{t.locallySaved}</div>
          ) : ticket.status === "CONFIRMED" ? (
            <div className="bg-[#0D9488] px-5 py-3 text-sm font-bold text-white">✓ {t.confirmed}</div>
          ) : (
            <div className="bg-[#FEF3C7] px-5 py-3 text-sm font-bold text-[#92400E]">{t.waiting}</div>
          )}
          <div className="p-5">
            <p className="text-xl font-bold">{ticket.route || t.route}</p>
            {ticket.demo && <p className="mt-2 text-xs font-semibold text-amber-700">{t.demo}</p>}
            <p className="mt-2 text-sm text-[var(--muted)]">
              {t.seat}: {ticket.seats?.join(", ") || "—"} · {ticket.type === "PARCEL" ? t.parcel : t.passenger}
            </p>
            {ticket.status === "CONFIRMED" && (
              <p className="mt-3 text-xs text-[var(--muted)]">
                {t.code}: <b className="text-[var(--foreground)]">{ticket.ticketCode || ticket.tripId}</b>
              </p>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
