"use client";

import { approveBooking } from "@/lib/actions/trips";

export function ApproveBookingButton({
  bookingId,
  lang,
}: {
  bookingId: string;
  lang: string;
}) {
  const label =
    lang === "kg" ? "Уруксат берүү" : lang === "ru" ? "Одобрить" : "Approve";

  return (
    <form action={approveBooking}>
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="lang"      value={lang} />
      <button
        type="submit"
        className="rounded-xl bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0f766e]"
      >
        {label}
      </button>
    </form>
  );
}
