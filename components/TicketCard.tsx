"use client";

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
}) {
  const t = {
    kg: { confirmed: "Ырасталды", date: "Күнү жана убактысы", seat: "Орун номери", vehicle: "Унаа", driver: "Айдоочу", id: "Билет коду", save: "Билетти сактоо", share: "WhatsApp аркылуу жөнөтүү" },
    ru: { confirmed: "Подтверждено", date: "Дата и время", seat: "Номер места", vehicle: "Автомобиль", driver: "Водитель", id: "Код билета", save: "Сохранить билет", share: "Отправить через WhatsApp" },
    en: { confirmed: "Confirmed", date: "Date and time", seat: "Seat number", vehicle: "Vehicle", driver: "Driver", id: "Ticket code", save: "Save ticket", share: "Share on WhatsApp" },
  }[locale];
  t.confirmed = locale === "en" ? "Approved" : locale === "ru" ? "Одобрено" : "Бекитилди";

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
      <div className="bg-[#0D9488] px-5 py-3 text-sm font-bold text-white">✓ {t.confirmed}</div>
      <div className="p-5">
        <div className="grid gap-5 sm:grid-cols-[1fr_150px]">
          <div>
            <p className="text-2xl font-bold">{route}</p>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-[var(--soft)] p-3"><dt className="text-xs text-[var(--muted)]">{t.date}</dt><dd className="mt-1 font-bold">{dateTime}</dd></div>
              <div className="rounded-xl bg-[var(--soft)] p-3"><dt className="text-xs text-[var(--muted)]">{t.seat}</dt><dd className="mt-1 font-bold">{seats.join(", ") || "—"}</dd></div>
              <div className="rounded-xl bg-[var(--soft)] p-3"><dt className="text-xs text-[var(--muted)]">{t.vehicle}</dt><dd className="mt-1 font-bold">{car} · {plate}</dd></div>
              <div className="rounded-xl bg-[var(--soft)] p-3"><dt className="text-xs text-[var(--muted)]">{t.driver}</dt><dd className="mt-1 font-bold">{phone}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-[var(--muted)]">{t.id}: <b className="text-[var(--foreground)]">{code}</b></p>
          </div>
          <div className="flex items-center justify-center rounded-xl border border-dashed border-[var(--border)] p-3" dangerouslySetInnerHTML={{ __html: qrSvg }} />
        </div>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={saveTicket} className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-bold">{t.save}</button>
          <button type="button" onClick={shareWhatsApp} className="rounded-xl bg-[#22C55E] px-4 py-3 text-sm font-bold text-white">{t.share}</button>
        </div>
      </div>
    </article>
  );
}
