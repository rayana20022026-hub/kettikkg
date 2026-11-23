"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

const RouteMapCanvas = dynamic(
  () => import("./RouteMapCanvas").then((module) => module.RouteMapCanvas),
  { ssr: false, loading: () => <div className="map-loading" aria-hidden="true" /> },
);

const cities: Record<string, [number, number]> = {
  "Бишкек": [42.8746, 74.5698],
  "Каракол": [42.4907, 78.3936],
  "Чолпон-Ата": [42.6494, 77.0823],
  "Балыкчы": [42.4602, 76.1871],
  "Нарын": [41.4287, 75.9911],
  "Ош": [40.5283, 72.7985],
  "Жалал-Абад": [40.9333, 73.0],
  "Талас": [42.5228, 72.2427],
  "Кочкор": [42.2155, 75.7563],
  "Токмок": [42.8419, 75.3015],
};

type City = keyof typeof cities;
type RouteResult = {
  coordinates: [number, number][];
  distanceKm: number;
  durationMinutes: number;
};

const text = {
  kg: {
    from: "Кайдан", to: "Кайда", choose: "Шаарды тандаңыз", start: "Маршрутту көрсөтүү",
    loading: "Маршрут эсептелүүдө…", distance: "Аралык", duration: "Жол убактысы",
    error: "Маршрутту жүктөө мүмкүн болгон жок. Байланышты текшерип, кайра аракет кылыңыз.",
    map: "OpenStreetMap картасы", startPin: "Жөнөө чекити", endPin: "Бара турган жер", stationary: "Унаанын кыймылы көрсөтүлбөйт.",
    minute: "мүнөт", hour: "саат", attribution: "Карта: © OpenStreetMap катышуучулары",
  },
  ru: {
    from: "Откуда", to: "Куда", choose: "Выберите город", start: "Показать маршрут",
    loading: "Маршрут рассчитывается…", distance: "Расстояние", duration: "Время в пути",
    error: "Не удалось загрузить маршрут. Проверьте подключение и попробуйте ещё раз.",
    map: "Карта OpenStreetMap", startPin: "Точка отправления", endPin: "Пункт назначения", stationary: "Движение автомобиля не отображается.",
    minute: "мин.", hour: "ч", attribution: "Карта: © участники OpenStreetMap",
  },
  en: {
    from: "From", to: "To", choose: "Select a city", start: "Show route",
    loading: "Calculating route…", distance: "Distance", duration: "Travel time",
    error: "Unable to load the route. Check your connection and try again.",
    map: "OpenStreetMap map", startPin: "Starting point", endPin: "Destination", stationary: "No vehicle movement is shown.",
    minute: "min", hour: "hr", attribution: "Map: © OpenStreetMap contributors",
  },
};

export function RouteMap({ locale }: { locale: Locale }) {
  const t = text[locale];
  const cityNames = Object.keys(cities) as City[];
  const [from, setFrom] = useState<City>("Бишкек");
  const [to, setTo] = useState<City>("Каракол");
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function showRoute(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const start = cities[from];
      const end = cities[to];
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 15000);
      let response: Response;
      try {
        response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`,
          { signal: controller.signal },
        );
      } finally {
        window.clearTimeout(timeout);
      }
      if (!response.ok) throw new Error(`Routing service returned ${response.status}`);
      const data = await response.json() as {
        code?: string;
        routes?: Array<{ distance: number; duration: number; geometry: { coordinates: [number, number][] } }>;
      };
      const result = data.routes?.[0];
      if (data.code !== "Ok" || !result) throw new Error("No route found");
      setRoute({
        coordinates: result.geometry.coordinates.map(
          ([longitude, latitude]): [number, number] => [latitude, longitude],
        ),
        distanceKm: result.distance / 1000,
        durationMinutes: result.duration / 60,
      });
    } catch (routeError) {
      console.error("Route calculation failed", routeError);
      setRoute(null);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  }

  function formatDuration(minutes: number) {
    const hours = Math.floor(minutes / 60);
    const remainder = Math.round(minutes % 60);
    return hours > 0
      ? `${hours} ${t.hour} ${remainder} ${t.minute}`
      : `${Math.round(minutes)} ${t.minute}`;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="map-shell overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] shadow-xl">
        {route ? (
          <RouteMapCanvas
            coordinates={route.coordinates}
            from={cities[from]}
            to={cities[to]}
            startLabel={t.startPin}
            endLabel={t.endPin}
            attribution={t.attribution}
          />
        ) : (
          <div className="map-placeholder flex h-full min-h-[420px] flex-col items-center justify-center bg-[var(--soft)] px-8 text-center">
            <span className="text-5xl" aria-hidden="true">🗺️</span>
            <p className="mt-4 max-w-sm text-sm leading-6 text-[var(--muted)]">{t.map}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">{t.stationary}</p>
          </div>
        )}
      </div>

      <aside className="h-fit rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-lg sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{locale === "kg" ? "Маршрут пландоо" : locale === "ru" ? "Планирование маршрута" : "Route planner"}</p>
        <h2 className="mt-2 text-xl font-bold">{locale === "kg" ? "Багытты тандаңыз" : locale === "ru" ? "Выберите направление" : "Choose a route"}</h2>
        <form onSubmit={showRoute} className="mt-5 space-y-3">
          <label className="block rounded-xl bg-[var(--soft)] px-4 py-2">
            <span className="block text-xs font-bold text-[var(--muted)]">{t.from}</span>
            <select value={from} onChange={(event) => setFrom(event.target.value as City)} className="mt-1 w-full bg-transparent py-1 font-semibold text-[var(--foreground)] outline-none">
              {cityNames.map((city) => <option key={city} value={city}>{locale === "en" ? englishCity[city] : city}</option>)}
            </select>
          </label>
          <label className="block rounded-xl bg-[var(--soft)] px-4 py-2">
            <span className="block text-xs font-bold text-[var(--muted)]">{t.to}</span>
            <select value={to} onChange={(event) => setTo(event.target.value as City)} className="mt-1 w-full bg-transparent py-1 font-semibold text-[var(--foreground)] outline-none">
              {cityNames.map((city) => <option key={city} value={city}>{locale === "en" ? englishCity[city] : city}</option>)}
            </select>
          </label>
          <button type="submit" disabled={loading || from === to} className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-3 font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? t.loading : t.start}
          </button>
        </form>
        {error && <p role="alert" className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {route && (
          <dl className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[var(--soft)] p-3">
              <dt className="text-xs text-[var(--muted)]">{t.distance}</dt>
              <dd className="mt-1 text-lg font-bold">{Math.round(route.distanceKm)} км</dd>
            </div>
            <div className="rounded-xl bg-[var(--soft)] p-3">
              <dt className="text-xs text-[var(--muted)]">{t.duration}</dt>
              <dd className="mt-1 text-lg font-bold">{formatDuration(route.durationMinutes)}</dd>
            </div>
          </dl>
        )}
        {route && <p className="mt-4 text-sm font-semibold text-[var(--foreground)]">{from} → {to}</p>}
      </aside>
    </div>
  );
}

const englishCity: Record<City, string> = {
  "Бишкек": "Bishkek",
  "Каракол": "Karakol",
  "Чолпон-Ата": "Cholpon-Ata",
  "Балыкчы": "Balykchy",
  "Нарын": "Naryn",
  "Ош": "Osh",
  "Жалал-Абад": "Jalal-Abad",
  "Талас": "Talas",
  "Кочкор": "Kochkor",
  "Токмок": "Tokmok",
};
