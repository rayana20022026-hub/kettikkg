"use client";

import { useCallback, useEffect, useState } from "react";

type PersonRecord = {
  id?: string;
  fullName?: string;
  phone?: string;
  role?: string;
  verified?: boolean;
  createdAt?: string;
};

type TripRecord = {
  id: string;
  fromCity: string;
  toCity: string;
  date: string;
  departureTime: string;
  price: number;
  availableSeats: number;
  totalSeats: number;
  vehicleType: string;
  driverName: string;
};

type BookingRecord = {
  id: string;
  route: string;
  date: string;
  passengerName: string;
  totalPrice: number;
  status: string;
  ticketCode: string;
};

type LocalTrip = Partial<TripRecord> & {
  fromCity?: string;
  toCity?: string;
  departureTime?: string;
  availableSeats?: number;
  totalSeats?: number;
  price?: number;
  vehicleType?: string;
  id?: string;
  date?: string;
};

type LocalTicket = { tripId?: string; ticketCode?: string; status?: string; totalPrice?: number };
type Locale = "ru" | "kg" | "en";

function readArray<T>(key: string): T[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value as T[] : [];
  } catch {
    return [];
  }
}

export function AdminRecords({
  people,
  trips,
  bookings,
  locale = "ru",
}: {
  people: PersonRecord[];
  trips: TripRecord[];
  bookings: BookingRecord[];
  locale?: Locale;
}) {
  const [localPeople, setLocalPeople] = useState<PersonRecord[]>([]);
  const [localTrips, setLocalTrips] = useState<LocalTrip[]>([]);
  const [localTickets, setLocalTickets] = useState<LocalTicket[]>([]);

  const loadLocalRecords = useCallback(() => {
    setLocalPeople(readArray<PersonRecord>("gettik-users"));
    setLocalTrips(readArray<LocalTrip>("gettik-trips"));
    setLocalTickets(readArray<LocalTicket>("gettik-tickets"));
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(loadLocalRecords, 0);
    window.addEventListener("storage", loadLocalRecords);
    window.addEventListener("gettik-session-change", loadLocalRecords);
    window.addEventListener("gettik-trips-change", loadLocalRecords);
    window.addEventListener("gettik-tickets-change", loadLocalRecords);
    return () => {
      window.clearTimeout(initialLoad);
      window.removeEventListener("storage", loadLocalRecords);
      window.removeEventListener("gettik-session-change", loadLocalRecords);
      window.removeEventListener("gettik-trips-change", loadLocalRecords);
      window.removeEventListener("gettik-tickets-change", loadLocalRecords);
    };
  }, [loadLocalRecords]);

  const databasePhones = new Set(people.map((person) => person.phone));
  const allPeople = [...people, ...localPeople.filter((person) => !databasePhones.has(person.phone))];
  const databaseTripIds = new Set(trips.map((trip) => trip.id));
  const allTrips = [...trips, ...localTrips.filter((trip) => !databaseTripIds.has(trip.id || ""))];
  const copy = {
    ru: { people: "История зарегистрированных людей", noPeople: "Пользователей пока нет.", unnamed: "Без имени", driver: "Водитель", passenger: "Пассажир", approved: "✓ Одобрен", waitingApproval: "Ожидает одобрения", active: "Аккаунт активен", trips: "Поездки", noTrips: "Поездок пока нет.", driverLabel: "Водитель", car: "Автомобиль", seats: "мест", tickets: "Билеты и бронирования", noTickets: "Билетов пока нет.", demoTicket: "Демо-билет", awaiting: "Ожидает подтверждения", currency: "сом" },
    kg: { people: "Катталган адамдардын тарыхы", noPeople: "Колдонуучулар азырынча жок.", unnamed: "Аты көрсөтүлгөн эмес", driver: "Айдоочу", passenger: "Жүргүнчү", approved: "✓ Бекитилди", waitingApproval: "Бекитүүнү күтүп жатат", active: "Аккаунт активдүү", trips: "Сапарлар", noTrips: "Азырынча сапарлар жок.", driverLabel: "Айдоочу", car: "Унаа", seats: "орун", tickets: "Билеттер жана брондор", noTickets: "Азырынча билеттер жок.", demoTicket: "Демо-билет", awaiting: "Ырастоону күтүүдө", currency: "сом" },
    en: { people: "Registered people history", noPeople: "No users yet.", unnamed: "Unnamed", driver: "Driver", passenger: "Passenger", approved: "✓ Approved", waitingApproval: "Awaiting approval", active: "Account active", trips: "Trips", noTrips: "No trips yet.", driverLabel: "Driver", car: "Vehicle", seats: "seats", tickets: "Tickets and bookings", noTickets: "No tickets yet.", demoTicket: "Demo ticket", awaiting: "Awaiting confirmation", currency: "KGS" },
  }[locale];

  return (
    <>
      <section id="people-history" className="admin-card scroll-mt-24 rounded-2xl border p-5 shadow-lg shadow-[#493A63]/10 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-700">GETTIK.KG</p>
            <h2 className="mt-1 text-xl font-bold">{copy.people}</h2>
          </div>
          <span className="rounded-full border border-[#E5E1E8] bg-[#F5F3F7] px-3 py-1 text-xs font-semibold text-[#5E5968]">{allPeople.length}</span>
        </div>
        {allPeople.length === 0 ? <p className="admin-subcard mt-4 rounded-xl border p-4 text-sm admin-muted">{copy.noPeople}</p> : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {allPeople.map((person, index) => (
              <article key={person.id || person.phone || index} className="admin-subcard rounded-xl border p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold">{person.fullName || copy.unnamed}</p>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${person.role === "DRIVER" ? "bg-violet-100 text-violet-800" : "admin-status"}`}>
                    {person.role === "DRIVER" ? copy.driver : copy.passenger}
                  </span>
                </div>
                <p className="admin-muted mt-2 text-sm">{person.phone || "—"}</p>
                {person.createdAt && <p className="admin-muted mt-1 text-xs">{new Date(person.createdAt).toLocaleDateString(locale === "en" ? "en" : locale === "kg" ? "ky-KG" : "ru-RU")}</p>}
                <p className="admin-muted mt-2 text-xs font-semibold">
                  {person.role === "DRIVER" ? person.verified ? copy.approved : copy.waitingApproval : copy.active}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="trips-and-tickets" className="scroll-mt-24 space-y-5">
        <div className="admin-card rounded-2xl border p-5 shadow-lg shadow-[#493A63]/10 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-700">GETTIK.KG</p>
              <h2 className="mt-1 text-xl font-bold">{copy.trips}</h2>
            </div>
            <span className="rounded-full border border-[#E5E1E8] bg-[#F5F3F7] px-3 py-1 text-xs font-semibold text-[#5E5968]">{allTrips.length}</span>
          </div>
          {allTrips.length === 0 ? <p className="admin-subcard mt-4 rounded-xl border p-4 text-sm admin-muted">{copy.noTrips}</p> : (
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {allTrips.map((trip, index) => (
                <article key={trip.id || index} className="admin-subcard rounded-xl border p-4">
                  <p className="font-semibold">{trip.fromCity || "—"} → {trip.toCity || "—"}</p>
                  <p className="admin-muted mt-2 text-sm">{trip.date || "—"} · {trip.departureTime || "—"} · {trip.vehicleType || copy.car}</p>
                  <p className="admin-muted mt-1 text-sm">{copy.driverLabel}: {trip.driverName || "—"} · {trip.availableSeats ?? "—"}/{trip.totalSeats ?? "—"} {copy.seats} · {trip.price ?? "—"} {copy.currency}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="admin-card rounded-2xl border p-5 shadow-lg shadow-[#493A63]/10 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-700">GETTIK.KG</p>
              <h2 className="mt-1 text-xl font-bold">{copy.tickets}</h2>
            </div>
            <span className="rounded-full border border-[#E5E1E8] bg-[#F5F3F7] px-3 py-1 text-xs font-semibold text-[#5E5968]">{bookings.length + localTickets.length}</span>
          </div>
          {bookings.length === 0 && localTickets.length === 0 ? <p className="admin-subcard mt-4 rounded-xl border p-4 text-sm admin-muted">{copy.noTickets}</p> : (
            <div className="mt-4 space-y-3">
              {bookings.map((booking) => (
                <article key={booking.id} className="admin-subcard grid gap-2 rounded-xl border p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div>
                    <p className="font-semibold">{booking.route} · {booking.date}</p>
                    <p className="admin-muted mt-1 text-sm">{booking.passengerName} · {booking.ticketCode}</p>
                  </div>
                  <div className="flex items-center gap-3 text-sm"><span className="font-bold">{booking.totalPrice} {copy.currency}</span><span className="admin-status rounded-full px-2.5 py-1 text-xs font-semibold">{booking.status}</span></div>
                </article>
              ))}
              {localTickets.map((ticket, index) => (
                <article key={ticket.ticketCode || `${ticket.tripId}-${index}`} className="admin-subcard flex flex-wrap items-center justify-between gap-2 rounded-xl border p-4 text-sm">
                  <p className="font-semibold">{copy.demoTicket} · {ticket.ticketCode || ticket.tripId || "—"}</p>
                  <div className="flex items-center gap-3"><span className="font-bold">{ticket.totalPrice ?? 0} {copy.currency}</span><span className="admin-status rounded-full px-2.5 py-1 text-xs font-semibold">{ticket.status || copy.awaiting}</span></div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
