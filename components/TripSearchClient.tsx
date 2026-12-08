"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { plural, type Locale } from "@/app/[lang]/dictionaries-shared";
import { payForTrip } from "@/lib/actions/trips";
import { MotionGrid } from "./MotionGrid";
import { useTranslations, useTrips } from "./LocaleProvider";
import { SeatMap, type SeatMapMode } from "./SeatMap";

export type PublicTrip = {
  id: string;
  fromCity: string;
  toCity: string;
  date: string;
  departureTime: string;
  availableSeats: number;
  price: number;
  comment?: string | null;
  parcelPrice: number;
  pickupPoint: string;
  vehicleType: string;
  seatMap: SeatMapMode;
  urgent: boolean;
  occupiedSeats: number[];
  driver: {
    id: string;
    fullName: string;
    phone: string;
    carModel: string | null;
    carNumber: string | null;
    paymentDetails: string | null;
    verified: boolean;
    rating: number;
  };
};

function dateOffset(offset: number) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bishkek",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  const date = new Date(Date.UTC(year, month - 1, day + offset));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

const fallbackDepartures = [
  { time: "10:00", car: "Honda Fit", type: "SEDAN" as const, seats: 3, price: 900 },
  { time: "14:00", car: "Intercity bus", type: "BUS" as const, seats: 18, price: 750 },
  { time: "18:00", car: "Daewoo Nexia", type: "SEDAN" as const, seats: 3, price: 850 },
];

function createFallbackTrips(from: string, to: string, date: string, count: number, pickupPoint: string): PublicTrip[] {
  return fallbackDepartures.slice(0, count).map((departure, index) => ({
    id: `local-schedule-${encodeURIComponent(from)}-${encodeURIComponent(to)}-${date}-${index}`,
    fromCity: from,
    toCity: to,
    date,
    departureTime: departure.time,
    availableSeats: departure.seats,
    price: departure.price,
    parcelPrice: Math.ceil(departure.price * 0.7),
    pickupPoint,
    vehicleType: departure.type,
    seatMap: departure.type,
    urgent: false,
    occupiedSeats: [],
    driver: {
      id: `schedule-driver-${index}`,
      fullName: ["А. Садыков", "Н. Асанова", "Б. Омурбеков"][index],
      phone: "+996 700 000 000",
      carModel: departure.car,
      carNumber: null,
      paymentDetails: "MBank",
      verified: true,
      rating: 4.9,
    },
  }));
}

function createDemoTrips(): PublicTrip[] {
  return [
    { id: "demo-1", fromCity: "Бишкек", toCity: "Нарын", date: dateOffset(0), departureTime: "08:30", availableSeats: 3, price: 900, parcelPrice: 500, pickupPoint: "Батыш автобекети", vehicleType: "Минивэн", seatMap: "MINIVAN", urgent: true, occupiedSeats: [1, 4, 5], driver: { id: "demo", fullName: "Азамат С.", phone: "+996 700 111 222", carModel: "Toyota Noah", carNumber: "01 KG 234", paymentDetails: "MBank 0700 111 222", verified: true, rating: 4.9 } },
    { id: "demo-2", fromCity: "Ош", toCity: "Бишкек", date: dateOffset(1), departureTime: "06:00", availableSeats: 12, price: 1200, parcelPrice: 700, pickupPoint: "Ош базары", vehicleType: "Sprinter", seatMap: "SPRINTER", urgent: false, occupiedSeats: [2, 5, 8], driver: { id: "demo", fullName: "Эрмек Т.", phone: "+996 555 222 333", carModel: "Mercedes Sprinter", carNumber: "02 KG 555", paymentDetails: "O!Money 0555 222 333", verified: true, rating: 5 } },
    { id: "demo-3", fromCity: "Каракол", toCity: "Бишкек", date: dateOffset(2), departureTime: "07:15", availableSeats: 28, price: 1100, parcelPrice: 650, pickupPoint: "Каракол автобекети", vehicleType: "Автобус", seatMap: "BUS", urgent: false, occupiedSeats: [1, 4], driver: { id: "demo", fullName: "Гүлмира А.", phone: "+996 777 444 555", carModel: "Higer", carNumber: "07 KG 777", paymentDetails: "MBank 0777 444 555", verified: true, rating: 4.8 } },
    { id: "demo-4", fromCity: "Бишкек", toCity: "Чолпон-Ата", date: dateOffset(1), departureTime: "09:00", availableSeats: 2, price: 700, parcelPrice: 400, pickupPoint: "Батыш автобекети", vehicleType: "Седан", seatMap: "SEDAN", urgent: true, occupiedSeats: [2, 3], driver: { id: "demo", fullName: "Нурлан К.", phone: "+996 505 666 777", carModel: "Honda Fit", carNumber: "01 KG 909", paymentDetails: "MBank 0505 666 777", verified: false, rating: 4.7 } },
  ];
}

function vehicleName(
  vehicleType: string,
  names: { sedan: string; minivan: string; bus: string; sprinter: string },
) {
  const normalized = vehicleType.toLocaleLowerCase();
  if (normalized.includes("sprinter") || normalized.includes("спринтер")) return names.sprinter;
  if (normalized.includes("автобус") || normalized.includes("bus")) return names.bus;
  if (normalized.includes("микроавтобус") || normalized.includes("минивэн") || normalized.includes("minivan")) {
    return names.minivan;
  }
  return names.sedan;
}

function vehicleSummary(mode: SeatMapMode, template: string) {
  const capacity = mode === "SEDAN" ? 4 : mode === "MINIVAN" ? 6 : mode === "SPRINTER" ? 15 : 30;
  return template.replace("{capacity}", String(capacity));
}

function pickupPointName(
  value: string,
  labels: { busStation: string; westernBusStation: string; oshBazaar: string; karakolBusStation: string },
) {
  const normalized = value.toLocaleLowerCase();
  if (normalized.includes("батыш") || normalized.includes("western")) return labels.westernBusStation;
  if (normalized.includes("ош базары") || normalized.includes("osh bazaar")) return labels.oshBazaar;
  if ((normalized.includes("карак") && normalized.includes("автобек")) || normalized.includes("karakol")) {
    return labels.karakolBusStation;
  }
  if (normalized.includes("автовокзал") || normalized.includes("bus station")) return labels.busStation;
  return value;
}

export function TripSearchClient({
  locale,
  isAuthenticated,
  trips,
  initialFrom = "",
  initialTo = "",
  initialType = "PASSENGER",
  initialSeats = 1,
  listingOnly = false,
}: {
  locale: Locale;
  isAuthenticated: boolean;
  trips: PublicTrip[];
  initialFrom?: string;
  initialTo?: string;
  initialType?: "PASSENGER" | "PARCEL";
  initialSeats?: number;
  listingOnly?: boolean;
}) {
  const router = useRouter();
  const dict = useTranslations();
  const { trips: storedTrips, tickets, saveTickets, hasLocalSession } = useTrips();
  const t = dict.tripListing;
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [seatsNeeded, setSeatsNeeded] = useState(initialSeats);
  const [type, setType] = useState<"PASSENGER" | "PARCEL">(initialType);
  const [selected, setSelected] = useState<PublicTrip | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const localTrips: PublicTrip[] = storedTrips.map((trip) => {
    const occupiedSeats = tickets
      .filter((ticket) => ticket.tripId === trip.id)
      .flatMap((ticket) => ticket.seats || []);
    const pendingSeats = tickets
      .filter((ticket) => ticket.tripId === trip.id && ticket.status === "WAITING_CONFIRMATION")
      .reduce((count, ticket) => count + (ticket.seats?.length || 0), 0);
    return {
      id: trip.id,
      fromCity: trip.fromCity,
      toCity: trip.toCity,
      date: trip.date,
      departureTime: trip.departureTime,
      availableSeats: Math.max(0, Number(trip.availableSeats ?? trip.totalSeats ?? 4) - pendingSeats),
      price: trip.price,
      comment: trip.comment ?? null,
      parcelPrice: Number(trip.parcelPrice ?? Math.ceil(trip.price * 0.7)),
      pickupPoint: trip.pickupPoint || "Батыш автобекети",
      vehicleType: trip.vehicleType || "Седан",
      seatMap: trip.seatMap === "MINIVAN" || trip.seatMap === "SPRINTER" || trip.seatMap === "BUS"
        ? trip.seatMap
        : "SEDAN",
      urgent: Boolean(trip.urgent),
      occupiedSeats,
      driver: {
        id: "local",
        fullName: "Айдоочу",
        phone: "+996",
        carModel: trip.vehicleType || "Унаа",
        carNumber: "—",
        paymentDetails: "МБанк / О!Деньги",
        verified: false,
        rating: 5,
      },
    };
  });
  const cities = ["Бишкек", "Нарын", "Ош", "Жалал-Абад", "Каракол", "Талас", "Баткен", "Чолпон-Ата", "Балыкчы", "Кочкор"];
  const allTrips = [
    ...trips,
    ...localTrips,
    ...(trips.length === 0 && localTrips.length === 0 ? createDemoTrips() : []),
  ];
  const cityNames: Record<string, string> = t.cities;

  useEffect(() => {
    if (initialFrom || initialTo || initialType !== "PASSENGER" || initialSeats !== 1) return;
    const saved = localStorage.getItem("gettik-search");
    if (!saved) return;
    const timeout = window.setTimeout(() => {
      try {
        const parsed = JSON.parse(saved) as {
          from?: string;
          to?: string;
          seatsNeeded?: number;
          type?: "PASSENGER" | "PARCEL";
        };
        setFrom(parsed.from ?? "");
        setTo(parsed.to ?? "");
        setSeatsNeeded(parsed.seatsNeeded ?? 1);
        setType(parsed.type ?? "PASSENGER");
      } catch {
        localStorage.removeItem("gettik-search");
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [initialFrom, initialTo, initialSeats, initialType]);


  const routeTrips = allTrips.filter((trip) =>
    (!from || trip.fromCity.toLowerCase().includes(from.toLowerCase())) &&
    (!to || trip.toCity.toLowerCase().includes(to.toLowerCase())) &&
    trip.availableSeats >= seatsNeeded,
  );
  const fallbackFrom = from || cities[0];
  const fallbackTo = to || cities[2];
  const dayGroups = ([0, 1, 2] as const).map((offset) => {
    const date = dateOffset(offset);
    const dayTrips = routeTrips.filter((trip) => trip.date === date);
    const missingCount = Math.max(0, 3 - dayTrips.length);
    return {
      date,
      label: t.days[offset],
      trips: [...dayTrips, ...createFallbackTrips(fallbackFrom, fallbackTo, date, missingCount, t.pickupPoints.busStation)],
    };
  });
  // Drivers can publish further ahead: list those trips in one block per date.
  const lastNamedDay = dateOffset(2);
  const laterDates = [...new Set(routeTrips.map((trip) => trip.date).filter((d) => d > lastNamedDay))].sort();
  for (const laterDate of laterDates) {
    dayGroups.push({
      date: laterDate,
      label: formatDate(laterDate),
      trips: routeTrips.filter((trip) => trip.date === laterDate),
    });
  }
  const displayedCount = dayGroups.reduce((count, group) => count + group.trips.length, 0);
  const [date, setDate] = useState("");
  const displayed = routeTrips.filter((trip) => !date || trip.date === date);
  const alternatives = [];
  const priceFor = (trip: PublicTrip) => type === "PARCEL" ? trip.parcelPrice : trip.price;

  function formatDate(value: string) {
    return new Intl.DateTimeFormat(locale === "kg" ? "ky-KG" : locale === "ru" ? "ru-KG" : "en-US", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(new Date(`${value}T12:00:00`));
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    params.set("seats", String(seatsNeeded));
    params.set("type", type);
    localStorage.setItem("gettik-search", JSON.stringify({ from, to, seatsNeeded, type }));
    router.push(`/${locale}/trips${params.size ? `?${params}` : ""}`);
  }

  function openBooking(trip: PublicTrip) {
    setSelected(trip);
    setSelectedSeats([]);
    document.body.style.overflow = "hidden";
  }

  function closeBooking() {
    setSelected(null);
    document.body.style.overflow = "";
  }

  // Restore scroll on unmount (e.g. navigation away while modal is open)
  useEffect(() => {
    return () => { document.body.style.overflow = ""; };
  }, []);

  function submitLocalBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || selectedSeats.length !== seatsNeeded) return;
    saveTickets([...tickets, {
      tripId: selected.id,
      ticketCode: `GTK-${Date.now().toString(36).slice(-8).toUpperCase()}`,
      totalPrice: unitPrice * selectedSeats.length,
      route: `${selected.fromCity}-${selected.toCity}`,
      seats: selectedSeats,
      type,
      status: "WAITING_CONFIRMATION",
      createdAt: new Date().toISOString(),
      demo: selected.id.startsWith("demo-") || selected.id.startsWith("local-") || !isAuthenticated,
    }]);
    closeBooking();
    router.push(`/${locale}/my-tickets`);
  }

  function toggleSeat(seat: number) {
    setSelectedSeats((current) =>
      current.includes(seat)
        ? current.filter((item) => item !== seat)
        : current.length < seatsNeeded
          ? [...current, seat]
          : current,
    );
  }

  const unitPrice = selected ? (type === "PARCEL" ? selected.parcelPrice : selected.price) : 0;

  return (
    <main className="min-h-[calc(100vh-70px)] bg-[var(--background)]">
      {!listingOnly && (
      <section className="px-4 pb-10 pt-12 sm:px-6 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-5 h-1 w-16 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#A78BFA]" />
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-6xl">
              <span className="text-[#6D28D9]">{t.hero}</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[var(--muted)]">
              {t.subtitle}
            </p>
          </div>

          <form onSubmit={submitSearch} className="mt-9 grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-xl md:grid-cols-2 lg:grid-cols-[1fr_1fr_150px_170px_auto]">
            {[
              { label: t.filter.from, value: from, set: setFrom },
              { label: t.filter.to, value: to, set: setTo },
            ].map((field) => (
              <label key={field.label} className="rounded-xl bg-[var(--soft)] px-4 py-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{field.label}</span>
                <select value={field.value} onChange={(event) => field.set(event.target.value)} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none">
                    <option value="">{t.filter.allCities}</option>
                    {cities.map((city) => <option key={city} value={city}>{cityNames[city]}</option>)}
                </select>
              </label>
            ))}
            <label className="rounded-xl bg-[var(--soft)] px-4 py-2">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{t.filter.seats}</span>
              <input type="number" min={1} max={35} value={seatsNeeded} onChange={(event) => setSeatsNeeded(Math.max(1, Number(event.target.value) || 1))} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none" />
            </label>
            <label className="rounded-xl bg-[var(--soft)] px-4 py-2">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{t.filter.type}</span>
              <select value={type} onChange={(event) => setType(event.target.value as "PASSENGER" | "PARCEL")} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none">
                <option value="PASSENGER">{t.filter.passenger}</option>
                <option value="PARCEL">{t.filter.parcel}</option>
              </select>
            </label>
            <button className="rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-7 py-4 font-bold text-white shadow-lg shadow-violet-500/20">{t.filter.search}</button>
          </form>
        </div>
      </section>
      )}

      <section className={`mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 ${listingOnly ? "pt-10" : ""}`}>
        {listingOnly && (
          <form onSubmit={submitSearch} className="mb-8 grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-lg md:grid-cols-2 lg:grid-cols-[1fr_1fr_150px_170px_auto]">
            {[
              { label: t.filter.from, value: from, set: setFrom },
              { label: t.filter.to, value: to, set: setTo },
            ].map((field) => (
              <label key={field.label} className="rounded-xl bg-[var(--soft)] px-4 py-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{field.label}</span>
                <select value={field.value} onChange={(event) => field.set(event.target.value)} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none">
                  <option value="">{t.filter.allCities}</option>
                  {cities.map((city) => <option key={city} value={city}>{cityNames[city]}</option>)}
                </select>
              </label>
            ))}
            <label className="rounded-xl bg-[var(--soft)] px-4 py-2"><span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{t.filter.seats}</span><input type="number" min={1} max={35} value={seatsNeeded} onChange={(event) => setSeatsNeeded(Math.max(1, Number(event.target.value) || 1))} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none" /></label>
            <label className="rounded-xl bg-[var(--soft)] px-4 py-2"><span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{t.filter.type}</span><select value={type} onChange={(event) => setType(event.target.value as "PASSENGER" | "PARCEL")} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none"><option value="PASSENGER">{t.filter.passenger}</option><option value="PARCEL">{t.filter.parcel}</option></select></label>
            <button className="rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-7 py-4 font-bold text-white">{t.filter.search}</button>
          </form>
        )}
        <div className="mb-8">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{t.sectionEyebrow}</p>
              <h2 className="mt-1 text-2xl font-bold">{t.sectionTitle}</h2>
            </div>
            <span className="text-sm text-[var(--muted)]">{displayedCount} {plural(displayedCount, dict.plural.trip as [string, string, string])}</span>
          </div>
          <div className="space-y-10">
            {dayGroups.map((group) => (
              <section key={group.date} aria-label={group.label}>
                <div className="mb-4 flex items-baseline justify-between">
                  <h3 className="text-xl font-bold text-[var(--foreground)]">{group.label}</h3>
                  <span className="text-sm text-[var(--muted)]">{formatDate(group.date)}</span>
                </div>
                <MotionGrid className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {group.trips.map((trip) => (
                    <article key={trip.id} className="trip-card-3d flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg transition duration-200">
                      {trip.urgent && <div className="bg-[#7C3AED] px-4 py-1.5 text-center text-xs font-bold text-white">{t.urgent}</div>}
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-lg font-bold">{cityNames[trip.fromCity] || trip.fromCity} → {cityNames[trip.toCity] || trip.toCity}</p>
                            <p className="mt-1 text-sm text-[var(--muted)]">{trip.departureTime}</p>
                          </div>
                          <p className="shrink-0 text-right text-xl font-bold text-[#6D28D9]">{priceFor(trip)} {dict.common.currency}</p>
                        </div>
                        <div className="mt-4 rounded-xl bg-[var(--soft)] p-3 text-sm">
                          <p><span className="text-[var(--muted)]">{t.pickup}:</span> <b>{pickupPointName(trip.pickupPoint, t.pickupPoints)}</b></p>
                          <p className="mt-1"><span className="text-[var(--muted)]">{t.vehicle}:</span> <b>{vehicleName(trip.vehicleType, t.vehicleNames)} · {trip.driver.carModel || trip.vehicleType}</b></p>
                          <p className="mt-2 text-xs text-[var(--muted)]">{vehicleSummary(trip.seatMap, t.vehicleSummary)}</p>
                          {trip.comment && <p className="mt-2 text-sm text-[var(--muted)]">{trip.comment}</p>}
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <div>
                            <p className="font-bold">{trip.driver.fullName}</p>
                            <p className="text-xs text-[var(--muted)]">★ {trip.driver.rating} {trip.driver.verified && `· ${t.verified}`}</p>
                          </div>
                          <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">{trip.availableSeats} {plural(trip.availableSeats, t.seatsAvailable as [string, string, string])}</span>
                        </div>
                        <p className="mt-3 text-sm text-[var(--muted)]">{t.filter.parcel}: <b className="text-[var(--foreground)]">{trip.parcelPrice} {dict.common.currency}</b></p>
                        <button type="button" onClick={() => openBooking(trip)} className="mt-auto w-full rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] py-3 font-bold text-white">
                          {t.book}
                        </button>
                      </div>
                    </article>
                  ))}
                </MotionGrid>
              </section>
            ))}
          </div>
        </div>
        {false && (<>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{t.sectionEyebrow}</p>
            <h2 className="mt-1 text-2xl font-bold">{t.sectionTitle}</h2>
          </div>
          <span className="text-sm text-[var(--muted)]">{displayed.length} {plural(displayed.length, dict.plural.trip as [string, string, string])}</span>
        </div>
        {displayed.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-[var(--muted)] shadow-lg">
            <p className="text-center">{t.noTrips}</p>
            {alternatives.length > 0 && (
              <div className="mt-6">
                <h3 className="mb-3 text-lg font-bold text-[var(--foreground)]">{t.alternatives}</h3>
                <div className="grid gap-3 md:grid-cols-3">
                  {alternatives.map((trip) => (
                    <button
                      key={trip.id}
                      type="button"
                      onClick={() => {
                        setDate(trip.date);
                        const params = new URLSearchParams({ date: trip.date, seats: String(seatsNeeded), type });
                        if (from) params.set("from", from);
                        if (to) params.set("to", to);
                        router.push(`/${locale}/trips?${params}`);
                      }}
                      className="rounded-xl border border-[var(--border)] bg-[var(--soft)] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#7C3AED]/50 hover:shadow-md"
                    >
                      <p className="font-bold text-[var(--foreground)]">{formatDate(trip.date)} · {trip.departureTime}</p>
                      <p className="mt-1 text-sm">{cityNames[trip.fromCity] || trip.fromCity} → {cityNames[trip.toCity] || trip.toCity}</p>
                      <p className="mt-2 text-sm font-semibold text-[#6D28D9]">{priceFor(trip)} {dict.common.currency} · {trip.availableSeats} {plural(trip.availableSeats, t.seatsAvailable as [string, string, string])}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {displayed.map((trip) => (
              <article key={trip.id} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg transition duration-200 hover:-translate-y-1 hover:shadow-xl">
                {trip.urgent && <div className="bg-[#7C3AED] px-4 py-1.5 text-center text-xs font-bold text-white">{t.urgent}</div>}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-bold">{cityNames[trip.fromCity] || trip.fromCity} → {cityNames[trip.toCity] || trip.toCity}</p>
                      <p className="mt-1 text-sm text-[var(--muted)]">{formatDate(trip.date)} · {trip.departureTime}</p>
                    </div>
                    <p className="shrink-0 text-right text-xl font-bold text-[#6D28D9]">{priceFor(trip)} {dict.common.currency}</p>
                  </div>
                  <div className="mt-4 rounded-xl bg-[var(--soft)] p-3 text-sm">
                    <p><span className="text-[var(--muted)]">{t.pickup}:</span> <b>{pickupPointName(trip.pickupPoint, t.pickupPoints)}</b></p>
                    <p className="mt-1"><span className="text-[var(--muted)]">{t.vehicle}:</span> <b>{vehicleName(trip.vehicleType, t.vehicleNames)} · {trip.driver.carModel || trip.vehicleType}</b></p>
                    <p className="mt-2 text-xs text-[var(--muted)]">{vehicleSummary(trip.seatMap, t.vehicleSummary)}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="font-bold">{trip.driver.fullName}</p>
                      <p className="text-xs text-[var(--muted)]">★ {trip.driver.rating} {trip.driver.verified && `· ${t.verified}`}</p>
                    </div>
                    <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">{trip.availableSeats} {plural(trip.availableSeats, t.seatsAvailable as [string, string, string])}</span>
                  </div>
                  <p className="mt-3 text-sm text-[var(--muted)]">{t.filter.parcel}: <b className="text-[var(--foreground)]">{trip.parcelPrice} {dict.common.currency}</b></p>
                  <button type="button" onClick={() => openBooking(trip)} className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] py-3 font-bold text-white">
                    {t.book}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        </>)}
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-[#120F1D]/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => { if (e.target === e.currentTarget) closeBooking(); }}
        >
          <div className="flex min-h-full items-center justify-center p-4">
          <div className="modal-3d-panel flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl" style={{ maxHeight: "min(90vh, 700px)" }}>
            {/* ── Fixed header ── */}
            <div className="shrink-0 p-5 pb-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-[#7C3AED]">{t.booking}</p>
                <h3 className="mt-1 text-xl font-bold">{cityNames[selected.fromCity] || selected.fromCity} → {cityNames[selected.toCity] || selected.toCity}</h3>
              </div>
              <button type="button" onClick={closeBooking} aria-label={t.close} title={t.close} className="h-9 w-9 shrink-0 rounded-full bg-[var(--soft)] text-xl">×</button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setType("PASSENGER")} className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${type === "PASSENGER" ? "border-[#7C3AED] bg-[#EDE9FE] text-[#6D28D9]" : "border-[var(--border)]"}`}>{t.filter.passenger}</button>
              <button type="button" onClick={() => setType("PARCEL")} className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${type === "PARCEL" ? "border-[#7C3AED] bg-[#EDE9FE] text-[#6D28D9]" : "border-[var(--border)]"}`}>{t.filter.parcel}</button>
            </div>
            </div>

            {/* ── Scrollable seat map ── */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-2">
              <SeatMap mode={selected.seatMap} occupied={selected.occupiedSeats} selected={selectedSeats} onToggle={toggleSeat} locale={locale} />
            </div>

            {/* ── Fixed footer: summary + submit ── */}
            <div className="shrink-0 px-5 pb-5 pt-3">
            <div className="flex items-center justify-between rounded-xl bg-[var(--soft)] p-4">
              <div>
                <p className="text-xs text-[var(--muted)]">{t.selectedSeats}</p>
                <p className="font-bold">{selectedSeats.join(", ") || t.notSelected}</p>
              </div>
              <p className="text-xl font-bold text-[#6D28D9]">{unitPrice * selectedSeats.length} {dict.common.currency}</p>
            </div>
            {isAuthenticated && !selected.id.startsWith("demo-") && !selected.id.startsWith("local-") ? (
              <form action={payForTrip} className="mt-4">
                <input type="hidden" name="tripId" value={selected.id} />
                <input type="hidden" name="lang" value={locale} />
                <input type="hidden" name="seatNumbers" value={JSON.stringify(selectedSeats)} />
                <input type="hidden" name="bookingType" value={type} />
                <button disabled={selectedSeats.length !== seatsNeeded} className="w-full rounded-xl bg-[#7C3AED] py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
                  {t.submitBooking}
                </button>
              </form>
            ) : (selected.id.startsWith("demo-") || selected.id.startsWith("local-")) && (isAuthenticated || hasLocalSession) ? (
              <form onSubmit={submitLocalBooking} className="mt-4">
                <button disabled={selectedSeats.length !== seatsNeeded} className="w-full rounded-xl bg-[#7C3AED] py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
                  {t.submitBooking}
                </button>
              </form>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-[#F59E0B]/40 bg-[#FEF3C7] px-4 py-3 text-sm font-semibold text-[#92400E]">
                  {locale === "kg"
                    ? "Поездканы брондоо үчүн кириңиз же катталыңыз"
                    : locale === "ru"
                      ? "Войдите или зарегистрируйтесь, чтобы забронировать поездку"
                      : "Sign in or register to book a trip"}
                </div>
                <a
                  href={`/${locale}/auth?mode=login&open=1&next=${encodeURIComponent(`/${locale}/trips`)}`}
                  className="block w-full rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] py-3 text-center font-bold text-white"
                >
                  {t.login}
                </a>
              </div>
            )}
            </div>
          </div>
          </div>
        </div>
      )}
    </main>
  );
}
