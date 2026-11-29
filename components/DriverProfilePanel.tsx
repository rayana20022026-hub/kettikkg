"use client";

import { useTrips } from "@/components/LocaleProvider";

type DriverProfile = {
  fullName: string;
  phone: string;
  balance: number;
  verified: boolean;
  licenseNumber: string | null;
  carModel: string | null;
  carNumber: string | null;
};

type DriverTrip = {
  id: string;
  fromCity: string;
  toCity: string;
  date: string;
  departureTime: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  comment: string | null;
};

export function DriverProfilePanel({
  profile,
  trips: publishedTrips,
  localMode,
  locale,
}: {
  profile: DriverProfile;
  trips: DriverTrip[];
  localMode: boolean;
  locale: string;
}) {
  const { trips: localTrips, localSession } = useTrips();
  const fullName = localMode ? localSession?.fullName || profile.fullName : profile.fullName;
  const phone = localMode ? localSession?.phone || profile.phone : profile.phone;
  const licenseNumber = localMode ? localSession?.licenseNumber || profile.licenseNumber : profile.licenseNumber;
  const carModel = localMode ? localSession?.carModel || profile.carModel : profile.carModel;
  const carNumber = localMode ? localSession?.carNumber || profile.carNumber : profile.carNumber;
  const verified = localMode ? localSession?.verified === true : profile.verified;
  const trips = localMode
    ? localTrips.map((trip) => ({
        ...trip,
        totalSeats: trip.totalSeats ?? trip.availableSeats ?? 0,
        availableSeats: trip.availableSeats ?? trip.totalSeats ?? 0,
        comment: trip.comment ?? null,
      }))
    : publishedTrips;

  return (
    <main className="min-h-[calc(100vh-70px)] bg-[var(--background)] px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <section className="three-d-card rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">GETTIK.KG</p>
              <h1 className="mt-2 text-3xl font-bold">Профиль водителя</h1>
              <p className="mt-2 text-[var(--muted)]">{fullName}</p>
            </div>
            <span className={`rounded-full px-4 py-2 text-sm font-bold ${verified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
              {verified ? "✓ Одобрен" : "Ожидает одобрения"}
            </span>
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--soft)] p-4">
              <dt className="text-xs text-[var(--muted)]">Телефон</dt>
              <dd className="mt-1 font-bold">{phone || "Не указан"}</dd>
            </div>
            <div className="rounded-xl bg-[var(--soft)] p-4">
              <dt className="text-xs text-[var(--muted)]">Водительское удостоверение</dt>
              <dd className="mt-1 font-bold">{licenseNumber || "Не указано"}</dd>
            </div>
            <div className="rounded-xl bg-[var(--soft)] p-4">
              <dt className="text-xs text-[var(--muted)]">Автомобиль</dt>
              <dd className="mt-1 font-bold">{[carModel, carNumber].filter(Boolean).join(" · ") || "Не указан"}</dd>
            </div>
            <div className="rounded-xl bg-[var(--soft)] p-4">
              <dt className="text-xs text-[var(--muted)]">Баланс</dt>
              <dd className="mt-1 font-bold">{profile.balance} сом</dd>
            </div>
          </dl>
        </section>

        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Опубликованные поездки</h2>
            <a href={`/${locale}/create-trip`} className="rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1d4ed8]">
              Добавить поездку
            </a>
          </div>
          {trips.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 text-[var(--muted)]">
              Опубликованных поездок пока нет.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {trips.map((trip) => (
                <article key={trip.id} className="three-d-card rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
                  <h3 className="text-lg font-bold">{trip.fromCity} → {trip.toCity}</h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">{trip.date} · {trip.departureTime}</p>
                  <p className="mt-3 font-semibold">{trip.price} сом · {trip.availableSeats}/{trip.totalSeats} мест</p>
                  {trip.comment && <p className="mt-2 text-sm text-[var(--muted)]">{trip.comment}</p>}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
