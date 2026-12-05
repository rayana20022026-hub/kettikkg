"use client";

import Link from "next/link";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

export function TicketCard({
  locale,
  code,
  route,
  dateTime,
  car,
  plate,
  phone,
  seats,
  qrSvg,
  receiptUrl,
}: {
  locale: Locale;
  code: string;
  route: string;
  dateTime: string;
  car: string | null;
  plate: string | null;
  phone: string;
  seats: number[];
  qrSvg: string;
  receiptUrl?: string;
}) {
  const t = {
    kg: {
      confirmed: "Төлөндү ✓",
      date: "Күнү жана убактысы",
      seat: "Орун номери",
      vehicle: "Унаа",
      driver: "Айдоочу",
      id: "Билет коду",
      save: "Билетти сактоо",
      share: "WhatsApp аркылуу жөнөтүү",
      receipt: "Чекти ачуу",
    },
    ru: {
      confirmed: "Оплачено ✓",
      date: "Дата и время",
      seat: "Номер места",
      vehicle: "Автомобиль",
      driver: "Водитель",
      id: "Код билета",
      save: "Сохранить билет",
      share: "Отправить через WhatsApp",
      receipt: "Открыть чек",
    },
    en: {
      confirmed: "Paid ✓",
      date: "Date and time",
      seat: "Seat number",
      vehicle: "Vehicle",
      driver: "Driver",
      id: "Ticket code",
      save: "Save ticket",
      share: "Share on WhatsApp",
      receipt: "Open receipt",
    },
  }[locale];

  function saveTicket() {
    const blob = new Blob([qrSvg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `GETTIK-${code}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function shareWhatsApp() {
    const text = `GETTIK.KG ${t.id}: ${code}\n${route}\n${dateTime}\n${t.seat}: ${seats.join(", ") || "—"}\n${t.vehicle}: ${car ?? ""} ${plate ?? ""}\n${t.driver}: ${phone}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <article id={`ticket-${code}`} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg">
      {/* Status bar — green for paid */}
      <div className="bg-[#16A34A] px-5 py-3 text-sm font-bold text-white">✓ {t.confirmed}</div>

      <div className="p-5">
        <div className="grid gap-5 sm:grid-cols-[1fr_150px]">
          <div>
            <p className="text-2xl font-bold">{route}</p>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-[var(--soft)] p-3">
                <dt className="text-xs text-[var(--muted)]">{t.date}</dt>
                <dd className="mt-1 font-bold">{dateTime}</dd>
              </div>
              <div className="rounded-xl bg-[var(--soft)] p-3">
                <dt className="text-xs text-[var(--muted)]">{t.seat}</dt>
                <dd className="mt-1 font-bold">{seats.join(", ") || "—"}</dd>
              </div>
              <div className="rounded-xl bg-[var(--soft)] p-3">
                <dt className="text-xs text-[var(--muted)]">{t.vehicle}</dt>
                <dd className="mt-1 font-bold">{car} · {plate}</dd>
              </div>
              <div className="rounded-xl bg-[var(--soft)] p-3">
                <dt className="text-xs text-[var(--muted)]">{t.driver}</dt>
                <dd className="mt-1 font-bold">{phone}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-[var(--muted)]">
              {t.id}: <b className="text-[var(--foreground)]">{code}</b>
            </p>
          </div>

          <div
            className="flex items-center justify-center rounded-xl border border-dashed border-[var(--border)] p-3"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
        </div>

        {/* Action buttons */}
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={saveTicket}
            className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-bold"
          >
            {t.save}
          </button>
          <button
            type="button"
            onClick={shareWhatsApp}
            className="rounded-xl bg-[#22C55E] px-4 py-3 text-sm font-bold text-white"
          >
            {t.share}
          </button>
        </div>

        {/* Receipt link — shown when receiptUrl is provided */}
        {receiptUrl && (
          <Link
            href={receiptUrl}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-[#7C3AED]/30 bg-[#EDE9FE] px-4 py-3 text-sm font-bold text-[#6D28D9] transition hover:bg-[#DDD6FE]"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            {t.receipt}
          </Link>
        )}
      </div>
    </article>
  );
}
