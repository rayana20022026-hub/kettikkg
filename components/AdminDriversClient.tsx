"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminTheme, type AdminLocale } from "./AdminThemeProvider";
import { verifyDriver, rejectDriver, addDriverBalance } from "@/lib/actions/admin";
import { IconDocument, IconCheck, IconClose } from "./AdminIcons";

type Driver = {
  id: string;
  fullName: string;
  phone: string;
  carModel: string | null;
  carNumber: string | null;
  licenseNumber: string | null;
  verified: boolean;
  driverStatus: string; // "none" | "pending" | "approved" | "rejected"
  rejectionReason: string | null;
  balance: number;
  createdAt: string;
  about: string | null;
  local?: boolean;
  role?: string;
  photoUrl?: string | null;
  documentData?: string | null;
  documentName?: string | null;
};

type DriverDocuments = Record<
  string,
  { about?: string; photoUrl?: string; documentData?: string; documentName?: string }
>;

type FilterTab = "all" | "pending" | "approved" | "rejected";

const copy: Record<AdminLocale, Record<string, string>> = {
  ru: {
    title: "Водители",
    subtitle: "Управление заявками и водителями платформы",
    all: "Все",
    pending: "На проверке",
    approved: "Одобрены",
    rejected: "Отклонены",
    search: "Поиск по имени или телефону...",
    empty: "Водители не найдены",
    noCar: "Данные авто не указаны",
    noLicense: "Удостоверение не указано",
    balance: "Баланс",
    approve: "Одобрить",
    approvedLabel: "Одобрен",
    reject: "Отклонить",
    rejectedLabel: "Отклонён",
    document: "Документ",
    registered: "Зарегистрирован",
    currency: "сом",
    about: "О себе",
    license: "Удостоверение",
    reasonPlaceholder: "Причина отказа (необязательно)",
    confirmReject: "Подтвердить отказ",
    cancel: "Отмена",
    rejectTitle: "Отклонить заявку",
    rejectionReason: "Причина отказа",
  },
  kg: {
    title: "Айдоочулар",
    subtitle: "Платформанын арыздарын жана айдоочуларын башкаруу",
    all: "Баары",
    pending: "Текшерүүдө",
    approved: "Бекитилгендер",
    rejected: "Четке кагылгандар",
    search: "Аты же телефону боюнча издөө...",
    empty: "Айдоочулар табылган жок",
    noCar: "Унаа маалыматы жок",
    noLicense: "Күбөлүк көрсөтүлгөн эмес",
    balance: "Баланс",
    approve: "Бекитүү",
    approvedLabel: "Бекитилди",
    reject: "Четке кагуу",
    rejectedLabel: "Четке кагылды",
    document: "Документ",
    registered: "Катталган",
    currency: "сом",
    about: "Өзү жөнүндө",
    license: "Күбөлүк",
    reasonPlaceholder: "Четке кагуу себеби (кошумча)",
    confirmReject: "Четке кагууну ырастоо",
    cancel: "Артка",
    rejectTitle: "Арызды четке кагуу",
    rejectionReason: "Себеби",
  },
  en: {
    title: "Drivers",
    subtitle: "Platform driver applications and management",
    all: "All",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    search: "Search by name or phone...",
    empty: "No drivers found",
    noCar: "No vehicle info",
    noLicense: "License not provided",
    balance: "Balance",
    approve: "Approve",
    approvedLabel: "Approved",
    reject: "Reject",
    rejectedLabel: "Rejected",
    document: "Document",
    registered: "Registered",
    currency: "KGS",
    about: "About",
    license: "License",
    reasonPlaceholder: "Rejection reason (optional)",
    confirmReject: "Confirm rejection",
    cancel: "Cancel",
    rejectTitle: "Reject application",
    rejectionReason: "Reason",
  },
};

// Modal for rejection reason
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
      <div
        style={{
          position: "relative", zIndex: 1,
          background: "var(--adm-card)", border: "1px solid var(--adm-border)",
          borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: "420px",
          boxShadow: "0 24px 64px rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2 style={{ fontSize: "1.125rem", fontWeight: 700 }}>{t.rejectTitle}</h2>
          <button type="button" onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--adm-muted)", display: "flex" }}>
            <IconClose size={20} />
          </button>
        </div>
        <p style={{ fontSize: "0.9rem", color: "var(--adm-muted)", marginBottom: "1rem" }}>
          {driver.fullName} · {driver.phone}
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
          <button
            type="button"
            className="adm-btn-ghost"
            style={{ flex: 1 }}
            onClick={onClose}
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={() => onConfirm(reason)}
            style={{
              flex: 1,
              padding: "0.5rem 1rem",
              borderRadius: "0.75rem",
              background: "linear-gradient(135deg, #DC2626, #B91C1C)",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.875rem",
              border: "none",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(220,38,38,0.25)",
            }}
          >
            {t.confirmReject}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminDriversClient({ drivers: dbDrivers }: { drivers: Driver[] }) {
  const { locale } = useAdminTheme();
  const router = useRouter();
  const t = copy[locale];
  const [filter, setFilter] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");
  const [allDrivers, setAllDrivers] = useState<Driver[]>(dbDrivers);
  const [rejectingDriver, setRejectingDriver] = useState<Driver | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null); // driverId

  const loadLocalDrivers = useCallback(() => {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as Array<Record<string, unknown>>;
      const documents = JSON.parse(localStorage.getItem("gettik-driver-documents") || "{}") as DriverDocuments;
      const dbPhones = new Set(dbDrivers.map((d) => d.phone));
      const localDrivers: Driver[] = users
        .filter((u) => String(u.role) === "DRIVER" && !dbPhones.has(String(u.phone)))
        .map((u) => ({
          id: String(u.id || u.phone || Math.random()),
          fullName: String(u.fullName || "Driver"),
          phone: String(u.phone || ""),
          carModel: u.carModel ? String(u.carModel) : null,
          carNumber: u.carNumber ? String(u.carNumber) : null,
          licenseNumber: u.licenseNumber ? String(u.licenseNumber) : null,
          verified: Boolean(u.verified),
          driverStatus: String(u.driverStatus || (u.verified ? "approved" : "pending")),
          rejectionReason: u.rejectionReason ? String(u.rejectionReason) : null,
          balance: Number(u.balance ?? 0),
          createdAt: String(u.createdAt || new Date().toISOString()),
          about: u.about ? String(u.about) : null,
          local: true,
          ...documents[String(u.phone || "")],
        }));
      const dbWithDocs = dbDrivers.map((d) => ({
        ...d,
        ...documents[d.phone || ""],
      }));
      setAllDrivers([...dbWithDocs, ...localDrivers]);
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
        String(u.role) === "DRIVER" && u.phone === driver.phone
          ? { ...u, verified: true, driverStatus: "approved" }
          : u
      );
      localStorage.setItem("gettik-users", JSON.stringify(updated));
      const session = JSON.parse(localStorage.getItem("gettik-session") || "null") as Record<string, unknown> | null;
      if (session?.phone === driver.phone) {
        localStorage.setItem("gettik-session", JSON.stringify({ ...session, verified: true, driverStatus: "approved" }));
      }
      window.dispatchEvent(new Event("gettik-session-change"));
      loadLocalDrivers();
    } catch { /* storage unavailable */ }
  }

  function rejectLocal(driver: Driver, reason: string) {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as Array<Record<string, unknown>>;
      const updated = users.map((u) =>
        String(u.role) === "DRIVER" && u.phone === driver.phone
          ? { ...u, verified: false, driverStatus: "rejected", rejectionReason: reason || null }
          : u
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

  const pendingCount = allDrivers.filter((d) => d.driverStatus === "pending" || (!d.verified && d.driverStatus === "none")).length;

  const filtered = allDrivers.filter((d) => {
    if (filter === "pending" && d.driverStatus !== "pending") return false;
    if (filter === "approved" && !d.verified) return false;
    if (filter === "rejected" && d.driverStatus !== "rejected") return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        d.fullName.toLowerCase().includes(q) ||
        d.phone.toLowerCase().includes(q) ||
        (d.carModel || "").toLowerCase().includes(q) ||
        (d.carNumber || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const tabs: { key: FilterTab; label: string; count?: number }[] = [
    { key: "all", label: t.all, count: allDrivers.length },
    { key: "pending", label: t.pending, count: pendingCount },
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
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, letterSpacing: "-0.02em" }}>{t.title}</h1>
        <p style={{ color: "var(--adm-muted)", fontSize: "0.875rem", marginTop: "0.25rem" }}>{t.subtitle}</p>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem", alignItems: "center" }}>
        <div style={{ display: "flex", gap: "0.25rem", background: "var(--adm-card)", border: "1px solid var(--adm-border)", borderRadius: "0.875rem", padding: "0.3rem" }}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              style={{
                borderRadius: "0.625rem",
                padding: "0.4rem 0.875rem",
                fontSize: "0.8125rem",
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
                transition: "background 0.15s ease, color 0.15s ease",
                background: filter === tab.key ? "var(--adm-accent)" : "transparent",
                color: filter === tab.key ? "#fff" : "var(--adm-muted)",
                display: "flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              {tab.label}
              {typeof tab.count === "number" && tab.count > 0 && (
                <span style={{
                  background: filter === tab.key ? "rgba(255,255,255,0.3)" : "var(--adm-subcard)",
                  borderRadius: "999px",
                  padding: "0 6px",
                  fontSize: "0.7rem",
                  minWidth: "1.1rem",
                  textAlign: "center",
                }}>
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

      {/* Driver cards */}
      {filtered.length === 0 ? (
        <div style={{ padding: "2.5rem", textAlign: "center", color: "var(--adm-muted)", background: "var(--adm-card)", borderRadius: "1rem", border: "1px solid var(--adm-border)" }}>
          {t.empty}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,340px), 1fr))", gap: "1rem" }}>
          {filtered.map((driver) => {
            const isPending = driver.driverStatus === "pending";
            const isRejected = driver.driverStatus === "rejected";
            const isApproved = driver.verified || driver.driverStatus === "approved";
            const loading = actionLoading === driver.id;

            return (
              <article
                key={driver.id}
                className="adm-card"
                style={{
                  padding: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.875rem",
                  borderLeft: isPending ? "3px solid #f59e0b" : isRejected ? "3px solid #ef4444" : isApproved ? "3px solid #10b981" : undefined,
                }}
              >
                {/* Avatar + info */}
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
                    <p style={{ color: "var(--adm-muted)", fontSize: "0.8125rem", marginTop: "0.125rem" }}>{driver.phone}</p>
                    <p style={{ color: "var(--adm-muted)", fontSize: "0.75rem", marginTop: "0.125rem" }}>
                      {[driver.carModel, driver.carNumber].filter(Boolean).join(" · ") || t.noCar}
                    </p>
                  </div>
                  {isApproved && <span className="adm-pill-green">{t.approvedLabel}</span>}
                  {isPending && <span className="adm-pill-amber">{t.pending}</span>}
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

                {/* Doc link */}
                {driver.documentData && (
                  <a href={driver.documentData} download={driver.documentName || "document"} target="_blank" rel="noreferrer"
                    style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--adm-accent)", textDecoration: "underline", textUnderlineOffset: "2px", display: "flex", alignItems: "center", gap: "0.375rem" }}>
                    <IconDocument size={14} /> {t.document}: {driver.documentName || "passport"}
                  </a>
                )}

                {/* Registered */}
                <p style={{ fontSize: "0.75rem", color: "var(--adm-muted)" }}>
                  {t.registered}: {new Date(driver.createdAt).toLocaleDateString(locale === "en" ? "en-US" : locale === "kg" ? "ky-KG" : "ru-RU")}
                </p>

                {/* Actions — pending */}
                {isPending && !loading && (
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    {driver.local ? (
                      <>
                        <button type="button" className="adm-btn-primary" style={{ flex: 1, fontSize: "0.8125rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem" }} onClick={() => approveLocal(driver)}>
                          <IconCheck size={15} /> {t.approve}
                        </button>
                        <button type="button" onClick={() => setRejectingDriver(driver)}
                          style={{ flex: 1, padding: "0.5rem 1rem", borderRadius: "0.75rem", background: "rgba(239,68,68,0.1)", color: "#ef4444", fontWeight: 700, fontSize: "0.8125rem", border: "1px solid rgba(239,68,68,0.25)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem" }}>
                          <IconClose size={14} /> {t.reject}
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="adm-btn-primary" style={{ flex: 1, fontSize: "0.8125rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem" }} onClick={() => handleApproveDB(driver)}>
                          <IconCheck size={15} /> {t.approve}
                        </button>
                        <button type="button" onClick={() => setRejectingDriver(driver)}
                          style={{ flex: 1, padding: "0.5rem 1rem", borderRadius: "0.75rem", background: "rgba(239,68,68,0.1)", color: "#ef4444", fontWeight: 700, fontSize: "0.8125rem", border: "1px solid rgba(239,68,68,0.25)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem" }}>
                          <IconClose size={14} /> {t.reject}
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* Loading state */}
                {loading && (
                  <div style={{ textAlign: "center", color: "var(--adm-muted)", fontSize: "0.875rem", padding: "0.5rem" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: "inline-block" }}>
                      <path d="M12 3a9 9 0 0 1 9 9" strokeLinecap="round">
                        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
                      </path>
                    </svg>
                  </div>
                )}

                {/* Balance top-up for approved */}
                {isApproved && !driver.local && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {[500, 1000].map((amount) => (
                      <form key={amount} action={async (formData) => { await addDriverBalance(formData); router.refresh(); }}>
                        <input type="hidden" name="driverId" value={driver.id} />
                        <input type="hidden" name="amount" value={amount} />
                        <button type="submit" className="adm-btn-ghost" style={{ padding: "0.5rem 0.75rem", fontSize: "0.75rem" }}>+{amount}</button>
                      </form>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
