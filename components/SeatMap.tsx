"use client";

import type { Locale } from "@/app/[lang]/dictionaries-shared";

export type SeatMapMode = "SEDAN" | "MINIVAN" | "SPRINTER" | "BUS";

export function seatNumbers(mode: SeatMapMode): number[] {
  if (mode === "SEDAN") return [1, 2, 3, 4];
  if (mode === "MINIVAN") return [1, 2, 3, 4, 5, 6];
  if (mode === "SPRINTER") return Array.from({ length: 15 }, (_, i) => i + 1);
  return Array.from({ length: 30 }, (_, i) => i + 1);
}

export function SeatMap({
  mode,
  occupied,
  selected,
  onToggle,
  locale = "kg",
  interactive = true,
}: {
  mode: SeatMapMode;
  occupied: number[];
  selected: number[];
  onToggle: (seat: number) => void;
  locale?: Locale;
  interactive?: boolean;
}) {
  const seats = seatNumbers(mode);
  const columns = mode === "SEDAN" ? 2 : mode === "MINIVAN" ? 3 : mode === "SPRINTER" ? 3 : 4;
  const text = {
    kg: { scheme: "Салондун схемасы", free: "Бош", selected: "Тандалды", occupied: "Ээленген", driver: "Айдоочу", seats: "Орундар", seat: "Орун" },
    ru: { scheme: "Схема салона", free: "Свободно", selected: "Выбрано", occupied: "Занято", driver: "Водитель", seats: "Места", seat: "Место" },
    en: { scheme: "Seat layout", free: "Available", selected: "Selected", occupied: "Occupied", driver: "Driver", seats: "Seats", seat: "Seat" },
  }[locale];
  return (
    <div className="seatmap-3d rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-bold">{text.scheme}</p>
        <div className="flex gap-3 text-[10px] font-semibold text-[var(--muted)]">
          <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#22C55E]" />{text.free}</span>
          <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#7C3AED]" />{text.selected}</span>
          <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#A8A29E]" />{text.occupied}</span>
        </div>
      </div>
      {mode === "SEDAN" && (
        <div className="mx-auto max-w-[210px] space-y-3">
          <SeatRow seats={[1]} occupied={occupied} selected={selected} onToggle={onToggle} front locale={locale} interactive={interactive} />
          <SeatRow seats={[2, 3, 4]} occupied={occupied} selected={selected} onToggle={onToggle} locale={locale} interactive={interactive} />
        </div>
      )}
      {mode === "MINIVAN" && (
        <div className="mx-auto max-w-[250px] space-y-3">
          <SeatRow seats={[1, 2]} occupied={occupied} selected={selected} onToggle={onToggle} front locale={locale} interactive={interactive} />
          <SeatRow seats={[3, 4]} occupied={occupied} selected={selected} onToggle={onToggle} locale={locale} interactive={interactive} />
          <SeatRow seats={[5, 6]} occupied={occupied} selected={selected} onToggle={onToggle} locale={locale} interactive={interactive} />
        </div>
      )}
      {(mode === "SPRINTER" || mode === "BUS") && (
        <div
          className="mx-auto grid max-w-[360px] gap-2"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(36px, 44px))` }}
        >
          {seats.map((seat) => (
            <SeatButton key={seat} seat={seat} occupied={occupied} selected={selected} onToggle={onToggle} locale={locale} interactive={interactive} />
          ))}
        </div>
      )}
      <p className="mt-3 text-center text-xs text-[var(--muted)]">{text.driver} №0 · {text.seats} №1–{seats.length}</p>
    </div>
  );
}

function SeatRow({
  seats,
  occupied,
  selected,
  onToggle,
  front,
  locale,
  interactive,
}: {
  seats: number[];
  occupied: number[];
  selected: number[];
  onToggle: (seat: number) => void;
  front?: boolean;
  locale: Locale;
  interactive: boolean;
}) {
  return (
    <div className={`flex gap-2 ${front ? "justify-end pr-2" : "justify-center"}`}>
      {seats.map((seat) => (
        <SeatButton key={seat} seat={seat} occupied={occupied} selected={selected} onToggle={onToggle} locale={locale} interactive={interactive} />
      ))}
    </div>
  );
}

function SeatButton({
  seat,
  occupied,
  selected,
  onToggle,
  locale,
  interactive,
}: {
  seat: number;
  occupied: number[];
  selected: number[];
  onToggle: (seat: number) => void;
  locale: Locale;
  interactive: boolean;
}) {
  const isOccupied = occupied.includes(seat);
  const isSelected = selected.includes(seat);
  const occupiedLabel = locale === "kg" ? "Ээленген" : locale === "ru" ? "Занято" : "Occupied";
  const seatLabel = locale === "kg" ? "Орун" : locale === "ru" ? "Место" : "Seat";
  return (
    <button
      type="button"
      disabled={isOccupied || !interactive}
      onClick={() => onToggle(seat)}
      title={isOccupied ? occupiedLabel : `${seatLabel} ${seat}`}
      aria-label={isOccupied ? `${seatLabel} ${seat}: ${occupiedLabel}` : `${seatLabel} ${seat}`}
      className={`h-11 w-11 rounded-xl border text-xs font-bold transition ${
        isOccupied
          ? "cursor-not-allowed border-[#D6D3D1] bg-[#A8A29E] text-white"
          : isSelected
            ? "border-[#7C3AED] bg-[#7C3AED] text-white shadow-md shadow-violet-500/20"
            : `border-[#86EFAC] bg-[#DCFCE7] text-[#166534] ${interactive ? "hover:border-[#22C55E]" : "cursor-default"}`
      }`}
    >
      {seat}
    </button>
  );
}
