"use client";

import { rejectBooking } from "@/lib/actions/trips";

export function RejectBookingButton({
  bookingId,
  lang,
}: {
  bookingId: string;
  lang: string;
}) {
  const label =
    lang === "kg" ? "Баш тартуу" : lang === "ru" ? "Отклонить" : "Decline";

  return (
    <form action={rejectBooking}>
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="lang"      value={lang} />
      <button
        type="submit"
        className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
      >
        {label}
      </button>
    </form>
  );
}
