"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminTheme, type AdminLocale } from "./AdminThemeProvider";
import { verifyDriver, addDriverBalance } from "@/lib/actions/admin";
import { IconUsers, IconDrivers, IconRides, IconFinance, IconTicket } from "./AdminIcons";

type PendingDriver = {
  id: string;
  fullName: string;
  phone: string;
  carModel: string | null;
  carNumber: string | null;
  balance: number;
};

type RecentBooking = {
  id: string;
  route: string;
  date: string;
  passengerName: string;
  totalPrice: number;
  status: string;
  ticketCode: string;
};

type LocalDriver = {
  id?: string;
  fullName?: string;
  phone?: string;
  carModel?: string | null;
  carNumber?: string | null;
  balance?: number;
  verified?: boolean;
  role?: string;
  local?: boolean;
  about?: string;
  photoUrl?: string | null;
};

type DriverDocuments = Record<
  string,
  { about?: string; photoUrl?: string; documentData?: string; documentName?: string }
>;

const copy: Record<AdminLocale, Record<string, string>> = {
  ru: {
    title: "Дашборд",
    subtitle: "Обзор ключевых показателей",
    users: "Пассажиры",
    usersDesc: "Зарегистрированных",
    drivers: "Водители",
    driversDesc: "Всего водителей",
    trips: "Активные поездки",
    tripsDesc: "Рейсов сейчас",
    commission: "Комиссия",
    commissionDesc: "10% от подтверждённых",
    pending: "Ожидают одобрения",
    noPending: "Новых заявок нет",
    approve: "✓ Одобрить",
    approved: "✓ Одобрен",
    noCar: "Данные авто не указаны",
    balance: "Баланс",
    recentBookings: "Последние бронирования",
    noBookings: "Бронирований пока нет",
    route: "Маршрут",
    passenger: "Пассажир",
    amount: "Сумма",
    status: "Статус",
    code: "Код",
    currency: "сом",
  },
  kg: {
    title: "Башкы бет",
    subtitle: "Негизги көрсөткүчтөрдүн баяны",
    users: "Жүргүнчүлөр",
    usersDesc: "Катталгандар",
    drivers: "Айдоочулар",
    driversDesc: "Бардык айдоочулар",
    trips: "Активдүү сапарлар",
    tripsDesc: "Азыр жүрүп жатат",
    commission: "Комиссия",
    commissionDesc: "Бекитилгендин 10%и",
    pending: "Бекитүүнү күтүп жатат",
    noPending: "Жаңы арыздар жок",
    approve: "✓ Бекитүү",
    approved: "✓ Бекитилди",
    noCar: "Унаа маалыматы жок",
    balance: "Баланс",
    recentBookings: "Акыркы брондор",
    noBookings: "Брондор азырынча жок",
    route: "Маршрут",
    passenger: "Жүргүнчү",
    amount: "Сумма",
    status: "Статус",
    code: "Код",
    currency: "сом",
  },
  en: {
    title: "Dashboard",
    subtitle: "Key metrics overview",
    users: "Passengers",
    usersDesc: "Registered",
    drivers: "Drivers",
    driversDesc: "Total drivers",
    trips: "Active rides",
    tripsDesc: "Currently active",
    commission: "Commission",
    commissionDesc: "10% of confirmed",
    pending: "Awaiting approval",
    noPending: "No new applications",
    approve: "✓ Approve",
    approved: "✓ Approved",
    noCar: "No vehicle info",
    balance: "Balance",
    recentBookings: "Recent bookings",
    noBookings: "No bookings yet",
    route: "Route",
    passenger: "Passenger",
    amount: "Amount",
    status: "Status",
    code: "Code",
    currency: "KGS",
  },
};

function StatusPill({ status }: { status: string }) {
  const s = status.toUpperCase();
  if (s === "CONFIRMED") return <span className="adm-pill-green">{status}</span>;
  if (s === "REJECTED" || s === "CANCELLED") return <span className="adm-pill-red">{status}</span>;
  if (s === "WAITING_CONFIRMATION") return <span className="adm-pill-violet">{status}</span>;
  return <span className="adm-pill-amber">{status}</span>;
}

export function AdminDashboardClient({
  totalUsers,
  totalDrivers,
  activeTrips,
  commission,
  pendingDrivers,
  recentBookings,
}: {
  totalUsers: number;
  totalDrivers: number;
  activeTrips: number;
  commission: number;
  pendingDrivers: PendingDriver[];
  recentBookings: RecentBooking[];
}) {
  const { locale } = useAdminTheme();
  const router = useRouter();
  const t = copy[locale];

  // Merge local drivers
  const [localPendingDrivers, setLocalPendingDrivers] = useState<LocalDriver[]>([]);
  const dbPhones = useRef(new Set(pendingDrivers.map((d) => d.phone)));

  const loadLocalDrivers = useCallback(() => {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as LocalDriver[];
      const documents = JSON.parse(
        localStorage.getItem("gettik-driver-documents") || "{}"
      ) as DriverDocuments;
      const local = users
        .filter((u) => u.role === "DRIVER" && !u.verified && !dbPhones.current.has(u.phone || ""))
        .map((u) => ({ ...u, ...documents[u.phone || ""], local: true }));
      setLocalPendingDrivers(local);
    } catch {
      setLocalPendingDrivers([]);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(loadLocalDrivers, 0);
    window.addEventListener("storage", loadLocalDrivers);
    window.addEventListener("gettik-session-change", loadLocalDrivers);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("storage", loadLocalDrivers);
      window.removeEventListener("gettik-session-change", loadLocalDrivers);
    };
  }, [loadLocalDrivers]);

  function approveLocal(driver: LocalDriver) {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as LocalDriver[];
      const updated = users.map((u) =>
        u.role === "DRIVER" && u.phone === driver.phone ? { ...u, verified: true } : u
      );
      localStorage.setItem("gettik-users", JSON.stringify(updated));
      const session = JSON.parse(
        localStorage.getItem("gettik-session") || "null"
      ) as LocalDriver | null;
      if (session?.phone === driver.phone) {
        localStorage.setItem("gettik-session", JSON.stringify({ ...session, verified: true }));
      }
      window.dispatchEvent(new Event("gettik-session-change"));
      loadLocalDrivers();
    } catch {
      // storage unavailable
    }
  }

  const kpis = [
    { Icon: IconUsers,   label: t.users,      value: totalUsers,                                    desc: t.usersDesc,      colorFrom: "#3b82f6", colorTo: "#2563eb", glow: "rgba(59,130,246,0.25)"  },
    { Icon: IconDrivers, label: t.drivers,    value: totalDrivers,                                  desc: t.driversDesc,    colorFrom: "#7c3aed", colorTo: "#6339f9", glow: "rgba(99,57,249,0.25)"   },
    { Icon: IconRides,   label: t.trips,      value: activeTrips,                                   desc: t.tripsDesc,      colorFrom: "#10b981", colorTo: "#059669", glow: "rgba(16,185,129,0.25)"  },
    { Icon: IconFinance, label: t.commission, value: `${commission.toLocaleString()} ${t.currency}`, desc: t.commissionDesc, colorFrom: "#f59e0b", colorTo: "#d97706", glow: "rgba(245,158,11,0.25)" },
  ];

  const allPending = [
    ...pendingDrivers.map((d) => ({ ...d, local: false })),
    ...localPendingDrivers,
  ];

  return (
    <div>
      {/* Page heading */}
      <div style={{ marginBottom: "1.5rem" }}>
        <p
          style={{
            fontSize: "0.6875rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.15em",
            color: "var(--adm-accent)",
            marginBottom: "0.25rem",
          }}
        >
          GETTIK.KG
        </p>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
          {t.title}
        </h1>
        <p style={{ color: "var(--adm-muted)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
          {t.subtitle}
        </p>
      </div>

      {/* KPI grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        {kpis.map((kpi) => {
          return (
            <div key={kpi.label} className="adm-kpi-card">
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem" }}>
                <div>
                  <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--adm-muted)" }}>
                    {kpi.label}
                  </p>
                  <p style={{ marginTop: "0.5rem", fontSize: "1.75rem", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 }}>
                    {kpi.value}
                  </p>
                  <p style={{ marginTop: "0.375rem", fontSize: "0.75rem", color: "var(--adm-muted)" }}>
                    {kpi.desc}
                  </p>
                </div>
                <div
                  style={{
                    width: "2.75rem",
                    height: "2.75rem",
                    borderRadius: "0.75rem",
                    background: `linear-gradient(135deg, ${kpi.colorFrom}, ${kpi.colorTo})`,
                    boxShadow: `0 4px 14px ${kpi.glow}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    flexShrink: 0,
                  }}
                >
                  <kpi.Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-column lower area */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,420px), 1fr))",
          gap: "1.5rem",
        }}
      >
        {/* Pending drivers */}
        <section className="adm-card" style={{ padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <IconDrivers size={18} /> {t.pending}
            {allPending.length > 0 && <span className="adm-pill-amber">{allPending.length}</span>}
          </h2>
          {allPending.length === 0 ? (
            <p
              style={{
                color: "var(--adm-muted)",
                fontSize: "0.875rem",
                padding: "1rem",
                background: "var(--adm-subcard)",
                borderRadius: "0.75rem",
                border: "1px solid var(--adm-border)",
              }}
            >
              {t.noPending}
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {allPending.map((driver, idx) => (
                <div
                  key={driver.id || driver.phone || idx}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.875rem",
                    padding: "0.875rem",
                    background: "var(--adm-subcard)",
                    borderRadius: "0.875rem",
                    border: "1px solid var(--adm-border)",
                  }}
                >
                  {/* Avatar */}
                  {(driver as LocalDriver & { photoUrl?: string }).photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={(driver as LocalDriver & { photoUrl?: string }).photoUrl!}
                      alt=""
                      style={{
                        width: "2.5rem",
                        height: "2.5rem",
                        borderRadius: "50%",
                        objectFit: "cover",
                        flexShrink: 0,
                        border: "2px solid var(--adm-accent)",
                      }}
                    />
                  ) : (
                    <div
                      className="adm-avatar"
                      style={{ flexShrink: 0, fontSize: "0.875rem", color: "var(--adm-accent)" }}
                    >
                      {(driver.fullName || "D").slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: "0.875rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {driver.fullName || "Driver"}
                    </p>
                    <p style={{ color: "var(--adm-muted)", fontSize: "0.75rem", marginTop: "0.125rem" }}>
                      {driver.phone || "—"} · {[driver.carModel, driver.carNumber].filter(Boolean).join(" ") || t.noCar}
                    </p>
                    {typeof driver.balance === "number" && (
                      <p style={{ color: "var(--adm-muted)", fontSize: "0.7rem", marginTop: "0.125rem" }}>
                        {t.balance}: {driver.balance} {t.currency}
                      </p>
                    )}
                  </div>
                  {/* Approve */}
                  {driver.local ? (
                    <button
                      type="button"
                      className="adm-btn-primary"
                      style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem", whiteSpace: "nowrap" }}
                      onClick={() => approveLocal(driver)}
                    >
                      {t.approve}
                    </button>
                  ) : (
                    <form
                      action={async (formData) => {
                        await verifyDriver(formData);
                        router.refresh();
                      }}
                      style={{ display: "flex", flexDirection: "column", gap: "0.375rem", alignItems: "flex-end" }}
                    >
                      <input type="hidden" name="driverId" value={driver.id || ""} />
                      <button
                        type="submit"
                        className="adm-btn-primary"
                        style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem", whiteSpace: "nowrap" }}
                      >
                        {t.approve}
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent bookings */}
        <section className="adm-card" style={{ padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <IconTicket size={18} /> {t.recentBookings}
          </h2>
          {recentBookings.length === 0 ? (
            <p
              style={{
                color: "var(--adm-muted)",
                fontSize: "0.875rem",
                padding: "1rem",
                background: "var(--adm-subcard)",
                borderRadius: "0.75rem",
                border: "1px solid var(--adm-border)",
              }}
            >
              {t.noBookings}
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>{t.route}</th>
                    <th>{t.passenger}</th>
                    <th>{t.amount}</th>
                    <th>{t.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <span style={{ fontWeight: 600 }}>{b.route}</span>
                        <br />
                        <span style={{ color: "var(--adm-muted)", fontSize: "0.75rem" }}>{b.date}</span>
                      </td>
                      <td style={{ color: "var(--adm-muted)" }}>{b.passengerName}</td>
                      <td style={{ fontWeight: 700 }}>
                        {b.totalPrice} {t.currency}
                      </td>
                      <td>
                        <StatusPill status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
