"use client";

import { useState } from "react";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

type LocalTrip = {
  id: string;
  fromCity: string;
  toCity: string;
  date: string;
  departureTime: string;
  price: number;
  seatMap: string;
};

type LocalTicket = {
  tripId?: string;
  ticketCode?: string;
  route?: string;
  seats?: number[];
  status?: "WAITING_CONFIRMATION" | "CONFIRMED";
  totalPrice?: number;
};

export function LocalDriverTrips({ locale }: { locale: Locale }) {
  const t = {
    kg: { noTickets: "Брондоо жок", seats: "Орундар", confirmed: "Ырасталды", paid: "Төлөм жөнөтүлдү", confirm: "Төлөмдү ырастоо" },
    ru: { noTickets: "Заявок пока нет", seats: "Места", confirmed: "Подтверждено", paid: "Оплата отправлена", confirm: "Подтвердить оплату" },
    en: { noTickets: "No booking requests yet", seats: "Seats", confirmed: "Confirmed", paid: "Payment submitted", confirm: "Confirm payment" },
  }[locale];
  const [trips] = useState<LocalTrip[]>(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(localStorage.getItem("gettik-trips") || "[]"); } catch { return []; }
  });
  const [tickets, setTickets] = useState<LocalTicket[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("gettik-tickets") || "[]");
    } catch {
      return [];
    }
  });

  function confirm(ticketIndex: number) {
    const ticket = tickets[ticketIndex];
    setTickets((current) => {
      const next = current.map((ticketItem, index) =>
        index === ticketIndex ? { ...ticketItem, status: "CONFIRMED" as const } : ticketItem,
      );
      localStorage.setItem("gettik-tickets", JSON.stringify(next));
      return next;
    });
    if (ticket) {
      try {
        const saved = JSON.parse(localStorage.getItem("gettik-trips") || "[]") as Array<Record<string, unknown>>;
        const nextTrips = saved.map((trip) =>
          trip.id === ticket.tripId
            ? { ...trip, availableSeats: Math.max(0, Number(trip.availableSeats ?? trip.totalSeats ?? 1) - (ticket.seats?.length || 1)) }
            : trip,
        );
        localStorage.setItem("gettik-trips", JSON.stringify(nextTrips));
      } catch {}
      try {
        const balances = JSON.parse(localStorage.getItem("gettik-balances") || "{}") as Record<string, number>;
        balances["current-driver"] = Math.max(
          0,
          (balances["current-driver"] ?? 1000) - Math.floor((ticket.totalPrice ?? 0) * 0.1),
        );
        localStorage.setItem("gettik-balances", JSON.stringify(balances));
      } catch {}
    }
  }

  if (trips.length === 0) return null;

  return (
    <div className="mt-6 space-y-4">
      {trips.map((trip) => {
        const matching = tickets.filter((ticket) => ticket.tripId === trip.id);
        return (
          <section key={trip.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="text-lg font-bold">{trip.fromCity} → {trip.toCity}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{trip.date} · {trip.departureTime} · {trip.price} сом/орун</p>
            {matching.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted)]">{t.noTickets}</p>
            ) : matching.map((ticket, index) => (
              <div key={`${ticket.ticketCode}-${index}`} className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--soft)] p-4">
                <div>
                  <p className="font-bold">{ticket.route}</p>
                  <p className="text-sm text-[var(--muted)]">{t.seats}: {ticket.seats?.join(", ")} · {ticket.status === "CONFIRMED" ? t.confirmed : t.paid}</p>
                </div>
                {ticket.status !== "CONFIRMED" && (
                  <button type="button" onClick={() => confirm(tickets.indexOf(ticket))} className="rounded-xl bg-[#0D9488] px-4 py-2 text-sm font-bold text-white">
                    {t.confirm}
                  </button>
                )}
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
