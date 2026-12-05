"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminTheme, type AdminLocale } from "./AdminThemeProvider";
import { verifyDriver } from "@/lib/actions/admin";
import { IconUsers, IconDrivers, IconRides, IconFinance, IconTicket } from "./AdminIcons";

type PendingDriver = {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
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

type DashboardData = {
  totalUsers: number;
  totalDrivers: number;
  activeTrips: number;
  commission: number;
  pendingDrivers: PendingDriver[];
  recentBookings: RecentBooking[];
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
    loadingData: "Загружаем данные…",
    loadErrorTitle: "Не удалось загрузить данные",
    retry: "↻ Повторить",
    errorHint: "Проверьте подключение к базе данных и повторите попытку.",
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
    loadingData: "Маалымат жүктөлүп жатат…",
    loadErrorTitle: "Маалымат жүктөлбөй калды",
    retry: "↻ Кайра аракет",
    errorHint: "Базага туташууну текшерип, кайра аракет кылыңыз.",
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
    loadingData: "Loading data…",
    loadErrorTitle: "Failed to load data",
    retry: "↻ Retry",
    errorHint: "Check the database connection and try again.",
  },
};

function StatusPill({ status }: { status: string }) {
  const s = status.toUpperCase();
  if (s === "CONFIRMED" || s === "PAID") return <span className="adm-pill-green">{status}</span>;
  if (s === "REJECTED" || s === "CANCELLED") return <span className="adm-pill-red">{status}</span>;
  if (s === "WAITING_CONFIRMATION") return <span className="adm-pill-violet">{status}</span>;
  return <span className="adm-pill-amber">{status}</span>;
}

// ── Error banner with Retry ──────────────────────────────────────────────────

function ErrorBanner({
  title,
  message,
  hint,
  retryLabel,
  onRetry,
  busy,
}: {
  title: string;
  message?: string;
  hint: string;
  retryLabel: string;
  onRetry: () => void;
  busy: boolean;
}) {
  return (
    <div
      className="adm-card"
      style={{
        padding: "2rem",
        textAlign: "center",
        border: "1px solid rgba(239,68,68,0.35)",
        background: "rgba(239,68,68,0.05)",
        marginBottom: "1.5rem",
      }}
    >
      <div
        style={{
          width: "3.5rem",
          height: "3.5rem",
          margin: "0 auto 1rem",
          borderRadius: "50%",
          background: "rgba(239,68,68,0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#ef4444",
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <h2 style={{ fontSize: "1.125rem", fontWeight: 800, color: "var(--adm-fg)" }}>{title}</h2>
      {message && (
        <p style={{ marginTop: "0.5rem", fontSize: "0.875rem", color: "#ef4444", fontFamily: "monospace" }}>
          {message}
        </p>
      )}
      <p style={{ marginTop: "0.75rem", fontSize: "0.875rem", color: "var(--adm-muted)" }}>{hint}</p>
      <button
        type="button"
        className="adm-btn-primary"
        onClick={onRetry}
        disabled={busy}
        style={{ marginTop: "1.25rem", padding: "0.625rem 1.5rem", fontSize: "0.875rem", opacity: busy ? 0.6 : 1 }}
      >
        {busy ? "…" : retryLabel}
      </button>
    </div>
  );
}

// ── Main client ──────────────────────────────────────────────────────────────

export function AdminDashboardClient() {
  const { locale } = useAdminTheme();
  const router = useRouter();
  const t = copy[locale];

  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Derived loading state: shows skeleton until first result arrives.
  // No setState is called synchronously inside effects.
  const loading = data === null && error === null;

  const abortRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async (signal: AbortSignal) => {
    // NOTE: no synchronous setState before the first await —
    // the effect that calls this must not trigger cascading renders.
    try {
      const res = await fetch("/api/admin/dashboard", {
        cache: "no-store",
        signal,
        headers: { Accept: "application/json" },
      });

      // Non-JSON response — server crashed or middleware interfered
      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          `Сервер вернул не-JSON ответ (HTTP ${res.status}). Возможно, сервер перезапускается.`,
        );
      }

      const json = (await res.json()) as { error?: string } & Partial<DashboardData>;

      if (!res.ok) {
        throw new Error(json.error ?? `Ошибка HTTP ${res.status}`);
      }

      if (
        typeof json.totalUsers !== "number" ||
        typeof json.totalDrivers !== "number" ||
        !Array.isArray(json.pendingDrivers)
      ) {
        throw new Error("Некорректный формат данных от сервера");
      }

      setData(json as DashboardData);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setData(null);
      setError(e instanceof Error ? e.message : "Неизвестная ошибка загрузки");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    // fetchData is async — setState calls are deferred (not synchronous)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData, reloadKey]);

  function retry() {
    // Reset to loading state (skeleton shows), effect refetches
    setData(null);
    setError(null);
    setReloadKey((k) => k + 1);
  }

  // ── Local (browser-only) demo drivers merge ──────────────────────────────
  const [localPendingDrivers, setLocalPendingDrivers] = useState<LocalDriver[]>([]);
  const dbPhones = useRef(new Set<string>([]));

  useEffect(() => {
    if (data) {
      dbPhones.current = new Set(data.pendingDrivers.map((d) => d.phone));
    }
  }, [data]);

  const loadLocalDrivers = useCallback(() => {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as LocalDriver[];
      const documents = JSON.parse(
        localStorage.getItem("gettik-driver-documents") || "{}",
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
    const timer = window.setTimeout(loadLocalDrivers, 0);
    window.addEventListener("storage", loadLocalDrivers);
    window.addEventListener("gettik-session-change", loadLocalDrivers);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", loadLocalDrivers);
      window.removeEventListener("gettik-session-change", loadLocalDrivers);
    };
  }, [loadLocalDrivers]);

  function approveLocal(driver: LocalDriver) {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as LocalDriver[];
      const updated = users.map((u) =>
        u.role === "DRIVER" && u.phone === driver.phone ? { ...u, verified: true } : u,
      );
      localStorage.setItem("gettik-users", JSON.stringify(updated));
      const session = JSON.parse(
        localStorage.getItem("gettik-session") || "null",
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

  // ── Render ────────────────────────────────────────────────────────────────

  const pendingDrivers = data?.pendingDrivers ?? [];
  const recentBookings = data?.recentBookings ?? [];

  const kpis = [
    { Icon: IconUsers,   label: t.users,      value: data?.totalUsers ?? 0,                                  desc: t.usersDesc,      colorFrom: "#3b82f6", colorTo: "#2563eb", glow: "rgba(59,130,246,0.25)"  },
    { Icon: IconDrivers, label: t.drivers,    value: data?.totalDrivers ?? 0,                                desc: t.driversDesc,    colorFrom: "#7c3aed", colorTo: "#6339f9", glow: "rgba(99,57,249,0.25)"   },
    { Icon: IconRides,   label: t.trips,      value: data?.activeTrips ?? 0,                                 desc: t.tripsDesc,      colorFrom: "#10b981", colorTo: "#059669", glow: "rgba(16,185,129,0.25)"  },
    { Icon: IconFinance, label: t.commission, value: `${(data?.commission ?? 0).toLocaleString()} ${t.currency}`, desc: t.commissionDesc, colorFrom: "#f59e0b", colorTo: "#d97706", glow: "rgba(245,158,11,0.25)" },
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

      {/* Loading state — skeletons, guaranteed to end */}
      {loading && !data && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--adm-accent)" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}>
              <path d="M12 3a9 9 0 0 1 9 9" strokeLinecap="round" />
            </svg>
            <p style={{ fontSize: "0.875rem", color: "var(--adm-muted)", fontWeight: 600 }}>{t.loadingData}</p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: "1rem",
              marginBottom: "2rem",
            }}
          >
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="adm-kpi-card" style={{ padding: "1.5rem" }}>
                <div className="adm-skeleton" style={{ height: "0.875rem", width: "60%", borderRadius: "0.5rem", marginBottom: "0.75rem" }} />
                <div className="adm-skeleton" style={{ height: "2rem", width: "40%", borderRadius: "0.5rem", marginBottom: "0.5rem" }} />
                <div className="adm-skeleton" style={{ height: "0.75rem", width: "50%", borderRadius: "0.5rem" }} />
              </div>
            ))}
          </div>
        </>
      )}

      {/* Error state — with retry button */}
      {error && !loading && (
        <ErrorBanner
          title={t.loadErrorTitle}
          message={error}
          hint={t.errorHint}
          retryLabel={t.retry}
          onRetry={retry}
          busy={loading}
        />
      )}

      {/* Content — only rendered when data is available */}
      {data && !error && (
        <>
          {/* KPI grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: "1rem",
              marginBottom: "2rem",
            }}
          >
            {kpis.map((kpi) => (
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
            ))}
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
                          onClick={() => approveLocal(driver as LocalDriver)}
                        >
                          {t.approve}
                        </button>
                      ) : (
                        <form
                          action={async (formData) => {
                            await verifyDriver(formData);
                            router.refresh();
                            void fetchData(new AbortController().signal);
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
        </>
      )}

      {/* Refresh button always visible */}
      {data && !error && (
        <div style={{ marginTop: "1.5rem", display: "flex", justifyContent: "center" }}>
          <button
            type="button"
            className="adm-btn-ghost"
            onClick={retry}
            disabled={loading}
            style={{ padding: "0.5rem 1.25rem", fontSize: "0.8125rem", opacity: loading ? 0.6 : 1 }}
          >
            ↻ {t.retry}
          </button>
        </div>
      )}
    </div>
  );
}
