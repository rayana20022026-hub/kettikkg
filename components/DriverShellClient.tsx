"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type DriverInfo = {
  fullName: string;
  phone:    string;
  balance:  number;
  rating:   number;
  verified: boolean;
};

// i18n labels for the 3 nav items + UI strings
const i18n = {
  ru: {
    brand:     "Кабинет водителя",
    addTrip:   "Добавить поездку",
    requests:  "Заявки клиентов",
    profile:   "Я",
    balance:   "Баланс",
    currency:  "сом",
    rating:    "Рейтинг",
    backSite:  "← На сайт",
    logout:    "Выйти",
    verified:  "✓ Проверенный водитель",
  },
  kg: {
    brand:     "Айдоочу кабинети",
    addTrip:   "Сапар кошуу",
    requests:  "Кардарлардын өтүнүчтөрү",
    profile:   "Мен",
    balance:   "Баланс",
    currency:  "сом",
    rating:    "Рейтинг",
    backSite:  "← Сайтка",
    logout:    "Чыгуу",
    verified:  "✓ Текшерилген айдоочу",
  },
  en: {
    brand:     "Driver Dashboard",
    addTrip:   "Add trip",
    requests:  "Client requests",
    profile:   "Me",
    balance:   "Balance",
    currency:  "KGS",
    rating:    "Rating",
    backSite:  "← Back to site",
    logout:    "Sign out",
    verified:  "✓ Verified driver",
  },
} as const;
type Lang = keyof typeof i18n;

function NavIcon({ type }: { type: "plus" | "users" | "user" }) {
  if (type === "plus") return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
  if (type === "users") return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function Sidebar({
  lang,
  driver,
  onClose,
}: {
  lang: string;
  driver: DriverInfo;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const t = i18n[(lang as Lang) in i18n ? (lang as Lang) : "ru"];

  const navItems = [
    { href: `/${lang}/driver/requests`, label: t.requests, icon: "users" as const },
    { href: `/${lang}/driver/add-trip`, label: t.addTrip,  icon: "plus"  as const },
    { href: `/${lang}/driver/profile`,  label: t.profile,  icon: "user"  as const },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#fff", borderRight: "1px solid #E5E7EB" }}>
      {/* Brand */}
      <div style={{ padding: "1.5rem 1.25rem 1rem", borderBottom: "1px solid #E5E7EB" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ fontSize: "1.125rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.2, color: "#1E1B2E" }}>
              GETTIK<span style={{ color: "#7C3AED" }}>.KG</span>
            </p>
            <p style={{ marginTop: "0.25rem", fontSize: "0.68rem", color: "#6B7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              {t.brand}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="driver-mobile-close"
            aria-label="Закрыть меню"
            style={{ background: "#F3F4F6", border: "1px solid #E5E7EB", borderRadius: "0.5rem", padding: "0.3rem", cursor: "pointer", color: "#6B7280", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Driver chip */}
        <div style={{ marginTop: "1rem", background: "linear-gradient(135deg,#EDE9FE,#F5F3FF)", borderRadius: "0.875rem", padding: "0.75rem 1rem", border: "1px solid #DDD6FE" }}>
          <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "#1E1B2E" }}>{driver.fullName}</p>
          <p style={{ fontSize: "0.75rem", color: "#6B7280", marginTop: "0.125rem" }}>{driver.phone}</p>
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#059669", background: "#D1FAE5", borderRadius: "0.375rem", padding: "0.125rem 0.5rem" }}>
              {driver.balance} {t.currency}
            </span>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#7C3AED", background: "#EDE9FE", borderRadius: "0.375rem", padding: "0.125rem 0.5rem" }}>
              ★ {driver.rating.toFixed(1)}
            </span>
            {driver.verified && (
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#059669", background: "#DCFCE7", borderRadius: "0.375rem", padding: "0.125rem 0.5rem" }}>
                {t.verified}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0.75rem", overflowY: "auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.125rem" }}>
          {navItems.map(({ href, label, icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  borderRadius: "0.75rem",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  textDecoration: "none",
                  background: active ? "#EDE9FE" : "transparent",
                  color: active ? "#7C3AED" : "#374151",
                  transition: "background 0.15s",
                }}
              >
                <span style={{ width: "2rem", height: "2rem", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "0.5rem", background: active ? "rgba(124,58,237,0.15)" : "#F3F4F6", color: active ? "#7C3AED" : "#6B7280", flexShrink: 0 }}>
                  <NavIcon type={icon} />
                </span>
                {label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div style={{ padding: "1rem", borderTop: "1px solid #E5E7EB", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <form action="/api/driver/logout" method="get">
          <button
            type="submit"
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "0.625rem", borderRadius: "0.75rem", background: "#F9FAFB", border: "1px solid #E5E7EB", color: "#374151", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", boxSizing: "border-box" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            {t.logout}
          </button>
        </form>
        <Link href={`/${lang}`} style={{ display: "block", textAlign: "center", fontSize: "0.78rem", color: "#9CA3AF", textDecoration: "none" }}>
          {t.backSite}
        </Link>
        <p style={{ textAlign: "center", fontSize: "0.68rem", color: "#D1D5DB" }}>GETTIK.KG © 2025</p>
      </div>
    </div>
  );
}

function TopBar({ title, onMenuOpen }: { title: string; onMenuOpen: () => void }) {
  return (
    <header style={{ height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 1.5rem", background: "#fff", borderBottom: "1px solid #E5E7EB", position: "sticky", top: 0, zIndex: 20 }}>
      <button
        type="button"
        onClick={onMenuOpen}
        className="driver-menu-btn"
        aria-label="Открыть меню"
        style={{ display: "none", alignItems: "center", justifyContent: "center", width: "2.5rem", height: "2.5rem", borderRadius: "0.625rem", background: "#F3F4F6", border: "1px solid #E5E7EB", cursor: "pointer", color: "#374151" }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
      <h1 style={{ fontSize: "1.125rem", fontWeight: 700, color: "#1E1B2E", margin: 0 }}>{title}</h1>
      <div style={{ width: "2.5rem" }} />
    </header>
  );
}

export function DriverShellClient({
  lang,
  driver,
  children,
}: {
  lang:     string;
  driver:   DriverInfo;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  // Derive page title from current path
  const t = i18n[(lang as Lang) in i18n ? (lang as Lang) : "ru"];
  let pageTitle: string = t.requests;
  if (pathname.includes("/add-trip")) pageTitle = t.addTrip;
  else if (pathname.includes("/profile")) pageTitle = t.profile;

  return (
    <>
      <style>{`
        .driver-layout { display: flex; min-height: calc(100vh - 68px); }
        .driver-sidebar-wrap { width: 260px; flex-shrink: 0; position: sticky; top: 68px; height: calc(100vh - 68px); overflow-y: auto; }
        .driver-main-area { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .driver-content { flex: 1; padding: 1.75rem; overflow-y: auto; }
        .driver-menu-btn { display: none !important; }
        .driver-mobile-close { display: none !important; }
        @media (max-width: 768px) {
          .driver-sidebar-wrap { display: none; }
          .driver-sidebar-wrap.mobile-open { display: flex; flex-direction: column; position: fixed; top: 0; left: 0; width: 280px; height: 100%; z-index: 50; overflow-y: auto; }
          .driver-menu-btn { display: flex !important; }
          .driver-mobile-close { display: flex !important; }
          .driver-content { padding: 1rem; }
        }
      `}</style>

      <div className="driver-layout">
        {/* Desktop sidebar */}
        <aside className="driver-sidebar-wrap">
          <Sidebar lang={lang} driver={driver} onClose={() => {}} />
        </aside>

        {/* Mobile sidebar */}
        {mobileOpen && (
          <>
            <div
              style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 40 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <aside className="driver-sidebar-wrap mobile-open">
              <Sidebar lang={lang} driver={driver} onClose={() => setMobileOpen(false)} />
            </aside>
          </>
        )}

        {/* Main area */}
        <div className="driver-main-area">
          <TopBar title={pageTitle} onMenuOpen={() => setMobileOpen(true)} />
          <main className="driver-content">{children}</main>
        </div>
      </div>
    </>
  );
}
