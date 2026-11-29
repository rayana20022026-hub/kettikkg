"use client";
import { usePathname } from "next/navigation";
import { useAdminTheme, type AdminLocale } from "./AdminThemeProvider";
import { IconSun, IconMoon, IconMenu } from "./AdminIcons";

const breadcrumbMap: Record<string, Record<AdminLocale, string>> = {
  "/admin/dashboard": { ru: "Дашборд",    kg: "Башкы бет",     en: "Dashboard"  },
  "/admin/drivers":   { ru: "Водители",   kg: "Айдоочулар",    en: "Drivers"    },
  "/admin/users":     { ru: "Пассажиры",  kg: "Жүргүнчүлөр",  en: "Passengers" },
  "/admin/rides":     { ru: "Поездки",    kg: "Сапарлар",      en: "Rides"      },
  "/admin/finance":   { ru: "Финансы",    kg: "Финансы",       en: "Finance"    },
  "/admin/settings":  { ru: "Настройки",  kg: "Жөндөөлөр",    en: "Settings"   },
};

const panelLabel: Record<AdminLocale, string> = {
  ru: "Панель управления",
  kg: "Башкаруу панели",
  en: "Admin console",
};

const themeLabels: Record<AdminLocale, { light: string; dark: string }> = {
  ru: { light: "Светлая", dark: "Тёмная" },
  kg: { light: "Жарык",  dark: "Күңүрт" },
  en: { light: "Light",  dark: "Dark"   },
};

const btnBase: React.CSSProperties = {
  background: "var(--adm-subcard)",
  border: "1px solid var(--adm-border)",
  borderRadius: "0.75rem",
  padding: "0.375rem 0.625rem",
  cursor: "pointer",
  color: "var(--adm-fg)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "border-color 0.2s ease",
};

export function AdminHeader({ onMenuOpen }: { onMenuOpen: () => void }) {
  const pathname = usePathname();
  const { locale, theme, setLocale, toggleTheme } = useAdminTheme();

  const matchedKey = Object.keys(breadcrumbMap).find(
    (key) => pathname === key || pathname.startsWith(key + "/")
  );
  const pageTitle = matchedKey ? breadcrumbMap[matchedKey][locale] : panelLabel[locale];
  const themeLabel = theme === "dark" ? themeLabels[locale].light : themeLabels[locale].dark;

  return (
    <header className="adm-topbar" style={{ justifyContent: "space-between" }}>
      {/* Left: hamburger + breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
        <button
          type="button"
          onClick={onMenuOpen}
          aria-label="Open menu"
          className="adm-hamburger"
          style={{ ...btnBase, flexShrink: 0 }}
        >
          <IconMenu size={20} />
        </button>
        <div>
          <p style={{ fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--adm-muted)" }}>
            GETTIK.KG
          </p>
          <p style={{ fontSize: "0.9375rem", fontWeight: 700, color: "var(--adm-fg)", lineHeight: 1.3 }}>
            {pageTitle}
          </p>
        </div>
      </div>

      {/* Right: language switcher + theme toggle */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
        {/* Language switcher */}
        <div
          style={{ display: "flex", background: "var(--adm-subcard)", border: "1px solid var(--adm-border)", borderRadius: "0.75rem", padding: "0.25rem", gap: "0.125rem" }}
          aria-label="Language"
        >
          {([ ["kg", "КЫР"], ["ru", "РУС"], ["en", "ENG"] ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setLocale(value)}
              aria-pressed={locale === value}
              style={{
                borderRadius: "0.5rem",
                padding: "0.3125rem 0.625rem",
                fontSize: "0.6875rem",
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
                transition: "background 0.15s ease, color 0.15s ease",
                background: locale === value ? "var(--adm-accent)" : "transparent",
                color: locale === value ? "#fff" : "var(--adm-muted)",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Theme toggle — SVG icon */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={themeLabel}
          title={themeLabel}
          style={btnBase}
        >
          {theme === "dark" ? <IconSun size={18} /> : <IconMoon size={18} />}
        </button>
      </div>
    </header>
  );
}
