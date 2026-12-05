"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminTheme, type AdminLocale } from "./AdminThemeProvider";
import { AdminLogoutButton } from "./AdminLogoutButton";
import {
  IconDashboard,
  IconDrivers,
  IconUsers,
  IconRides,
  IconFinance,
  IconSettings,
  IconClose,
  IconLogout,
} from "./AdminIcons";

type NavItem = {
  href: string;
  Icon: React.ComponentType<{ size?: number }>;
  label: Record<AdminLocale, string>;
};

const navItems: NavItem[] = [
  { href: "/admin/dashboard",           Icon: IconDashboard, label: { ru: "Дашборд",             kg: "Башкы бет",          en: "Dashboard"       } },
  { href: "/admin/driver-applications", Icon: IconDrivers,   label: { ru: "Заявки водителей",   kg: "Айдоочулардын арыздары", en: "Driver Applications" } },
  { href: "/admin/drivers",             Icon: IconDrivers,   label: { ru: "Водители",            kg: "Айдоочулар",         en: "Drivers"         } },
  { href: "/admin/users",               Icon: IconUsers,     label: { ru: "Пассажиры",           kg: "Жүргүнчүлөр",       en: "Passengers"      } },
  { href: "/admin/rides",               Icon: IconRides,     label: { ru: "Поездки",             kg: "Сапарлар",           en: "Rides"           } },
  { href: "/admin/finance",             Icon: IconFinance,   label: { ru: "Финансы",             kg: "Финансы",            en: "Finance"         } },
  { href: "/admin/settings",            Icon: IconSettings,  label: { ru: "Настройки",           kg: "Жөндөөлөр",         en: "Settings"        } },
];

const subtitleByLocale: Record<AdminLocale, string> = {
  ru: "Панель управления",
  kg: "Башкаруу панели",
  en: "Admin console",
};

const logoutLabelByLocale: Record<AdminLocale, string> = {
  ru: "Выйти",
  kg: "Чыгуу",
  en: "Sign out",
};

function SidebarContent({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const { locale } = useAdminTheme();

  return (
    <>
      {/* Brand */}
      <div style={{ padding: "1.5rem 1.25rem 1rem", borderBottom: "1px solid var(--adm-border)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p style={{ fontSize: "1.125rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              GETTIK<span style={{ color: "var(--adm-accent)" }}>.KG</span>
            </p>
            <p style={{ marginTop: "0.25rem", fontSize: "0.7rem", color: "var(--adm-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              {subtitleByLocale[locale]}
            </p>
          </div>
          {/* Mobile close */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="adm-mobile-close-btn"
            style={{
              background: "var(--adm-subcard)",
              border: "1px solid var(--adm-border)",
              borderRadius: "0.5rem",
              padding: "0.3rem",
              cursor: "pointer",
              color: "var(--adm-muted)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconClose size={16} />
          </button>
        </div>
      </div>

      {/* Nav */}
      <nav aria-label={subtitleByLocale[locale]} style={{ flex: 1, padding: "0.75rem", overflowY: "auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.125rem" }}>
          {navItems.map(({ href, Icon, label }) => {
            const isActive = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={`adm-nav-link${isActive ? " active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <span
                  className="adm-nav-icon"
                  style={{
                    background: isActive ? "rgba(99,57,249,0.15)" : "var(--adm-subcard)",
                    color: isActive ? "var(--adm-accent)" : "var(--adm-muted)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon size={18} />
                </span>
                {label[locale]}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer / logout */}
      <div style={{ padding: "1rem", borderTop: "1px solid var(--adm-border)" }}>
        <AdminLogoutButton label={logoutLabelByLocale[locale]} icon={<IconLogout size={16} />} />
        <p style={{ marginTop: "0.75rem", fontSize: "0.7rem", color: "var(--adm-muted)", lineHeight: 1.5 }}>
          GETTIK.KG © 2025
        </p>
      </div>
    </>
  );
}

export function AdminSidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  return (
    <>
      {/* Desktop */}
      <aside className="adm-sidebar" aria-label="Sidebar navigation" style={{ display: "flex", flexDirection: "column" }}>
        <SidebarContent onClose={() => {}} />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <aside
          className="adm-sidebar open"
          aria-label="Sidebar navigation"
          role="dialog"
          aria-modal="true"
          style={{ display: "flex", flexDirection: "column" }}
        >
          <SidebarContent onClose={onClose} />
        </aside>
      )}
    </>
  );
}
