"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/app/[lang]/dictionaries-shared";
import { payForTrip } from "@/lib/actions/trips";
import { useTrips } from "./LocaleProvider";
import { SeatMap, type SeatMapMode } from "./SeatMap";

export type PublicTrip = {
  id: string;
  fromCity: string;
  toCity: string;
  date: string;
  departureTime: string;
  availableSeats: number;
  price: number;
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

const uiCopy = {
    kg: {
      from: "Кайдан", to: "Кайда", date: "Күнү", seats: "Орундар", type: "Түрү",
      passenger: "Жүргүнчү", parcel: "Посылка", search: "Издөө", live: "Актуалдуу сапарлар",
      allCities: "Бардык шаарлар", noTrips: "Тандалган күнгө каттам табылган жок.",
      alternatives: "Жакын күндөрдөгү каттамдар", urgent: "Шашылыш · жакынкы сапар",
      pickup: "Алып кетүү", vehicle: "Унаа", verified: "Текшерилген айдоочу",
      book: "Орун алуу / Посылка", booking: "Брондоо", selectedSeats: "Тандалган орундар",
      notSelected: "Тандала элек", login: "Кирүү / Катталуу", submitBooking: "Брондоо өтүнүчүн жөнөтүү", close: "Жабуу",
      tripCount: "каттам", seatsAvailable: "бош орун", parcelPrice: "Посылка",
      baggage: "Багаж бар", ac: "Кондиционер бар", day: "күн", hero: "Кыргызстан боюнча ишенимдүү сапарлар",
      subtitle: "Жүргүнчү, такси, микроавтобус жана посылка жеткирүү кызматтарын бир жерден табыңыз.",
    },
    ru: {
      from: "Откуда", to: "Куда", date: "Дата", seats: "Места", type: "Тип",
      passenger: "Пассажир", parcel: "Посылка", search: "Поиск", live: "Актуальные поездки",
      allCities: "Все города", noTrips: "На выбранную дату поездок не найдено.",
      alternatives: "Ближайшие доступные даты", urgent: "Срочно · ближайшая поездка",
      pickup: "Точка посадки", vehicle: "Авто", verified: "Проверенный водитель",
      book: "Выбрать место / Посылка", booking: "Бронирование", selectedSeats: "Выбранные места",
      notSelected: "Не выбрано", login: "Войти / Зарегистрироваться", submitBooking: "Отправить запрос на бронирование", close: "Закрыть",
      tripCount: "поездок", seatsAvailable: "свободно", parcelPrice: "Посылка",
      baggage: "Багаж", ac: "Кондиционер", day: "дн.", hero: "Удобные поездки по Кыргызстану",
      subtitle: "Находите поездки на такси, микроавтобусах и автобусах, а также отправляйте посылки.",
    },
    en: {
      from: "From", to: "To", date: "Date", seats: "Seats", type: "Type",
      passenger: "Passenger", parcel: "Parcel", search: "Search", live: "Available trips",
      allCities: "All cities", noTrips: "No trips found for the selected date.",
      alternatives: "Nearby available dates", urgent: "Urgent · departing soon",
      pickup: "Pickup point", vehicle: "Vehicle", verified: "Verified driver",
      book: "Select seat / Parcel", booking: "Booking", selectedSeats: "Selected seats",
      notSelected: "Not selected", login: "Sign in / Sign up", submitBooking: "Send booking request", close: "Close",
      tripCount: "trips", seatsAvailable: "seats free", parcelPrice: "Parcel",
      baggage: "Luggage", ac: "Air conditioning", day: "days", hero: "Easy rides across Kyrgyzstan",
      subtitle: "Find taxis, minivans and buses, or send a parcel across the country.",
    },
};

function dateOffset(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function createDemoTrips(): PublicTrip[] {
  return [
    { id: "demo-1", fromCity: "Бишкек", toCity: "Нарын", date: dateOffset(0), departureTime: "08:30", availableSeats: 3, price: 900, parcelPrice: 500, pickupPoint: "Батыш автобекети", vehicleType: "Минивэн", seatMap: "MINIVAN", urgent: true, occupiedSeats: [1, 4, 5], driver: { id: "demo", fullName: "Азамат С.", phone: "+996 700 111 222", carModel: "Toyota Noah", carNumber: "01 KG 234", paymentDetails: "MBank 0700 111 222", verified: true, rating: 4.9 } },
    { id: "demo-2", fromCity: "Ош", toCity: "Бишкек", date: dateOffset(1), departureTime: "06:00", availableSeats: 12, price: 1200, parcelPrice: 700, pickupPoint: "Ош базары", vehicleType: "Sprinter", seatMap: "SPRINTER", urgent: false, occupiedSeats: [2, 5, 8], driver: { id: "demo", fullName: "Эрмек Т.", phone: "+996 555 222 333", carModel: "Mercedes Sprinter", carNumber: "02 KG 555", paymentDetails: "O!Money 0555 222 333", verified: true, rating: 5 } },
    { id: "demo-3", fromCity: "Каракол", toCity: "Бишкек", date: dateOffset(2), departureTime: "07:15", availableSeats: 28, price: 1100, parcelPrice: 650, pickupPoint: "Каракол автобекети", vehicleType: "Автобус", seatMap: "BUS", urgent: false, occupiedSeats: [1, 4], driver: { id: "demo", fullName: "Гүлмира А.", phone: "+996 777 444 555", carModel: "Higer", carNumber: "07 KG 777", paymentDetails: "MBank 0777 444 555", verified: true, rating: 4.8 } },
    { id: "demo-4", fromCity: "Бишкек", toCity: "Чолпон-Ата", date: dateOffset(1), departureTime: "09:00", availableSeats: 2, price: 700, parcelPrice: 400, pickupPoint: "Батыш автобекети", vehicleType: "Седан", seatMap: "SEDAN", urgent: true, occupiedSeats: [2, 3], driver: { id: "demo", fullName: "Нурлан К.", phone: "+996 505 666 777", carModel: "Honda Fit", carNumber: "01 KG 909", paymentDetails: "MBank 0505 666 777", verified: false, rating: 4.7 } },
  ];
}

function vehicleName(vehicleType: string, locale: Locale) {
  const normalized = vehicleType.toLocaleLowerCase();
  if (normalized.includes("sprinter")) return "Sprinter";
  if (normalized.includes("автобус") || normalized.includes("bus")) {
    return locale === "kg" ? "Автобус" : locale === "ru" ? "Автобус" : "Bus";
  }
  if (normalized.includes("микроавтобус") || normalized.includes("минивэн") || normalized.includes("minivan")) {
    return locale === "kg" ? "Минивэн" : locale === "ru" ? "Минивэн" : "Minivan";
  }
  return locale === "kg" ? "Седан" : locale === "ru" ? "Седан" : "Sedan";
}

function vehicleSummary(mode: SeatMapMode, locale: Locale) {
  const capacity = mode === "SEDAN" ? 4 : mode === "MINIVAN" ? 6 : mode === "SPRINTER" ? 15 : 30;
  if (locale === "kg") return `${capacity} орундуу салон · багаж жана кондиционер боюнча айдоочудан тактаңыз`;
  if (locale === "ru") return `${capacity} мест · наличие багажа и кондиционера уточняйте у водителя`;
  return `${capacity} seats · confirm luggage and air conditioning with the driver`;
}

export function TripSearchClient({
  locale,
  isAuthenticated,
  trips,
  initialFrom = "",
  initialTo = "",
  initialDate = "",
  initialType = "PASSENGER",
  initialSeats = 1,
  listingOnly = false,
}: {
  locale: Locale;
  isAuthenticated: boolean;
  trips: PublicTrip[];
  initialFrom?: string;
  initialTo?: string;
  initialDate?: string;
  initialType?: "PASSENGER" | "PARCEL";
  initialSeats?: number;
  listingOnly?: boolean;
}) {
  const router = useRouter();
  const { trips: storedTrips, tickets, saveTickets, hasLocalSession } = useTrips();
  const t = uiCopy[locale];
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [date, setDate] = useState(() => {
    if (initialDate) return initialDate;
    if (!listingOnly) return "";
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  });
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
  const cityNames: Record<string, string> = locale === "en"
    ? {
        "Бишкек": "Bishkek", "Нарын": "Naryn", "Ош": "Osh", "Жалал-Абад": "Jalal-Abad",
        "Каракол": "Karakol", "Талас": "Talas", "Баткен": "Batken",
        "Чолпон-Ата": "Cholpon-Ata", "Балыкчы": "Balykchy", "Кочкор": "Kochkor",
      }
    : locale === "ru"
      ? {
          "Бишкек": "Бишкек", "Нарын": "Нарын", "Ош": "Ош", "Жалал-Абад": "Джалал-Абад",
          "Каракол": "Каракол", "Талас": "Талас", "Баткен": "Баткен",
          "Чолпон-Ата": "Чолпон-Ата", "Балыкчы": "Балыкчы", "Кочкор": "Кочкор",
        }
      : Object.fromEntries(cities.map((city) => [city, city]));

  useEffect(() => {
    if (initialFrom || initialTo || initialDate || initialType !== "PASSENGER" || initialSeats !== 1) return;
    const saved = localStorage.getItem("gettik-search");
    if (!saved) return;
    const timeout = window.setTimeout(() => {
      try {
        const parsed = JSON.parse(saved) as {
          from?: string;
          to?: string;
          date?: string;
          seatsNeeded?: number;
          type?: "PASSENGER" | "PARCEL";
        };
        setFrom(parsed.from ?? "");
        setTo(parsed.to ?? "");
        setDate(parsed.date ?? "");
        setSeatsNeeded(parsed.seatsNeeded ?? 1);
        setType(parsed.type ?? "PASSENGER");
      } catch {
        localStorage.removeItem("gettik-search");
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [initialFrom, initialTo, initialDate, initialSeats, initialType]);


  const routeTrips = allTrips.filter((trip) =>
    (!from || trip.fromCity.toLowerCase().includes(from.toLowerCase())) &&
    (!to || trip.toCity.toLowerCase().includes(to.toLowerCase())) &&
    trip.availableSeats >= seatsNeeded,
  );
  const displayed = routeTrips.filter((trip) => !date || trip.date === date);
  const alternatives = displayed.length === 0 && date
    ? routeTrips
        .filter((trip) => trip.date !== date)
        .sort((a, b) => Math.abs(new Date(a.date).getTime() - new Date(date).getTime()) - Math.abs(new Date(b.date).getTime() - new Date(date).getTime()))
        .slice(0, 3)
    : [];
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
    if (date) params.set("date", date);
    params.set("seats", String(seatsNeeded));
    params.set("type", type);
    localStorage.setItem("gettik-search", JSON.stringify({ from, to, date, seatsNeeded, type }));
    router.push(`/${locale}/trips${params.size ? `?${params}` : ""}`);
  }

  function openBooking(trip: PublicTrip) {
    setSelected(trip);
    setSelectedSeats([]);
  }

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
    }]);
    setSelected(null);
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

          <form onSubmit={submitSearch} className="mt-9 grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-xl md:grid-cols-2 lg:grid-cols-[1fr_1fr_170px_150px_170px_auto]">
            {[
              { label: t.from, value: from, set: setFrom },
              { label: t.to, value: to, set: setTo },
            ].map((field) => (
              <label key={field.label} className="rounded-xl bg-[var(--soft)] px-4 py-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{field.label}</span>
                <select value={field.value} onChange={(event) => field.set(event.target.value)} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none">
                    <option value="">{t.allCities}</option>
                    {cities.map((city) => <option key={city} value={city}>{cityNames[city]}</option>)}
                </select>
              </label>
            ))}
            <label className="rounded-xl bg-[var(--soft)] px-4 py-2">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{t.date}</span>
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none" />
            </label>
            <label className="rounded-xl bg-[var(--soft)] px-4 py-2">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{t.seats}</span>
              <input type="number" min={1} max={35} value={seatsNeeded} onChange={(event) => setSeatsNeeded(Math.max(1, Number(event.target.value) || 1))} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none" />
            </label>
            <label className="rounded-xl bg-[var(--soft)] px-4 py-2">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{t.type}</span>
              <select value={type} onChange={(event) => setType(event.target.value as "PASSENGER" | "PARCEL")} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none">
                <option value="PASSENGER">{t.passenger}</option>
                <option value="PARCEL">{t.parcel}</option>
              </select>
            </label>
            <button className="rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-7 py-4 font-bold text-white shadow-lg shadow-violet-500/20">{t.search}</button>
          </form>
        </div>
      </section>
      )}

      <section className={`mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 ${listingOnly ? "pt-10" : ""}`}>
        {listingOnly && (
          <form onSubmit={submitSearch} className="mb-8 grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-lg md:grid-cols-2 lg:grid-cols-[1fr_1fr_170px_150px_170px_auto]">
            {[
              { label: t.from, value: from, set: setFrom },
              { label: t.to, value: to, set: setTo },
            ].map((field) => (
              <label key={field.label} className="rounded-xl bg-[var(--soft)] px-4 py-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{field.label}</span>
                <select value={field.value} onChange={(event) => field.set(event.target.value)} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none">
                  <option value="">{t.allCities}</option>
                  {cities.map((city) => <option key={city} value={city}>{cityNames[city]}</option>)}
                </select>
              </label>
            ))}
            <label className="rounded-xl bg-[var(--soft)] px-4 py-2"><span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{t.date}</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none" /></label>
            <label className="rounded-xl bg-[var(--soft)] px-4 py-2"><span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{t.seats}</span><input type="number" min={1} max={35} value={seatsNeeded} onChange={(event) => setSeatsNeeded(Math.max(1, Number(event.target.value) || 1))} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none" /></label>
            <label className="rounded-xl bg-[var(--soft)] px-4 py-2"><span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{t.type}</span><select value={type} onChange={(event) => setType(event.target.value as "PASSENGER" | "PARCEL")} className="mt-1 w-full bg-transparent font-semibold text-[var(--foreground)] outline-none"><option value="PASSENGER">{t.passenger}</option><option value="PARCEL">{t.parcel}</option></select></label>
            <button className="rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-7 py-4 font-bold text-white">{t.search}</button>
          </form>
        )}
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{locale === "kg" ? "Жандуу сунуштар" : locale === "ru" ? "Новые предложения" : "Latest offers"}</p>
            <h2 className="mt-1 text-2xl font-bold">{t.live}</h2>
          </div>
          <span className="text-sm text-[var(--muted)]">{displayed.length} {t.tripCount}</span>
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
                      <p className="mt-2 text-sm font-semibold text-[#6D28D9]">{priceFor(trip)} сом · {trip.availableSeats} {t.seatsAvailable}</p>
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
                    <p className="shrink-0 text-right text-xl font-bold text-[#6D28D9]">{priceFor(trip)} сом</p>
                  </div>
                  <div className="mt-4 rounded-xl bg-[var(--soft)] p-3 text-sm">
                    <p><span className="text-[var(--muted)]">{t.pickup}:</span> <b>{trip.pickupPoint}</b></p>
                    <p className="mt-1"><span className="text-[var(--muted)]">{t.vehicle}:</span> <b>{vehicleName(trip.vehicleType, locale)} · {trip.driver.carModel || trip.vehicleType}</b></p>
                    <p className="mt-2 text-xs text-[var(--muted)]">{vehicleSummary(trip.seatMap, locale)}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="font-bold">{trip.driver.fullName}</p>
                      <p className="text-xs text-[var(--muted)]">★ {trip.driver.rating} {trip.driver.verified && `· ${t.verified}`}</p>
                    </div>
                    <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">{trip.availableSeats} {t.seatsAvailable}</span>
                  </div>
                  <p className="mt-3 text-sm text-[var(--muted)]">{t.parcelPrice}: <b className="text-[var(--foreground)]">{trip.parcelPrice} сом</b></p>
                  <button type="button" onClick={() => openBooking(trip)} className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] py-3 font-bold text-white">
                    {t.book}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#120F1D]/70 p-4" role="dialog" aria-modal="true">
          <div className="my-4 w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-[#7C3AED]">{t.booking}</p>
                <h3 className="mt-1 text-xl font-bold">{cityNames[selected.fromCity] || selected.fromCity} → {cityNames[selected.toCity] || selected.toCity}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label={t.close} title={t.close} className="h-9 w-9 rounded-full bg-[var(--soft)] text-xl">×</button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setType("PASSENGER")} className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${type === "PASSENGER" ? "border-[#7C3AED] bg-[#EDE9FE] text-[#6D28D9]" : "border-[var(--border)]"}`}>{t.passenger}</button>
              <button type="button" onClick={() => setType("PARCEL")} className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${type === "PARCEL" ? "border-[#7C3AED] bg-[#EDE9FE] text-[#6D28D9]" : "border-[var(--border)]"}`}>{t.parcel}</button>
            </div>
            <div className="mt-4">
              <SeatMap mode={selected.seatMap} occupied={selected.occupiedSeats} selected={selectedSeats} onToggle={toggleSeat} locale={locale} />
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-[var(--soft)] p-4">
              <div>
                <p className="text-xs text-[var(--muted)]">{t.selectedSeats}</p>
                <p className="font-bold">{selectedSeats.join(", ") || t.notSelected}</p>
              </div>
              <p className="text-xl font-bold text-[#6D28D9]">{unitPrice * selectedSeats.length} сом</p>
            </div>
            {isAuthenticated && !selected.id.startsWith("demo-") && !selected.id.startsWith("local-") ? (
              <form action={payForTrip} className="mt-4">
                <input type="hidden" name="tripId" value={selected.id} />
                <input type="hidden" name="lang" value={locale} />
                <input type="hidden" name="seatNumbers" value={JSON.stringify(selectedSeats)} />
                <input type="hidden" name="bookingType" value={type} />
                <button disabled={selectedSeats.length !== seatsNeeded} className="w-full rounded-xl bg-[#7C3AED] py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
                  {t.submitBooking} · {selected.driver.paymentDetails || "—"}
                </button>
              </form>
            ) : (selected.id.startsWith("demo-") || selected.id.startsWith("local-")) && (isAuthenticated || hasLocalSession) ? (
              <form onSubmit={submitLocalBooking} className="mt-4">
                <button disabled={selectedSeats.length !== seatsNeeded} className="w-full rounded-xl bg-[#7C3AED] py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
                  {t.submitBooking}
                </button>
              </form>
            ) : (
              <a href={`/${locale}/auth`} className="mt-4 block w-full rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] py-3 text-center font-bold text-white">{t.login}</a>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
