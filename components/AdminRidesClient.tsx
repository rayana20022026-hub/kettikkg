"use client";
import { useCallback, useEffect, useState } from "react";
import { useAdminTheme, type AdminLocale } from "./AdminThemeProvider";

type Trip = {
  id: string;
  fromCity: string;
  toCity: string;
  date: string;
  departureTime: string;
  price: number;
  availableSeats: number;
  totalSeats: number;
  vehicleType: string;
  status: string;
  driverName: string;
  driverPhone?: string;
  local?: boolean;
};

type StatusFilter = "all" | "ACTIVE" | "COMPLETED" | "CANCELLED";

const copy: Record<AdminLocale, Record<string, string>> = {
  ru: {
    title: "Поездки",
    subtitle: "Все рейсы на платформе",
    all: "Все",
    active: "Активные",
    completed: "Завершённые",
    cancelled: "Отменённые",
    search: "Поиск по маршруту или водителю...",
    empty: "Поездки не найдены",
    route: "Маршрут",
    date: "Дата",
    time: "Время",
    driver: "Водитель",
    price: "Цена",
    seats: "Места",
    vehicle: "Авто",
    status: "Статус",
    currency: "сом",
  },
  kg: {
    title: "Сапарлар",
    subtitle: "Платформадагы бардык рейстер",
    all: "Баары",
    active: "Активдүү",
    completed: "Аяктаган",
    cancelled: "Жокко чыгарылган",
    search: "Маршрут же айдоочу боюнча издөө...",
    empty: "Сапарлар табылган жок",
    route: "Маршрут",
    date: "Датасы",
    time: "Убактысы",
    driver: "Айдоочу",
    price: "Баасы",
    seats: "Орундар",
    vehicle: "Унаа",
    status: "Статус",
    currency: "сом",
  },
  en: {
    title: "Rides",
    subtitle: "All trips on the platform",
    all: "All",
    active: "Active",
    completed: "Completed",
    cancelled: "Cancelled",
    search: "Search by route or driver...",
    empty: "No rides found",
    route: "Route",
    date: "Date",
    time: "Time",
    driver: "Driver",
    price: "Price",
    seats: "Seats",
    vehicle: "Vehicle",
    status: "Status",
    currency: "KGS",
  },
};

function StatusPill({ status }: { status: string }) {
  const s = status.toUpperCase();
  if (s === "ACTIVE") return <span className="adm-pill-green">{status}</span>;
  if (s === "COMPLETED") return <span className="adm-pill-violet">{status}</span>;
  if (s === "CANCELLED") return <span className="adm-pill-red">{status}</span>;
  return <span className="adm-pill-amber">{status}</span>;
}

type LocalTrip = Partial<Trip> & { fromCity?: string; toCity?: string };

export function AdminRidesClient({ trips: dbTrips }: { trips: Trip[] }) {
  const { locale } = useAdminTheme();
  const t = copy[locale];
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [allTrips, setAllTrips] = useState<Trip[]>(dbTrips);

  const loadLocalTrips = useCallback(() => {
    try {
      const local = JSON.parse(localStorage.getItem("gettik-trips") || "[]") as LocalTrip[];
      const dbIds = new Set(dbTrips.map((t) => t.id));
      const unique = local.filter((t) => !dbIds.has(t.id || ""));
      setAllTrips([
        ...dbTrips,
        ...unique.map((lt) => ({
          id: lt.id || String(Math.random()),
          fromCity: lt.fromCity || "—",
          toCity: lt.toCity || "—",
          date: lt.date || "—",
          departureTime: lt.departureTime || "—",
          price: lt.price || 0,
          availableSeats: lt.availableSeats ?? 0,
          totalSeats: lt.totalSeats ?? 0,
          vehicleType: lt.vehicleType || "—",
          status: lt.status || "ACTIVE",
          driverName: lt.driverName || "—",
          local: true,
        })),
      ]);
    } catch {
      setAllTrips(dbTrips);
    }
  }, [dbTrips]);

  useEffect(() => {
    const timer = window.setTimeout(loadLocalTrips, 0);
    window.addEventListener("storage", loadLocalTrips);
    window.addEventListener("gettik-trips-change", loadLocalTrips);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", loadLocalTrips);
      window.removeEventListener("gettik-trips-change", loadLocalTrips);
    };
  }, [loadLocalTrips]);

  const filtered = allTrips.filter((trip) => {
    if (statusFilter !== "all" && trip.status.toUpperCase() !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        trip.fromCity.toLowerCase().includes(q) ||
        trip.toCity.toLowerCase().includes(q) ||
        trip.driverName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const tabs: { key: StatusFilter; label: string }[] = [
    { key: "all", label: t.all },
    { key: "ACTIVE", label: t.active },
    { key: "COMPLETED", label: t.completed },
    { key: "CANCELLED", label: t.cancelled },
  ];

  return (
    <div>
      <div style={{ marginBottom: "1.5rem" }}>
        <p style={{ fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--adm-accent)", marginBottom: "0.25rem" }}>
          GETTIK.KG
        </p>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, letterSpacing: "-0.02em" }}>{t.title}</h1>
        <p style={{ color: "var(--adm-muted)", fontSize: "0.875rem", marginTop: "0.25rem" }}>{t.subtitle}</p>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem", alignItems: "center" }}>
        <div style={{ display: "flex", gap: "0.25rem", background: "var(--adm-card)", border: "1px solid var(--adm-border)", borderRadius: "0.875rem", padding: "0.3rem", flexWrap: "wrap" }}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              style={{
                borderRadius: "0.625rem",
                padding: "0.4rem 0.875rem",
                fontSize: "0.8125rem",
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
                background: statusFilter === tab.key ? "var(--adm-accent)" : "transparent",
                color: statusFilter === tab.key ? "#fff" : "var(--adm-muted)",
                transition: "background 0.15s ease, color 0.15s ease",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="adm-input"
          placeholder={t.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: "1 1 220px", maxWidth: "360px" }}
        />
        <span style={{ fontSize: "0.8125rem", color: "var(--adm-muted)", marginLeft: "auto" }}>
          {filtered.length} / {allTrips.length}
        </span>
      </div>

      <div className="adm-card" style={{ overflowX: "auto" }}>
        {filtered.length === 0 ? (
          <p style={{ padding: "2rem", textAlign: "center", color: "var(--adm-muted)" }}>{t.empty}</p>
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th>{t.route}</th>
                <th>{t.date}</th>
                <th>{t.time}</th>
                <th>{t.driver}</th>
                <th>{t.price}</th>
                <th>{t.seats}</th>
                <th>{t.vehicle}</th>
                <th>{t.status}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((trip) => (
                <tr key={trip.id}>
                  <td>
                    <span style={{ fontWeight: 700 }}>{trip.fromCity}</span>
                    <span style={{ color: "var(--adm-muted)", margin: "0 0.375rem" }}>→</span>
                    <span style={{ fontWeight: 700 }}>{trip.toCity}</span>
                    {trip.local && (
                      <span style={{ marginLeft: "0.375rem", fontSize: "0.65rem", color: "var(--adm-muted)", background: "var(--adm-subcard)", border: "1px solid var(--adm-border)", borderRadius: "4px", padding: "1px 5px" }}>
                        local
                      </span>
                    )}
                  </td>
                  <td style={{ color: "var(--adm-muted)" }}>{trip.date}</td>
                  <td style={{ color: "var(--adm-muted)" }}>{trip.departureTime}</td>
                  <td>
                    <span style={{ fontWeight: 600 }}>{trip.driverName}</span>
                    {trip.driverPhone && (
                      <><br /><span style={{ color: "var(--adm-muted)", fontSize: "0.75rem" }}>{trip.driverPhone}</span></>
                    )}
                  </td>
                  <td style={{ fontWeight: 700 }}>
                    {trip.price} {t.currency}
                  </td>
                  <td>
                    <span style={{ color: trip.availableSeats === 0 ? "#ef4444" : "inherit" }}>
                      {trip.availableSeats}/{trip.totalSeats}
                    </span>
                  </td>
                  <td style={{ color: "var(--adm-muted)" }}>{trip.vehicleType}</td>
                  <td>
                    <StatusPill status={trip.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
