"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

// ── i18n ──────────────────────────────────────────────────────────────────────
const copy = {
  ru: {
    success:        "Оплата прошла успешно",
    pending:        "Подтверждаем оплату…",
    pendingHint:    "Это обычно занимает несколько секунд",
    receipt:        "Электронный чек",
    txId:           "Номер транзакции",
    receiptNo:      "Номер чека",
    paidAt:         "Дата и время оплаты",
    route:          "Маршрут",
    departure:      "Отправление",
    seats:          "Места",
    passenger:      "Пассажир",
    passengerPh:    "Телефон пассажира",
    driverPh:       "Телефон водителя",
    vehicle:        "Автомобиль",
    amount:         "Сумма",
    method:         "Способ оплаты",
    methodVal:      "Finik (QR / Приложение)",
    qrTitle:        "QR-код для водителя",
    qrHint:         "Покажите при посадке",
    copyCode:       "Скопировать номер чека",
    copied:         "Скопировано!",
    download:       "Скачать PDF",
    downloadingPdf: "Скачивание PDF…",
    myTickets:      "← Мои билеты",
    som:            "сом",
    footer:         "gettik.kg",
  },
  kg: {
    success:        "Төлөм ийгиликтүү өттү",
    pending:        "Төлөм тастыкталууда…",
    pendingHint:    "Бул адатта бир нече секунд созулат",
    receipt:        "Электрондук чек",
    txId:           "Транзакция номери",
    receiptNo:      "Чек номери",
    paidAt:         "Төлөм күнү жана убактысы",
    route:          "Маршрут",
    departure:      "Жөнөө убактысы",
    seats:          "Орундар",
    passenger:      "Жүргүнчү",
    passengerPh:    "Жүргүнчүнүн телефону",
    driverPh:       "Айдоочунун телефону",
    vehicle:        "Унаа",
    amount:         "Сумма",
    method:         "Төлөм ыкмасы",
    methodVal:      "Finik (QR / Колдонмо)",
    qrTitle:        "Айдоочу үчүн QR-код",
    qrHint:         "Түшүүдө көрсөтүңүз",
    copyCode:       "Чек номерин көчүрүү",
    copied:         "Көчүрүлдү!",
    download:       "PDF жүктөө",
    downloadingPdf: "PDF жүктөлүүдө…",
    myTickets:      "← Менин билеттерим",
    som:            "сом",
    footer:         "gettik.kg",
  },
  en: {
    success:        "Payment successful",
    pending:        "Confirming payment…",
    pendingHint:    "This usually takes a few seconds",
    receipt:        "Receipt",
    txId:           "Transaction ID",
    receiptNo:      "Receipt number",
    paidAt:         "Payment date & time",
    route:          "Route",
    departure:      "Departure",
    seats:          "Seats",
    passenger:      "Passenger",
    passengerPh:    "Passenger phone",
    driverPh:       "Driver phone",
    vehicle:        "Vehicle",
    amount:         "Amount paid",
    method:         "Payment method",
    methodVal:      "Finik (QR / App)",
    qrTitle:        "Driver QR code",
    qrHint:         "Show when boarding",
    copyCode:       "Copy receipt number",
    copied:         "Copied!",
    download:       "Download PDF",
    downloadingPdf: "Downloading PDF…",
    myTickets:      "← My tickets",
    som:            "som",
    footer:         "gettik.kg",
  },
} as const;

function fmt(iso: string) {
  try {
    return new Date(iso).toLocaleString("ru-RU", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch { return iso; }
}

// ── Types ─────────────────────────────────────────────────────────────────────
export interface ReceiptClientProps {
  locale:         Locale;
  bookingId:      string;
  ticketCode:     string;
  route:          string;
  date:           string;
  departureTime:  string;
  seats:          number[];
  passengerName:  string;
  passengerPhone: string;
  driverPhone:    string;
  carModel:       string | null;
  carNumber:      string | null;
  totalPrice:     number;
  finikTxId:      string | null;
  paidAt:         string;
  qrSvg:          string;
  initialStatus:  string;
}

// ── Spinner SVG ───────────────────────────────────────────────────────────────
function Spinner({ size = 40 }: { size?: number }) {
  return (
    <svg className="animate-spin text-[#7C3AED]" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
export function ReceiptClient(props: ReceiptClientProps) {
  const c = copy[props.locale];

  // ── State ────────────────────────────────────────────────────────────────
  const [status,    setStatus]    = useState(props.initialStatus);
  const [qrSvg,     setQrSvg]     = useState(props.qrSvg);
  const [finikTxId, setFinikTxId] = useState(props.finikTxId);
  const [paidAt,    setPaidAt]    = useState(props.paidAt);
  const [forceShow, setForceShow] = useState(false);
  const [copied,    setCopied]    = useState(false);
  const [downloading, setDownloading] = useState(false);

  const isPaid = status === "PAID" || status === "CONFIRMED" || forceShow;

  const pollRef      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const forceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Poll status ──────────────────────────────────────────────────────────
  const poll = useCallback(async () => {
    try {
      const res = await fetch(`/api/tickets/${props.bookingId}/status`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json() as {
        booking: {
          status: string;
          finikTxId: string | null;
          payment: { finikTxId: string | null; createdAt: string } | null;
          createdAt: string;
        };
      };
      const b = data.booking;
      setStatus(b.status);
      if (b.finikTxId)          setFinikTxId(b.finikTxId);
      if (b.payment?.finikTxId) setFinikTxId(b.payment.finikTxId);
      if (b.payment?.createdAt) setPaidAt(b.payment.createdAt);
    } catch { /* ignore */ }
  }, [props.bookingId]);

  // ── Auto-generate QR client-side when paid but no server QR ─────────────
  useEffect(() => {
    if (!isPaid || qrSvg) return;
    import("qrcode").then((QRCode) => {
      QRCode.toString(
        `GETTIK:${props.ticketCode}:${props.bookingId}:${props.bookingId}`,
        { type: "svg", width: 180, margin: 1 },
      ).then(setQrSvg).catch(() => {});
    });
  }, [isPaid, qrSvg, props.ticketCode, props.bookingId]);

  // ── Polling loop ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (isPaid) return;
    poll();
    function schedule() {
      pollRef.current = setTimeout(async () => {
        await poll();
        setStatus((prev) => {
          if (prev !== "PAID" && prev !== "CONFIRMED") schedule();
          return prev;
        });
      }, 2500);
    }
    schedule();
    forceTimeout.current = setTimeout(() => setForceShow(true), 8000);
    return () => {
      if (pollRef.current)      clearTimeout(pollRef.current);
      if (forceTimeout.current) clearTimeout(forceTimeout.current);
    };
  }, [isPaid, poll]);

  // ── Copy receipt number ──────────────────────────────────────────────────
  function handleCopy() {
    navigator.clipboard.writeText(props.ticketCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  // ── Download PDF — drawn directly onto jsPDF canvas (no html2canvas) ────
  async function handleDownloadPdf() {
    setDownloading(true);
    try {
      const { jsPDF } = await import("jspdf");

      // ── Generate QR as a data-URL PNG ──────────────────────────────────
      let qrDataUrl = "";
      try {
        const QRCode = await import("qrcode");
        qrDataUrl = await QRCode.toDataURL(
          `GETTIK:${props.ticketCode}:${props.bookingId}:${props.bookingId}`,
          { width: 160, margin: 1 },
        );
      } catch { /* skip QR if generation fails */ }

      // ── Page geometry (mm) ─────────────────────────────────────────────
      const W   = 100;   // card width  mm
      const doc = new jsPDF({ unit: "mm", format: [W, 230] });

      // ── Purple header ──────────────────────────────────────────────────
      doc.setFillColor(91, 33, 182);
      doc.rect(0, 0, W, 22, "F");

      // "G" badge
      doc.setFillColor(255, 255, 255, 0.2);
      doc.roundedRect(5, 4, 12, 12, 2, 2, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text("G", 11, 12.5, { align: "center" });

      // Brand name
      doc.setFontSize(11);
      doc.text("GETTIK.KG", 20, 11);
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(220, 200, 255);
      doc.text(c.receipt, 20, 16);

      // ── Green success banner ───────────────────────────────────────────
      doc.setFillColor(240, 253, 244);
      doc.rect(0, 22, W, 11, "F");
      doc.setTextColor(21, 128, 61);
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.text("✓  " + c.success, 5, 29);

      // ── Detail rows ────────────────────────────────────────────────────
      const detailRows = [
        [c.receiptNo,   props.ticketCode],
        ...(finikTxId                       ? [[c.txId,      finikTxId]] : []),
        ...(isPaid                          ? [[c.paidAt,    fmt(paidAt)]] : []),
        [c.route,       props.route],
        [c.departure,   `${props.date}  ${props.departureTime}`],
        [c.seats,       props.seats.length > 0 ? props.seats.join(", ") : "—"],
        [c.passenger,   props.passengerName],
        [c.passengerPh, props.passengerPhone || "—"],
        [c.driverPh,    props.driverPhone],
        ...((props.carModel || props.carNumber)
          ? [[c.vehicle, `${props.carModel ?? ""} ${props.carNumber ?? ""}`.trim()]]
          : []),
        [c.amount,  `${props.totalPrice} ${c.som}`],
        [c.method,  c.methodVal],
      ] as [string, string][];

      let y = 37;
      doc.setFontSize(7);
      for (const [label, value] of detailRows) {
        // separator line
        doc.setDrawColor(243, 244, 246);
        doc.line(5, y - 2, W - 5, y - 2);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(107, 114, 128);
        doc.text(label, 5, y + 3);

        doc.setFont("helvetica", "bold");
        doc.setTextColor(17, 24, 39);
        // right-align value, wrap long strings
        const lines = doc.splitTextToSize(value, 55) as string[];
        doc.text(lines, W - 5, y + 3, { align: "right" });

        y += lines.length > 1 ? 8 * lines.length : 8;
      }

      // ── Dashed separator ───────────────────────────────────────────────
      y += 2;
      doc.setLineDashPattern([1, 1], 0);
      doc.setDrawColor(209, 213, 219);
      doc.line(5, y, W - 5, y);
      doc.setLineDashPattern([], 0);
      y += 5;

      // ── QR code label ──────────────────────────────────────────────────
      doc.setFontSize(6);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(124, 58, 237);
      doc.text(c.qrTitle.toUpperCase(), W / 2, y + 3, { align: "center" });
      y += 7;

      // ── QR image ───────────────────────────────────────────────────────
      if (qrDataUrl) {
        const qrSize = 32;
        doc.addImage(qrDataUrl, "PNG", (W - qrSize) / 2, y, qrSize, qrSize);
        y += qrSize + 3;
      }

      // ── QR hint ────────────────────────────────────────────────────────
      doc.setFontSize(6);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(156, 163, 175);
      doc.text(c.qrHint, W / 2, y, { align: "center" });
      y += 6;

      // ── Footer ─────────────────────────────────────────────────────────
      doc.setFillColor(249, 250, 251);
      doc.rect(0, y, W, 8, "F");
      doc.setFontSize(6);
      doc.setTextColor(156, 163, 175);
      doc.text(`${c.footer}  ·  ${props.ticketCode}`, W / 2, y + 5, { align: "center" });

      // ── Resize page to actual content height ───────────────────────────
      const finalH = y + 10;
      const resized = new jsPDF({ unit: "mm", format: [W, finalH] });

      // replay onto correctly-sized page
      resized.setFillColor(91, 33, 182);
      resized.rect(0, 0, W, 22, "F");
      resized.setFillColor(255, 255, 255);
      resized.roundedRect(5, 4, 12, 12, 2, 2, "F");
      resized.setTextColor(91, 33, 182);
      resized.setFontSize(9);
      resized.setFont("helvetica", "bold");
      resized.text("G", 11, 12.5, { align: "center" });
      resized.setTextColor(255, 255, 255);
      resized.setFontSize(11);
      resized.text("GETTIK.KG", 20, 11);
      resized.setFontSize(7);
      resized.setFont("helvetica", "normal");
      resized.setTextColor(220, 200, 255);
      resized.text(c.receipt, 20, 16);

      resized.setFillColor(240, 253, 244);
      resized.rect(0, 22, W, 11, "F");
      resized.setTextColor(21, 128, 61);
      resized.setFontSize(8);
      resized.setFont("helvetica", "bold");
      resized.text("✓  " + c.success, 5, 29);

      let ry = 37;
      resized.setFontSize(7);
      for (const [label, value] of detailRows) {
        resized.setDrawColor(243, 244, 246);
        resized.line(5, ry - 2, W - 5, ry - 2);
        resized.setFont("helvetica", "normal");
        resized.setTextColor(107, 114, 128);
        resized.text(label, 5, ry + 3);
        resized.setFont("helvetica", "bold");
        resized.setTextColor(17, 24, 39);
        const ls = resized.splitTextToSize(value, 55) as string[];
        resized.text(ls, W - 5, ry + 3, { align: "right" });
        ry += ls.length > 1 ? 8 * ls.length : 8;
      }

      ry += 2;
      resized.setLineDashPattern([1, 1], 0);
      resized.setDrawColor(209, 213, 219);
      resized.line(5, ry, W - 5, ry);
      resized.setLineDashPattern([], 0);
      ry += 5;

      resized.setFontSize(6);
      resized.setFont("helvetica", "bold");
      resized.setTextColor(124, 58, 237);
      resized.text(c.qrTitle.toUpperCase(), W / 2, ry + 3, { align: "center" });
      ry += 7;

      if (qrDataUrl) {
        const qrSize = 32;
        resized.addImage(qrDataUrl, "PNG", (W - qrSize) / 2, ry, qrSize, qrSize);
        ry += qrSize + 3;
      }

      resized.setFontSize(6);
      resized.setFont("helvetica", "normal");
      resized.setTextColor(156, 163, 175);
      resized.text(c.qrHint, W / 2, ry, { align: "center" });
      ry += 6;

      resized.setFillColor(249, 250, 251);
      resized.rect(0, ry, W, 8, "F");
      resized.setFontSize(6);
      resized.setTextColor(156, 163, 175);
      resized.text(`${c.footer}  ·  ${props.ticketCode}`, W / 2, ry + 5, { align: "center" });

      resized.save(`GETTIK-receipt-${props.ticketCode}.pdf`);
    } catch (err) {
      console.error("[receipt] PDF generation failed:", err);
      window.print();
    } finally {
      setDownloading(false);
    }
  }

  // ── Detail rows ──────────────────────────────────────────────────────────
  const rows = [
    { label: c.receiptNo,  value: props.ticketCode },
    ...(finikTxId ? [{ label: c.txId,    value: finikTxId }] : []),
    ...(isPaid    ? [{ label: c.paidAt,  value: fmt(paidAt) }] : []),
    { label: c.route,      value: props.route },
    { label: c.departure,  value: `${props.date} · ${props.departureTime}` },
    { label: c.seats,      value: props.seats.length > 0 ? props.seats.join(", ") : "—" },
    { label: c.passenger,  value: props.passengerName },
    { label: c.passengerPh,value: props.passengerPhone || "—" },
    { label: c.driverPh,   value: props.driverPhone },
    ...((props.carModel || props.carNumber)
      ? [{ label: c.vehicle, value: `${props.carModel ?? ""} ${props.carNumber ?? ""}`.trim() }]
      : []),
    { label: c.amount,  value: `${props.totalPrice} ${c.som}` },
    { label: c.method,  value: c.methodVal },
  ];

  // ── Pending view ─────────────────────────────────────────────────────────
  if (!isPaid) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-xl">
          <div className="bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-6 py-5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-base font-extrabold">G</div>
              <span className="text-lg font-bold tracking-tight">GETTIK.KG</span>
            </div>
            <p className="mt-1 text-sm text-white/70">{c.receipt}</p>
          </div>
          <div className="flex flex-col items-center gap-4 px-6 py-12">
            <Spinner />
            <p className="text-lg font-bold text-[#111827]">{c.pending}</p>
            <p className="text-sm text-[#6B7280]">{c.pendingHint}</p>
          </div>
        </div>
        <div className="mt-3">
          <Link href={`/${props.locale}/my-tickets`}
            className="flex items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm font-semibold text-[var(--muted)] transition hover:text-[#7C3AED]">
            {c.myTickets}
          </Link>
        </div>
      </div>
    );
  }

  // ── Paid receipt ─────────────────────────────────────────────────────────
  return (
    <div className="mx-auto max-w-lg">

      {/* ══ RECEIPT CARD ══ */}
      <div
        className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-xl"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-base font-extrabold">
              G
            </div>
            <span className="text-lg font-bold tracking-tight">GETTIK.KG</span>
          </div>
          <p className="mt-1 text-sm text-white/70">{c.receipt}</p>
        </div>

        {/* Success banner */}
        <div className="flex items-center gap-3 border-b border-[#DCFCE7] bg-[#F0FDF4] px-6 py-4">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <p className="font-bold text-[#15803D]">{c.success}</p>
        </div>

        {/* Detail rows */}
        <div className="divide-y divide-[#F3F4F6] px-6">
          {rows.map((row) => (
            <div key={row.label} className="flex items-start justify-between gap-4 py-3">
              <span className="shrink-0 text-sm text-[#6B7280]">{row.label}</span>
              <span className="text-right text-sm font-semibold text-[#111827]">{row.value}</span>
            </div>
          ))}
        </div>

        {/* Dashed separator */}
        <div className="mx-6 my-1 border-t border-dashed border-[#D1D5DB]" />

        {/* QR */}
        <div className="flex flex-col items-center gap-2 px-6 py-5">
          <p className="text-xs font-bold uppercase tracking-widest text-[#7C3AED]">{c.qrTitle}</p>
          {qrSvg ? (
            <div
              className="rounded-xl border border-[#E5E7EB] p-3"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          ) : (
            <div className="flex h-[180px] w-[180px] items-center justify-center rounded-xl border border-[#E5E7EB]">
              <Spinner size={28} />
            </div>
          )}
          <p className="text-xs text-[#9CA3AF]">{c.qrHint}</p>
        </div>

        {/* Card footer */}
        <div className="bg-[#F9FAFB] px-6 py-3 text-center">
          <p className="text-[10px] text-[#9CA3AF]">{c.footer} · {props.ticketCode}</p>
        </div>
      </div>
      {/* ══ END RECEIPT CARD ══ */}

      {/* ── Action buttons — NOT captured in PDF ── */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {/* Copy */}
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm font-bold text-[var(--foreground)] transition hover:border-[#7C3AED] hover:text-[#7C3AED]"
        >
          {copied ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {c.copied}
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              {c.copyCode}
            </>
          )}
        </button>

        {/* Download PDF */}
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-90 disabled:opacity-60"
        >
          {downloading ? (
            <>
              <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.4" />
                <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              {c.downloadingPdf}
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {c.download}
            </>
          )}
        </button>
      </div>

      {/* My tickets link */}
      <div className="mt-3">
        <Link
          href={`/${props.locale}/my-tickets`}
          className="flex items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm font-semibold text-[var(--muted)] transition hover:text-[#7C3AED]"
        >
          {c.myTickets}
        </Link>
      </div>
    </div>
  );
}
