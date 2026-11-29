"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminTheme, type AdminLocale } from "./AdminThemeProvider";
import { addDriverBalance } from "@/lib/actions/admin";

type Booking = {
  id: string;
  route: string;
  date: string;
  passengerName: string;
  totalPrice: number;
  status: string;
  ticketCode: string;
  local?: boolean;
};

type Driver = {
  id: string;
  fullName: string;
  phone: string;
  balance: number;
  verified: boolean;
};

type LocalTicket = {
  tripId?: string;
  ticketCode?: string;
  status?: string;
  totalPrice?: number;
};

const copy: Record<AdminLocale, Record<string, string>> = {
  ru: {
    title: "Финансы",
    subtitle: "Выручка, комиссии и балансы водителей",
    totalRevenue: "Общая выручка",
    commission: "Комиссия (10%)",
    confirmedTickets: "Подтверждённых билетов",
    totalDesc: "Сумма всех бронирований",
    commissionDesc: "Только подтверждённые",
    ticketsDesc: "CONFIRMED",
    bookings: "Бронирования и билеты",
    noBookings: "Бронирований пока нет",
    route: "Маршрут",
    passenger: "Пассажир",
    amount: "Сумма",
    status: "Статус",
    code: "Код",
    drivers: "Балансы водителей",
    balance: "Баланс",
    topUp: "Пополнить",
    currency: "сом",
    noDrivers: "Водителей нет",
    demoTicket: "Демо-билет",
  },
  kg: {
    title: "Финансы",
    subtitle: "Киреше, комиссия жана айдоочулардын баланстары",
    totalRevenue: "Жалпы киреше",
    commission: "Комиссия (10%)",
    confirmedTickets: "Бекитилген билеттер",
    totalDesc: "Бардык брондордун суммасы",
    commissionDesc: "Бекитилгендер гана",
    ticketsDesc: "CONFIRMED",
    bookings: "Брондор жана билеттер",
    noBookings: "Брондор азырынча жок",
    route: "Маршрут",
    passenger: "Жүргүнчү",
    amount: "Сумма",
    status: "Статус",
    code: "Код",
    drivers: "Айдоочулардын баланстары",
    balance: "Баланс",
    topUp: "Толуктоо",
    currency: "сом",
    noDrivers: "Айдоочулар жок",
    demoTicket: "Демо-билет",
  },
  en: {
    title: "Finance",
    subtitle: "Revenue, commissions and driver balances",
    totalRevenue: "Total revenue",
    commission: "Commission (10%)",
    confirmedTickets: "Confirmed tickets",
    totalDesc: "Sum of all bookings",
    commissionDesc: "Confirmed only",
    ticketsDesc: "CONFIRMED",
    bookings: "Bookings & tickets",
    noBookings: "No bookings yet",
    route: "Route",
    passenger: "Passenger",
    amount: "Amount",
    status: "Status",
    code: "Code",
    drivers: "Driver balances",
    balance: "Balance",
    topUp: "Top up",
    currency: "KGS",
    noDrivers: "No drivers",
    demoTicket: "Demo ticket",
  },
};

function StatusPill({ status }: { status: string }) {
  const s = status.toUpperCase();
  if (s === "CONFIRMED") return <span className="adm-pill-green">{status}</span>;
  if (s === "REJECTED") return <span className="adm-pill-red">{status}</span>;
  if (s === "WAITING_CONFIRMATION") return <span className="adm-pill-violet">{status}</span>;
  return <span className="adm-pill-amber">{status}</span>;
}

export function AdminFinanceClient({
  bookings: dbBookings,
  drivers,
}: {
  bookings: Booking[];
  drivers: Driver[];
}) {
  const { locale } = useAdminTheme();
  const router = useRouter();
  const t = copy[locale];
  const [localTickets, setLocalTickets] = useState<LocalTicket[]>([]);

  const loadLocalTickets = useCallback(() => {
    try {
      const tickets = JSON.parse(localStorage.getItem("gettik-tickets") || "[]") as LocalTicket[];
      setLocalTickets(tickets);
    } catch {
      setLocalTickets([]);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadLocalTickets, 0);
    window.addEventListener("storage", loadLocalTickets);
    window.addEventListener("gettik-tickets-change", loadLocalTickets);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", loadLocalTickets);
      window.removeEventListener("gettik-tickets-change", loadLocalTickets);
    };
  }, [loadLocalTickets]);

  const totalRevenue = dbBookings.reduce((s, b) => s + b.totalPrice, 0);
  const commission = dbBookings
    .filter((b) => b.status === "CONFIRMED")
    .reduce((s, b) => s + Math.floor(b.totalPrice * 0.1), 0);
  const confirmedCount = dbBookings.filter((b) => b.status === "CONFIRMED").length;

  const kpis = [
    {
      icon: "💎",
      label: t.totalRevenue,
      value: `${totalRevenue.toLocaleString()} ${t.currency}`,
      desc: t.totalDesc,
      from: "#3b82f6",
      to: "#2563eb",
      glow: "rgba(59,130,246,0.25)",
    },
    {
      icon: "💰",
      label: t.commission,
      value: `${commission.toLocaleString()} ${t.currency}`,
      desc: t.commissionDesc,
      from: "#f59e0b",
      to: "#d97706",
      glow: "rgba(245,158,11,0.25)",
    },
    {
      icon: "🎟",
      label: t.confirmedTickets,
      value: confirmedCount,
      desc: t.ticketsDesc,
      from: "#10b981",
      to: "#059669",
      glow: "rgba(16,185,129,0.25)",
    },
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

      {/* KPI summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {kpis.map((kpi) => (
          <div key={kpi.label} className="adm-kpi-card">
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem" }}>
              <div>
                <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--adm-muted)" }}>{kpi.label}</p>
                <p style={{ marginTop: "0.5rem", fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{kpi.value}</p>
                <p style={{ marginTop: "0.375rem", fontSize: "0.75rem", color: "var(--adm-muted)" }}>{kpi.desc}</p>
              </div>
              <div
                style={{
                  width: "2.75rem",
                  height: "2.75rem",
                  borderRadius: "0.75rem",
                  background: `linear-gradient(135deg, ${kpi.from}, ${kpi.to})`,
                  boxShadow: `0 4px 14px ${kpi.glow}`,
                  display: "grid",
                  placeItems: "center",
                  fontSize: "1.25rem",
                  flexShrink: 0,
                }}
              >
                {kpi.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Two column */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,500px), 1fr))", gap: "1.5rem" }}>
        {/* Bookings table */}
        <section className="adm-card" style={{ padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}>🎟 {t.bookings}</h2>
          {dbBookings.length === 0 && localTickets.length === 0 ? (
            <p style={{ color: "var(--adm-muted)", fontSize: "0.875rem" }}>{t.noBookings}</p>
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
                  {dbBookings.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <span style={{ fontWeight: 600 }}>{b.route}</span>
                        <br />
                        <span style={{ color: "var(--adm-muted)", fontSize: "0.75rem" }}>{b.date}</span>
                      </td>
                      <td style={{ color: "var(--adm-muted)" }}>{b.passengerName}</td>
                      <td style={{ fontWeight: 700 }}>{b.totalPrice} {t.currency}</td>
                      <td><StatusPill status={b.status} /></td>
                    </tr>
                  ))}
                  {localTickets.map((ticket, idx) => (
                    <tr key={ticket.ticketCode || idx}>
                      <td>
                        <span style={{ fontWeight: 600 }}>{t.demoTicket}</span>
                        <br />
                        <span style={{ color: "var(--adm-muted)", fontSize: "0.75rem" }}>{ticket.ticketCode || ticket.tripId || "—"}</span>
                      </td>
                      <td style={{ color: "var(--adm-muted)" }}>—</td>
                      <td style={{ fontWeight: 700 }}>{ticket.totalPrice ?? 0} {t.currency}</td>
                      <td><StatusPill status={ticket.status || "PENDING_PAYMENT"} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Driver balances */}
        <section className="adm-card" style={{ padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}>🚗 {t.drivers}</h2>
          {drivers.length === 0 ? (
            <p style={{ color: "var(--adm-muted)", fontSize: "0.875rem" }}>{t.noDrivers}</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
              {drivers.map((driver) => (
                <div
                  key={driver.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.75rem",
                    background: "var(--adm-subcard)",
                    borderRadius: "0.75rem",
                    border: "1px solid var(--adm-border)",
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    className="adm-avatar"
                    style={{ width: "2.25rem", height: "2.25rem", fontSize: "0.875rem", flexShrink: 0, color: "var(--adm-accent)" }}
                  >
                    {driver.fullName.slice(0, 1).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: "0.875rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {driver.fullName}
                    </p>
                    <p style={{ color: "var(--adm-muted)", fontSize: "0.75rem" }}>{driver.phone}</p>
                  </div>
                  <p style={{ fontWeight: 800, fontSize: "0.9375rem", whiteSpace: "nowrap" }}>
                    {driver.balance} {t.currency}
                  </p>
                  <div style={{ display: "flex", gap: "0.375rem" }}>
                    {[500, 1000].map((amount) => (
                      <form
                        key={amount}
                        action={async (formData) => {
                          await addDriverBalance(formData);
                          router.refresh();
                        }}
                      >
                        <input type="hidden" name="driverId" value={driver.id} />
                        <input type="hidden" name="amount" value={amount} />
                        <button
                          type="submit"
                          className="adm-btn-ghost"
                          style={{ padding: "0.3rem 0.625rem", fontSize: "0.75rem" }}
                          title={`${t.topUp} +${amount}`}
                        >
                          +{amount}
                        </button>
                      </form>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
