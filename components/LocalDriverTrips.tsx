"use client";

import type { Locale } from "@/app/[lang]/dictionaries-shared";
import { useTrips } from "./LocaleProvider";

export function LocalDriverTrips({ locale }: { locale: Locale }) {
  const { trips, tickets, saveTrips, saveTickets, localSession } = useTrips();
  const t = {
    kg: { noTickets: "Заявок пока нет", seats: "Места", confirmed: "Кабыл алынды", rejected: "Отклонено", paid: "Төлөм жөнөтүлдү", confirm: "Кабыл алуу", reject: "Отклонить" },
    ru: { noTickets: "Заявок пока нет", seats: "Места", confirmed: "Принято", rejected: "Отклонено", paid: "Оплата отправлена", confirm: "Принять", reject: "Отклонить" },
    en: { noTickets: "No booking requests yet", seats: "Seats", confirmed: "Accepted", rejected: "Rejected", paid: "Payment submitted", confirm: "Accept", reject: "Reject" },
  }[locale];
  function confirm(ticketIndex: number) {
    const ticket = tickets[ticketIndex];
    const nextTickets = tickets.map((ticketItem, index) =>
      index === ticketIndex ? { ...ticketItem, status: "CONFIRMED" as const } : ticketItem,
    );
    saveTickets(nextTickets);
    if (ticket) {
      const nextTrips = trips.map((trip) =>
        trip.id === ticket.tripId
          ? { ...trip, availableSeats: Math.max(0, Number(trip.availableSeats ?? trip.totalSeats ?? 1) - (ticket.seats?.length || 1)) }
          : trip,
      );
      saveTrips(nextTrips);
      try {
        const balances = JSON.parse(localStorage.getItem("gettik-balances") || "{}") as Record<string, number>;
        balances["current-driver"] = Math.max(
          0,
          (balances["current-driver"] ?? 1000) - Math.floor((ticket.totalPrice ?? 0) * 0.1),
        );
        localStorage.setItem("gettik-balances", JSON.stringify(balances));
        const currentSession = JSON.parse(localStorage.getItem("gettik-session") || "null") as { role?: string; balance?: number } | null;
        if (currentSession?.role === "DRIVER") {
          currentSession.balance = Math.max(0, (currentSession.balance ?? 1000) - Math.floor((ticket.totalPrice ?? 0) * 0.1));
          localStorage.setItem("gettik-session", JSON.stringify(currentSession));
          window.dispatchEvent(new Event("gettik-session-change"));
        }
      } catch {}
    }
  }

  function reject(ticketIndex: number) {
    saveTickets(tickets.map((ticket, index) =>
      index === ticketIndex ? { ...ticket, status: "REJECTED" as const } : ticket,
    ));
  }

  if (localSession?.role !== "DRIVER") return null;
  if (!localSession.verified) {
    return <p role="status" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 font-semibold text-amber-900">{locale === "en" ? "Waiting for administrator approval." : locale === "ru" ? "Ожидает одобрения администратора." : "Администратордун жактыруусун күтүп жатат."}</p>;
  }
  if (trips.length === 0) return null;

  return (
    <div className="mt-6 space-y-4">
      {trips.map((trip) => {
        const matching = tickets.filter((ticket) => ticket.tripId === trip.id);
        return (
          <section key={trip.id} className="three-d-card rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="text-lg font-bold">{trip.fromCity} → {trip.toCity}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{trip.date} · {trip.departureTime} · {trip.price} сом/орун</p>
            {matching.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted)]">{t.noTickets}</p>
            ) : matching.map((ticket, index) => (
              <div key={`${ticket.ticketCode}-${index}`} className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--soft)] p-4">
                <div>
                  <p className="font-bold">{ticket.route}</p>
                  <p className="text-sm text-[var(--muted)]">{t.seats}: {ticket.seats?.join(", ")} · {ticket.status === "CONFIRMED" ? t.confirmed : ticket.status === "REJECTED" ? t.rejected : t.paid}</p>
                </div>
                {ticket.status === "WAITING_CONFIRMATION" && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => confirm(tickets.indexOf(ticket))} className="rounded-xl bg-[#0D9488] px-4 py-2 text-sm font-bold text-white">
                      {t.confirm}
                    </button>
                    <button type="button" onClick={() => reject(tickets.indexOf(ticket))} className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-bold text-red-700">
                      {t.reject}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
