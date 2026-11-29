"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";

export type AdminLocale = "ru" | "kg" | "en";
type AdminTheme = "light" | "dark";
type AppearanceValue = {
  locale: AdminLocale;
  theme: AdminTheme;
  setLocale: (locale: AdminLocale) => void;
  toggleTheme: () => void;
};

const AppearanceContext = createContext<AppearanceValue | null>(null);

export function AdminAppearanceProvider({
  children,
  initialLocale = "ru",
}: {
  children: ReactNode;
  initialLocale?: AdminLocale;
}) {
  const [locale, setLocaleState] = useState<AdminLocale>(initialLocale);
  const [theme, setTheme] = useState<AdminTheme>("light");
  const router = useRouter();

  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("gettik-theme");
      const savedLocale = localStorage.getItem("gettik-locale");
      const cookieLocale = document.cookie.match(/(?:^|; )NEXT_LOCALE=(ru|kg|en)(?:;|$)/)?.[1];
      const nextTheme = storedTheme === "dark" ? "dark" : "light";
      const savedLanguage = cookieLocale || savedLocale;
      const nextLocale: AdminLocale = savedLanguage === "kg" || savedLanguage === "en" || savedLanguage === "ru"
        ? savedLanguage
        : initialLocale;
      document.documentElement.dataset.theme = nextTheme;
      const syncPreferences = window.setTimeout(() => {
        setTheme(nextTheme);
        setLocaleState(nextLocale);
      }, 0);
      return () => window.clearTimeout(syncPreferences);
    } catch {
      document.documentElement.dataset.theme = "light";
    }
  }, [initialLocale]);

  function setLocale(nextLocale: AdminLocale) {
    setLocaleState(nextLocale);
    try {
      localStorage.setItem("gettik-locale", nextLocale);
      document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Keep the selection for this page even when browser storage is unavailable.
    }
    router.refresh();
  }

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem("gettik-theme", nextTheme);
      document.dispatchEvent(new Event("gettik-theme-change"));
    } catch {
      // The in-page theme still updates if storage is unavailable.
    }
  }

  return (
    <AppearanceContext.Provider value={{ locale, theme, setLocale, toggleTheme }}>
      <div className="admin-theme min-h-screen" data-admin-theme={theme}>
        {children}
      </div>
    </AppearanceContext.Provider>
  );
}

export function useAdminAppearance() {
  const value = useContext(AppearanceContext);
  if (!value) throw new Error("useAdminAppearance must be used inside AdminAppearanceProvider");
  return value;
}

const labels = {
  ru: { home: "GETTIK", section: "Панель управления", dashboard: "Дашборд", drivers: "Заявки водителей", people: "История людей", trips: "Поездки и билеты", themeLight: "Светлая тема", themeDark: "Тёмная тема", logout: "Выйти", menu: "Открыть меню" },
  kg: { home: "GETTIK", section: "Башкаруу панели", dashboard: "Башкы бет", drivers: "Айдоочулардын арыздары", people: "Катталгандар тарыхы", trips: "Сапарлар жана билеттер", themeLight: "Жарык тема", themeDark: "Караңгы тема", logout: "Чыгуу", menu: "Менюну ачуу" },
  en: { home: "GETTIK", section: "Admin console", dashboard: "Dashboard", drivers: "Driver applications", people: "People history", trips: "Trips & tickets", themeLight: "Light theme", themeDark: "Dark theme", logout: "Sign out", menu: "Open menu" },
} satisfies Record<AdminLocale, Record<string, string>>;

export type AdminSection = "dashboard" | "drivers" | "people" | "trips";

export function AdminShell({
  children,
  activeSection = "dashboard",
}: {
  children: ReactNode;
  activeSection?: AdminSection;
}) {
  const { locale } = useAdminAppearance();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const text = labels[locale];
  const links = [
    { section: "dashboard" as const, label: text.dashboard },
    { section: "drivers" as const, label: text.drivers },
    { section: "people" as const, label: text.people },
    { section: "trips" as const, label: text.trips },
  ];

  function openSection(section: AdminSection) {
    setMobileOpen(false);
    if (section !== activeSection) {
      router.push(`/admin/dashboard?section=${section}`, { scroll: true });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const sidebar = (
    <>
      <div className="admin-brand px-5 pb-5 pt-6">
        <p className="text-lg font-extrabold tracking-tight">GETTIK<span className="text-violet-600">.KG</span></p>
        <p className="mt-1 text-xs admin-muted">{text.section}</p>
      </div>
      <nav aria-label={text.section} className="space-y-1 px-3">
        {links.map(({ section, label }, index) => (
          <button key={section} type="button" onClick={() => openSection(section)} aria-current={activeSection === section ? "page" : undefined} className={`admin-sidebar-link flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${activeSection === section ? "admin-sidebar-active" : ""}`}>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-xs font-extrabold text-violet-800">{String(index + 1).padStart(2, "0")}</span>
            {label}
          </button>
        ))}
      </nav>
      <div className="admin-sidebar-footer mt-auto p-4">
        <p className="text-xs leading-5 admin-muted">GETTIK.KG<br />{text.section}</p>
      </div>
    </>
  );

  return (
    <div className="admin-layout min-h-screen md:flex">
      <aside className="admin-sidebar hidden w-64 shrink-0 flex-col border-r p-3 md:flex">{sidebar}</aside>
      <div className="min-w-0 flex-1">
        <header className="admin-topbar sticky top-0 z-20 min-h-16 border-b px-4 py-3 shadow-sm sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label={text.menu} className="admin-mobile-menu rounded-xl border px-3 py-2 text-sm font-bold md:hidden">☰</button>
            <div className="md:hidden">
              <p className="font-extrabold">{text.home}<span className="text-violet-600">.KG</span></p>
              <p className="text-[11px] admin-muted">{text.section}</p>
            </div>
            <p className="hidden text-sm font-semibold admin-muted md:block">{text.section}</p>
          </div>
          <div className="flex basis-full flex-wrap items-center justify-end gap-2 sm:basis-auto sm:flex-nowrap">
            <AppearanceControls />
            <AdminLogoutButton label={text.logout} />
          </div>
          </div>
        </header>
        <main className="admin-content min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label={text.section}>
          <button type="button" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-black/40" aria-label="Close menu" />
          <aside className="admin-sidebar relative z-10 flex w-[min(19rem,85vw)] flex-col border-r p-3 shadow-2xl">{sidebar}</aside>
        </div>
      )}
    </div>
  );
}

export function AppearanceControls() {
  const { locale, theme, setLocale, toggleTheme } = useAdminAppearance();
  const themeLabel = theme === "dark" ? labels[locale].themeLight : labels[locale].themeDark;
  return (
    <div className="flex items-center gap-1.5">
      <div className="admin-language-switch flex rounded-xl border p-1" aria-label="Language">
        {([ ["kg", "КЫР"], ["ru", "РУС"], ["en", "ENG"] ] as const).map(([value, label]) => (
          <button key={value} type="button" onClick={() => setLocale(value)} aria-pressed={locale === value} className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${locale === value ? "bg-violet-700 text-white shadow-sm" : "admin-muted hover:bg-violet-50"}`}>{label}</button>
        ))}
      </div>
      <button type="button" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel} className="admin-theme-toggle rounded-xl border px-2.5 py-2 text-sm font-semibold">{theme === "dark" ? "☀" : "☾"}</button>
    </div>
  );
}
