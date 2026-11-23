"use client";

import { useState } from "react";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

type LocalTicket = {
  tripId?: string;
  ticketCode?: string;
  route?: string;
  seats?: number[];
  type?: "PASSENGER" | "PARCEL";
  status?: "WAITING_CONFIRMATION" | "CONFIRMED";
  createdAt?: string;
};

export function LocalTickets({ locale }: { locale: Locale }) {
  const t = {
    kg: { confirmed: "Ырасталды", waiting: "Ырастоону күтүүдө", route: "Сапар", seat: "Орун", parcel: "Посылка", passenger: "Жүргүнчү", code: "Билет коду" },
    ru: { confirmed: "Подтверждено", waiting: "Ожидает подтверждения", route: "Поездка", seat: "Место", parcel: "Посылка", passenger: "Пассажир", code: "Код билета" },
    en: { confirmed: "Confirmed", waiting: "Awaiting confirmation", route: "Trip", seat: "Seat", parcel: "Parcel", passenger: "Passenger", code: "Ticket code" },
  }[locale];
  const [tickets] = useState<LocalTicket[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("gettik-tickets") || "[]");
    } catch {
      return [];
    }
  });

  if (tickets.length === 0) return null;

  return (
    <div className="mt-6 grid gap-4">
      {tickets.map((ticket, index) => (
        <article
          key={`${ticket.tripId}-${index}`}
          className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg"
        >
          {ticket.status === "CONFIRMED" ? (
            <div className="bg-[#0D9488] px-5 py-3 text-sm font-bold text-white">✓ {t.confirmed}</div>
          ) : (
            <div className="bg-[#FEF3C7] px-5 py-3 text-sm font-bold text-[#92400E]">{t.waiting}</div>
          )}
          <div className="p-5">
            <p className="text-xl font-bold">{ticket.route || t.route}</p>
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
