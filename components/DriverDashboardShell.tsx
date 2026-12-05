"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type DriverInfo = {
  fullName: string;
  phone: string;
  balance: number;
  rating: number;
};

const navItems = [
  {
    href: "/driver/add-trip",
    label: "Добавить поездку",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="16" />
        <line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    ),
  },
  {
    href: "/driver/requests",
    label: "Заявки клиентов",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    href: "/driver/profile",
    label: "Я · Профиль водителя",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

function Sidebar({
  driver,
  onClose,
}: {
  driver: DriverInfo;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "#ffffff",
        borderRight: "1px solid #E5E7EB",
      }}
    >
      {/* Brand */}
      <div
        style={{
          padding: "1.5rem 1.25rem 1rem",
          borderBottom: "1px solid #E5E7EB",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <p
              style={{
                fontSize: "1.125rem",
                fontWeight: 800,
                letterSpacing: "-0.02em",
                lineHeight: 1.2,
                color: "#1E1B2E",
              }}
            >
              GETTIK<span style={{ color: "#7C3AED" }}>.KG</span>
            </p>
            <p
              style={{
                marginTop: "0.25rem",
                fontSize: "0.68rem",
                color: "#6B7280",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
              }}
            >
              Кабинет водителя
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="driver-mobile-close"
            aria-label="Закрыть меню"
            style={{
              background: "#F3F4F6",
              border: "1px solid #E5E7EB",
              borderRadius: "0.5rem",
              padding: "0.3rem",
              cursor: "pointer",
              color: "#6B7280",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Driver info chip */}
        <div
          style={{
            marginTop: "1rem",
            background: "linear-gradient(135deg, #EDE9FE, #F5F3FF)",
            borderRadius: "0.875rem",
            padding: "0.75rem 1rem",
            border: "1px solid #DDD6FE",
          }}
        >
          <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "#1E1B2E" }}>
            {driver.fullName}
          </p>
          <p style={{ fontSize: "0.75rem", color: "#6B7280", marginTop: "0.125rem" }}>
            {driver.phone}
          </p>
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              marginTop: "0.5rem",
            }}
          >
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 700,
                color: "#059669",
                background: "#D1FAE5",
                borderRadius: "0.375rem",
                padding: "0.125rem 0.5rem",
              }}
            >
              {driver.balance} сом
            </span>
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 700,
                color: "#7C3AED",
                background: "#EDE9FE",
                borderRadius: "0.375rem",
                padding: "0.125rem 0.5rem",
              }}
            >
              ★ {driver.rating.toFixed(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0.75rem", overflowY: "auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.125rem" }}>
          {navItems.map(({ href, label, icon }) => {
            const active =
              pathname === href || pathname.startsWith(href + "/");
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
                  transition: "all 0.15s",
                  background: active ? "#EDE9FE" : "transparent",
                  color: active ? "#7C3AED" : "#374151",
                }}
              >
                <span
                  style={{
                    width: "2rem",
                    height: "2rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "0.5rem",
                    background: active ? "rgba(124,58,237,0.15)" : "#F3F4F6",
                    color: active ? "#7C3AED" : "#6B7280",
                    flexShrink: 0,
                  }}
                >
                  {icon}
                </span>
                {label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: "1rem",
          borderTop: "1px solid #E5E7EB",
        }}
      >
        <LogoutButton />
        <Link
          href="/ru"
          style={{
            display: "block",
            marginTop: "0.5rem",
            fontSize: "0.78rem",
            color: "#9CA3AF",
            textDecoration: "none",
            textAlign: "center",
          }}
        >
          ← Вернуться на сайт
        </Link>
        <p
          style={{
            marginTop: "0.5rem",
            fontSize: "0.68rem",
            color: "#D1D5DB",
            textAlign: "center",
          }}
        >
          GETTIK.KG © 2025
        </p>
      </div>
    </div>
  );
}

function LogoutButton() {
  return (
    <form action="/api/driver/logout" method="get">
      <button
        type="submit"
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem",
          padding: "0.625rem",
          borderRadius: "0.75rem",
          background: "#F9FAFB",
          border: "1px solid #E5E7EB",
          color: "#374151",
          fontWeight: 600,
          fontSize: "0.875rem",
          cursor: "pointer",
          boxSizing: "border-box",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        Выйти
      </button>
    </form>
  );
}

function TopBar({
  title,
  onMenuOpen,
}: {
  title: string;
  onMenuOpen: () => void;
}) {
  return (
    <header
      style={{
        height: "64px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 1.5rem",
        background: "#ffffff",
        borderBottom: "1px solid #E5E7EB",
        position: "sticky",
        top: 0,
        zIndex: 20,
      }}
    >
      <button
        type="button"
        onClick={onMenuOpen}
        className="driver-menu-btn"
        aria-label="Открыть меню"
        style={{
          display: "none",
          alignItems: "center",
          justifyContent: "center",
          width: "2.5rem",
          height: "2.5rem",
          borderRadius: "0.625rem",
          background: "#F3F4F6",
          border: "1px solid #E5E7EB",
          cursor: "pointer",
          color: "#374151",
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
      <h1 style={{ fontSize: "1.125rem", fontWeight: 700, color: "#1E1B2E" }}>
        {title}
      </h1>
      <div style={{ width: "2.5rem" }} />
    </header>
  );
}

export function DriverDashboardShell({
  children,
  driver,
  pageTitle,
}: {
  children: React.ReactNode;
  driver: DriverInfo;
  pageTitle: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <style>{`
        .driver-dashboard-layout {
          display: flex;
          min-height: 100vh;
        }
        .driver-sidebar {
          width: 260px;
          flex-shrink: 0;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
        }
        .driver-main-area {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }
        .driver-content {
          flex: 1;
          padding: 1.75rem;
          overflow-y: auto;
        }
        .driver-menu-btn { display: none !important; }
        .driver-mobile-close { display: none !important; }
        .driver-mobile-overlay { display: none !important; }

        @media (max-width: 768px) {
          .driver-sidebar {
            display: none;
          }
          .driver-sidebar.mobile-open {
            display: flex;
            flex-direction: column;
            position: fixed;
            top: 0;
            left: 0;
            width: 280px;
            height: 100%;
            z-index: 50;
            overflow-y: auto;
          }
          .driver-menu-btn { display: flex !important; }
          .driver-mobile-close { display: flex !important; }
          .driver-mobile-overlay {
            display: block !important;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.5);
            z-index: 40;
          }
          .driver-content {
            padding: 1rem;
          }
        }
      `}</style>

      <div className="driver-dashboard-layout">
        {/* Desktop sidebar */}
        <aside className="driver-sidebar">
          <Sidebar driver={driver} onClose={() => {}} />
        </aside>

        {/* Mobile sidebar */}
        {mobileOpen && (
          <>
            <div
              className="driver-mobile-overlay"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <aside className="driver-sidebar mobile-open">
              <Sidebar driver={driver} onClose={() => setMobileOpen(false)} />
            </aside>
          </>
        )}

        {/* Main area */}
        <div className="driver-main-area">
          <TopBar
            title={pageTitle}
            onMenuOpen={() => setMobileOpen(true)}
          />
          <main className="driver-content">{children}</main>
        </div>
      </div>
    </>
  );
}
