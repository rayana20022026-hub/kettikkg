"use client";

import { confirmBooking } from "@/lib/actions/trips";

export function ConfirmBookingButton({
  bookingId,
  lang,
  ticketCode,
  totalPrice,
}: {
  bookingId: string;
  lang: string;
  ticketCode: string;
  totalPrice: number;
}) {
  const label = lang === "kg" ? "Төлөмдү ырастоо" : lang === "ru" ? "Подтвердить оплату" : "Confirm payment";
  function mirrorConfirmation() {
    try {
      const tickets = JSON.parse(localStorage.getItem("gettik-tickets") || "[]") as Array<Record<string, unknown>>;
      const next = tickets.map((ticket) =>
        ticket.ticketCode === ticketCode || ticket.id === ticketCode
          ? { ...ticket, status: "CONFIRMED", ticketCode }
          : ticket,
      );
      localStorage.setItem("gettik-tickets", JSON.stringify(next));
      const balances = JSON.parse(localStorage.getItem("gettik-balances") || "{}") as Record<string, number>;
      const key = "current-driver";
      balances[key] = Math.max(0, (balances[key] ?? 1000) - Math.floor(totalPrice * 0.1));
      localStorage.setItem("gettik-balances", JSON.stringify(balances));
    } catch {
      // Keep the server-side transaction as the source of truth.
    }
  }

  return (
    <form action={confirmBooking} onSubmit={mirrorConfirmation}>
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="lang" value={lang} />
      <button type="submit" className="rounded-xl bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white">
        {label}
      </button>
    </form>
  );
}
