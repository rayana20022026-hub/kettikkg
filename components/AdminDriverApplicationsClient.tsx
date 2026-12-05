"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminTheme, type AdminLocale } from "./AdminThemeProvider";
import { verifyDriver, rejectDriver } from "@/lib/actions/admin";
import { IconCheck, IconClose, IconDrivers } from "./AdminIcons";

type Driver = {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  carModel: string | null;
  carNumber: string | null;
  licenseNumber: string | null;
  about: string | null;
  photoUrl: string | null;
  verified: boolean;
  driverStatus: string;
  rejectionReason: string | null;
  balance: number;
  createdAt: string;
  local?: boolean;
};

const copy: Record<AdminLocale, Record<string, string>> = {
  ru: {
    title: "Заявки водителей",
    subtitle: "Просматривайте анкеты и одобряйте или отклоняйте водителей",
    all: "Все",
    pending: "На проверке",
    approved: "Одобрены",
    rejected: "Отклонены",
    search: "Поиск по имени, email или телефону…",
    empty: "Заявок не найдено",
    approve: "✓ Одобрить",
    approvedLabel: "Одобрен",
    reject: "✕ Отклонить",
    rejectedLabel: "Отклонён",
    pendingLabel: "На проверке",
    registered: "Зарегистрирован",
    balance: "Баланс",
    noCar: "Данные авто не указаны",
    license: "Удостоверение",
    about: "О себе",
    rejectionReason: "Причина отказа",
    reasonPlaceholder: "Причина отказа (необязательно)",
    confirmReject: "Подтвердить отказ",
    cancel: "Отмена",
    rejectTitle: "Отклонить заявку",
    currency: "сом",
  },
  kg: {
    title: "Айдоочулардын арыздары",
    subtitle: "Анкеталарды карап, айдоочуларды бекитиңиз же четке кагыңыз",
    all: "Баары",
    pending: "Текшерүүдө",
    approved: "Бекитилгендер",
    rejected: "Четке кагылгандар",
    search: "Аты, email же телефону боюнча…",
    empty: "Арыздар табылган жок",
    approve: "✓ Бекитүү",
    approvedLabel: "Бекитилди",
    reject: "✕ Четке кагуу",
    rejectedLabel: "Четке кагылды",
    pendingLabel: "Текшерүүдө",
    registered: "Катталган",
    balance: "Баланс",
    noCar: "Унаа маалыматы жок",
    license: "Күбөлүк",
    about: "Өзү жөнүндө",
    rejectionReason: "Себеби",
    reasonPlaceholder: "Четке кагуу себеби (кошумча)",
    confirmReject: "Четке кагууну ырастоо",
    cancel: "Артка",
    rejectTitle: "Арызды четке кагуу",
    currency: "сом",
  },
  en: {
    title: "Driver Applications",
    subtitle: "Review driver profiles and approve or reject them",
    all: "All",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    search: "Search by name, email or phone…",
    empty: "No applications found",
    approve: "✓ Approve",
    approvedLabel: "Approved",
    reject: "✕ Reject",
    rejectedLabel: "Rejected",
    pendingLabel: "Pending",
    registered: "Registered",
    balance: "Balance",
    noCar: "No vehicle info",
    license: "License",
    about: "About",
    rejectionReason: "Reason",
    reasonPlaceholder: "Rejection reason (optional)",
    confirmReject: "Confirm rejection",
    cancel: "Cancel",
    rejectTitle: "Reject application",
    currency: "KGS",
  },
};

type FilterTab = "all" | "pending" | "approved" | "rejected";

function RejectModal({
  driver,
  locale,
  onClose,
  onConfirm,
}: {
  driver: Driver;
  locale: AdminLocale;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const t = copy[locale];
  const [reason, setReason] = useState("");
  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }} onClick={onClose} />
      <div style={{ position: "relative", zIndex: 1, background: "var(--adm-card)", border: "1px solid var(--adm-border)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: "420px", boxShadow: "0 24px 64px rgba(0,0,0,0.25)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2 style={{ fontSize: "1.125rem", fontWeight: 700 }}>{t.rejectTitle}</h2>
          <button type="button" onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--adm-muted)", display: "flex" }}>
            <IconClose size={20} />
          </button>
        </div>
        <p style={{ fontSize: "0.9rem", color: "var(--adm-muted)", marginBottom: "1rem" }}>
          {driver.fullName} · {driver.email || driver.phone}
        </p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t.reasonPlaceholder}
          rows={3}
          className="adm-input"
          style={{ width: "100%", resize: "vertical", marginBottom: "1rem" }}
        />
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button type="button" className="adm-btn-ghost" style={{ flex: 1 }} onClick={onClose}>{t.cancel}</button>
          <button
            type="button"
            onClick={() => onConfirm(reason)}
            style={{ flex: 1, padding: "0.5rem 1rem", borderRadius: "0.75rem", background: "linear-gradient(135deg,#DC2626,#B91C1C)", color: "#fff", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: "pointer" }}
          >
            {t.confirmReject}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminDriverApplicationsClient({ drivers: dbDrivers }: { drivers: Driver[] }) {
  const { locale } = useAdminTheme();
  const router = useRouter();
  const t = copy[locale];
  const [filter, setFilter] = useState<FilterTab>("pending");
  const [search, setSearch] = useState("");
  const [allDrivers, setAllDrivers] = useState<Driver[]>(dbDrivers);
  const [rejectingDriver, setRejectingDriver] = useState<Driver | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Merge local (browser-only) drivers for demo accounts
  const loadLocalDrivers = useCallback(() => {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as Array<Record<string, unknown>>;
      const dbIds = new Set(dbDrivers.map((d) => d.id));
      const localDrivers: Driver[] = users
        .filter((u) => String(u.role) === "DRIVER" && !dbIds.has(String(u.id)))
        .map((u) => ({
          id: String(u.id || u.email || u.phone || Math.random()),
          fullName: String(u.fullName || "Driver"),
          phone: String(u.phone || ""),
          email: u.email ? String(u.email) : null,
          carModel: u.carModel ? String(u.carModel) : null,
          carNumber: u.carNumber ? String(u.carNumber) : null,
          licenseNumber: u.licenseNumber ? String(u.licenseNumber) : null,
          about: u.about ? String(u.about) : null,
          photoUrl: u.photoUrl ? String(u.photoUrl) : null,
          verified: Boolean(u.verified),
          driverStatus: String(u.driverStatus || (u.verified ? "approved" : "pending")),
          rejectionReason: u.rejectionReason ? String(u.rejectionReason) : null,
          balance: Number(u.balance ?? 0),
          createdAt: String(u.createdAt || new Date().toISOString()),
          local: true,
        }));
      setAllDrivers([...dbDrivers, ...localDrivers]);
    } catch {
      setAllDrivers(dbDrivers);
    }
  }, [dbDrivers]);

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

  function approveLocal(driver: Driver) {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as Array<Record<string, unknown>>;
      const updated = users.map((u) =>
        String(u.role) === "DRIVER" && u.id === driver.id
          ? { ...u, verified: true, driverStatus: "approved" }
          : u,
      );
      localStorage.setItem("gettik-users", JSON.stringify(updated));
      window.dispatchEvent(new Event("gettik-session-change"));
      loadLocalDrivers();
    } catch { /* storage unavailable */ }
  }

  function rejectLocal(driver: Driver, reason: string) {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as Array<Record<string, unknown>>;
      const updated = users.map((u) =>
        String(u.role) === "DRIVER" && u.id === driver.id
          ? { ...u, verified: false, driverStatus: "rejected", rejectionReason: reason || null }
          : u,
      );
      localStorage.setItem("gettik-users", JSON.stringify(updated));
      window.dispatchEvent(new Event("gettik-session-change"));
      loadLocalDrivers();
    } catch { /* storage unavailable */ }
  }

  async function handleApproveDB(driver: Driver) {
    setActionLoading(driver.id);
    const form = new FormData();
    form.set("driverId", driver.id);
    await verifyDriver(form);
    router.refresh();
    setActionLoading(null);
  }

  async function handleRejectDB(driver: Driver, reason: string) {
    setRejectingDriver(null);
    setActionLoading(driver.id);
    const form = new FormData();
    form.set("driverId", driver.id);
    form.set("reason", reason);
    await rejectDriver(form);
    router.refresh();
    setActionLoading(null);
  }

  const pendingCount = allDrivers.filter((d) => d.driverStatus === "pending").length;

  const filtered = allDrivers.filter((d) => {
    if (filter === "pending" && d.driverStatus !== "pending") return false;
    if (filter === "approved" && !d.verified) return false;
    if (filter === "rejected" && d.driverStatus !== "rejected") return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        d.fullName.toLowerCase().includes(q) ||
        (d.email || "").toLowerCase().includes(q) ||
        (d.phone || "").toLowerCase().includes(q) ||
        (d.carModel || "").toLowerCase().includes(q) ||
        (d.carNumber || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const tabs: { key: FilterTab; label: string; count?: number }[] = [
    { key: "all",      label: t.all,      count: allDrivers.length },
    { key: "pending",  label: t.pending,  count: pendingCount },
    { key: "approved", label: t.approved },
    { key: "rejected", label: t.rejected },
  ];

  return (
    <div>
      {rejectingDriver && (
        <RejectModal
          driver={rejectingDriver}
          locale={locale}
          onClose={() => setRejectingDriver(null)}
          onConfirm={(reason) => {
            if (rejectingDriver.local) rejectLocal(rejectingDriver, reason);
            else handleRejectDB(rejectingDriver, reason);
          }}
        />
      )}

      {/* Header */}
      <div style={{ marginBottom: "1.5rem" }}>
        <p style={{ fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--adm-accent)", marginBottom: "0.25rem" }}>GETTIK.KG</p>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, letterSpacing: "-0.02em", display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <IconDrivers size={28} /> {t.title}
          {pendingCount > 0 && (
            <span className="adm-pill-amber" style={{ fontSize: "0.9rem" }}>{pendingCount}</span>
          )}
        </h1>
        <p style={{ color: "var(--adm-muted)", fontSize: "0.875rem", marginTop: "0.25rem" }}>{t.subtitle}</p>
      </div>

      {/* Filter tabs + search */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem", alignItems: "center" }}>
        <div style={{ display: "flex", gap: "0.25rem", background: "var(--adm-card)", border: "1px solid var(--adm-border)", borderRadius: "0.875rem", padding: "0.3rem" }}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              style={{
                borderRadius: "0.625rem", padding: "0.4rem 0.875rem", fontSize: "0.8125rem",
                fontWeight: 700, border: "none", cursor: "pointer", transition: "background 0.15s",
                background: filter === tab.key ? "var(--adm-accent)" : "transparent",
                color: filter === tab.key ? "#fff" : "var(--adm-muted)",
                display: "flex", alignItems: "center", gap: "0.3rem",
              }}
            >
              {tab.label}
              {typeof tab.count === "number" && tab.count > 0 && (
                <span style={{ background: filter === tab.key ? "rgba(255,255,255,0.3)" : "var(--adm-subcard)", borderRadius: "999px", padding: "0 6px", fontSize: "0.7rem", minWidth: "1.1rem", textAlign: "center" }}>
                  {tab.count}
                </span>
              )}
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
      </div>

      {/* Driver application cards */}
      {filtered.length === 0 ? (
        <div style={{ padding: "3rem", textAlign: "center", color: "var(--adm-muted)", background: "var(--adm-card)", borderRadius: "1rem", border: "1px solid var(--adm-border)" }}>
          {t.empty}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,360px), 1fr))", gap: "1rem" }}>
          {filtered.map((driver) => {
            const isPending  = driver.driverStatus === "pending";
            const isApproved = driver.verified || driver.driverStatus === "approved";
            const isRejected = driver.driverStatus === "rejected";
            const loading    = actionLoading === driver.id;

            return (
              <article
                key={driver.id}
                className="adm-card"
                style={{
                  padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.875rem",
                  borderLeft: isPending ? "3px solid #f59e0b" : isRejected ? "3px solid #ef4444" : isApproved ? "3px solid #10b981" : undefined,
                }}
              >
                {/* Avatar + name */}
                <div style={{ display: "flex", gap: "0.875rem", alignItems: "flex-start" }}>
                  {driver.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={driver.photoUrl} alt="" style={{ width: "3rem", height: "3rem", borderRadius: "50%", objectFit: "cover", flexShrink: 0, border: "2px solid var(--adm-accent)" }} />
                  ) : (
                    <div className="adm-avatar" style={{ width: "3rem", height: "3rem", fontSize: "1rem", flexShrink: 0, color: "var(--adm-accent)" }}>
                      {driver.fullName.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{driver.fullName}</p>
                    {driver.email && (
                      <p style={{ color: "var(--adm-muted)", fontSize: "0.78rem", marginTop: "0.1rem" }}>✉ {driver.email}</p>
                    )}
                    <p style={{ color: "var(--adm-muted)", fontSize: "0.78rem" }}>{driver.phone || "—"}</p>
                    <p style={{ color: "var(--adm-muted)", fontSize: "0.75rem" }}>
                      {[driver.carModel, driver.carNumber].filter(Boolean).join(" · ") || t.noCar}
                    </p>
                  </div>
                  {isApproved && <span className="adm-pill-green">{t.approvedLabel}</span>}
                  {isPending  && <span className="adm-pill-amber">{t.pendingLabel}</span>}
                  {isRejected && <span className="adm-pill-red">{t.rejectedLabel}</span>}
                </div>

                {/* License */}
                {driver.licenseNumber && (
                  <p style={{ fontSize: "0.8125rem", color: "var(--adm-muted)" }}>
                    {t.license}: <strong style={{ color: "var(--adm-fg)" }}>{driver.licenseNumber}</strong>
                  </p>
                )}

                {/* About */}
                {driver.about && (
                  <p style={{ fontSize: "0.8125rem", color: "var(--adm-muted)", lineHeight: 1.55, background: "var(--adm-subcard)", borderRadius: "0.625rem", padding: "0.625rem 0.875rem", border: "1px solid var(--adm-border)" }}>
                    {driver.about}
                  </p>
                )}

                {/* Rejection reason */}
                {isRejected && driver.rejectionReason && (
                  <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "0.625rem", padding: "0.625rem 0.875rem" }}>
                    <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#ef4444", marginBottom: "0.25rem" }}>{t.rejectionReason}</p>
                    <p style={{ fontSize: "0.8125rem", color: "var(--adm-fg)" }}>{driver.rejectionReason}</p>
                  </div>
                )}

                {/* Balance */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.625rem 0.875rem", background: "var(--adm-subcard)", borderRadius: "0.75rem", border: "1px solid var(--adm-border)" }}>
                  <p style={{ fontSize: "0.8125rem", color: "var(--adm-muted)" }}>{t.balance}</p>
                  <p style={{ fontWeight: 800, fontSize: "1rem" }}>{driver.balance} {t.currency}</p>
                </div>

                {/* Registered */}
                <p style={{ fontSize: "0.75rem", color: "var(--adm-muted)" }}>
                  {t.registered}: {new Date(driver.createdAt).toLocaleDateString(locale === "en" ? "en-US" : "ru-RU")}
                </p>

                {/* Action buttons */}
                {isPending && !loading && (
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    {driver.local ? (
                      <>
                        <button type="button" className="adm-btn-primary" style={{ flex: 1, fontSize: "0.8125rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem" }} onClick={() => approveLocal(driver)}>
                          <IconCheck size={15} /> {t.approve}
                        </button>
                        <button type="button" onClick={() => setRejectingDriver(driver)} style={{ flex: 1, padding: "0.5rem 1rem", borderRadius: "0.75rem", background: "rgba(239,68,68,0.1)", color: "#ef4444", fontWeight: 700, fontSize: "0.8125rem", border: "1px solid rgba(239,68,68,0.25)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem" }}>
                          <IconClose size={14} /> {t.reject}
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="adm-btn-primary" style={{ flex: 1, fontSize: "0.8125rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem" }} onClick={() => handleApproveDB(driver)}>
                          <IconCheck size={15} /> {t.approve}
                        </button>
                        <button type="button" onClick={() => setRejectingDriver(driver)} style={{ flex: 1, padding: "0.5rem 1rem", borderRadius: "0.75rem", background: "rgba(239,68,68,0.1)", color: "#ef4444", fontWeight: 700, fontSize: "0.8125rem", border: "1px solid rgba(239,68,68,0.25)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem" }}>
                          <IconClose size={14} /> {t.reject}
                        </button>
                      </>
                    )}
                  </div>
                )}

                {loading && (
                  <div style={{ textAlign: "center", color: "var(--adm-muted)", fontSize: "0.875rem", padding: "0.5rem" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: "inline-block" }}>
                      <path d="M12 3a9 9 0 0 1 9 9" strokeLinecap="round">
                        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
                      </path>
                    </svg>
                  </div>
                )}

                {/* Re-approve previously rejected */}
                {isRejected && !loading && !driver.local && (
                  <button type="button" className="adm-btn-primary" style={{ fontSize: "0.8125rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem" }} onClick={() => handleApproveDB(driver)}>
                    <IconCheck size={15} /> {t.approve}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
