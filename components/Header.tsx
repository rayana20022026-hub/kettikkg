"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { IconClose, IconMenu } from "./icons";
import { Logo } from "./Logo";
import { useLocale } from "./LocaleProvider";
import type { Locale } from "@/app/[lang]/dictionaries-shared";
import { logout } from "@/lib/actions/auth";

const localeSwitcher: { locale: Locale; label: string }[] = [
  { locale: "kg", label: "КЫР" },
  { locale: "ru", label: "РУС" },
  { locale: "en", label: "ENG" },
];

export type UserInfo = {
  role: "PASSENGER" | "DRIVER";
  fullName: string;
  balance: number;
} | null;

const labels = {
  kg: { home: "Башкы бет", trips: "Сапарлар", route: "Маршрут", about: "Биз жөнүндө", profile: "Профиль", signIn: "Кирүү / Катталуу", signOut: "Чыгуу", driver: "Айдоочу", passenger: "Жүргүнчү", theme: "Теманы өзгөртүү", menu: "Меню", closeMenu: "Менюну жабуу", languages: "Тил тандоо" },
  ru: { home: "Главная", trips: "Поездки", route: "Маршрут", about: "О нас", profile: "Профиль", signIn: "Войти / Регистрация", signOut: "Выйти", driver: "Водитель", passenger: "Пассажир", theme: "Сменить тему", menu: "Меню", closeMenu: "Закрыть меню", languages: "Выбор языка" },
  en: { home: "Home", trips: "Trips", route: "Route", about: "About us", profile: "Profile", signIn: "Sign in / Register", signOut: "Sign out", driver: "Driver", passenger: "Passenger", theme: "Change theme", menu: "Menu", closeMenu: "Close menu", languages: "Choose language" },
};

function subscribeTheme(onChange: () => void) {
  document.addEventListener("gettik-theme-change", onChange);
  return () => document.removeEventListener("gettik-theme-change", onChange);
}

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribeSession(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("gettik-session-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("gettik-session-change", onChange);
  };
}

function getSessionSnapshot() {
  return localStorage.getItem("gettik-session") || "";
}

function persistLocale(locale: Locale) {
  document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; SameSite=Lax`;
}

export function Header({ user = null }: { user?: UserInfo }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = labels[locale];
  const [open, setOpen] = useState(false);
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => "light");
  const sessionSnapshot = useSyncExternalStore(subscribeSession, getSessionSnapshot, () => "");
  const [, startTransition] = useTransition();

  let localUser: UserInfo = null;
  try {
    const saved = JSON.parse(sessionSnapshot || "null") as
      | { role?: "PASSENGER" | "DRIVER"; fullName?: string; balance?: number }
      | null;
    localUser = saved?.role
      ? { role: saved.role, fullName: saved.fullName || t.passenger, balance: saved.balance ?? 1000 }
      : null;
  } catch {
    localUser = null;
  }

  const effectiveUser = user ?? localUser;
  const links = [
    { href: `/${locale}`, label: t.home },
    { href: `/${locale}/trips`, label: t.trips },
    { href: `/${locale}/map`, label: t.route },
    { href: `/${locale}/about`, label: t.about },
  ];
  if (effectiveUser?.role === "PASSENGER") {
    links.push(
      { href: `/${locale}/my-tickets`, label: locale === "kg" ? "Менин билеттерим" : locale === "ru" ? "Мои билеты" : "My tickets" },
    );
  }
  if (effectiveUser?.role === "DRIVER") {
    links.push(
      { href: `/${locale}/create-trip`, label: locale === "kg" ? "Сапар кошуу" : locale === "ru" ? "Добавить поездку" : "Create trip" },
      { href: `/${locale}/driver-trips`, label: locale === "kg" ? "Менин сапарларым" : locale === "ru" ? "Мои поездки" : "My trips" },
    );
  }

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("gettik-theme", next);
    document.dispatchEvent(new Event("gettik-theme-change"));
  }

  function switchLocale(nextLocale: Locale) {
    persistLocale(nextLocale);
    localStorage.setItem("gettik-locale", nextLocale);
    const nextPath = pathname.replace(/^\/(kg|ru|en)(?=\/|$)/, `/${nextLocale}`);
    router.push(nextPath);
    setOpen(false);
  }

  function handleLogout() {
    startTransition(async () => {
      localStorage.removeItem("gettik-session");
      window.dispatchEvent(new Event("gettik-session-change"));
      await logout(locale);
    });
  }

  const themeButton = (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-lg transition hover:-translate-y-0.5 hover:shadow-md"
      aria-label={t.theme}
      title={t.theme}
    >
      <span aria-hidden="true">{theme === "light" ? "🌙" : "☀️"}</span>
    </button>
  );
  const localeButtons = (
    <div className="flex items-center gap-0.5 rounded-full border border-[var(--border)] bg-[var(--soft)] p-1" aria-label={t.languages}>
      {localeSwitcher.map((item) => (
        <button
          key={item.locale}
          type="button"
          onClick={() => switchLocale(item.locale)}
          aria-current={item.locale === locale ? "true" : undefined}
          className={`rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
            item.locale === locale
              ? "bg-[var(--card)] text-[#6D28D9] shadow-sm"
              : "text-[var(--muted)] hover:text-[var(--foreground)]"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  return (
    <header className="site-header sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header)] backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a href={`/${locale}`} className="flex shrink-0 items-center gap-2.5" aria-label="GETTIK.KG home">
          <Logo className="h-9 w-9" />
          <span className="text-lg font-bold tracking-tight text-[var(--foreground)]">
            GETTIK<span className="text-[#7C3AED]">.KG</span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label={t.menu}>
          {links.map((item) => {
            const active = pathname === item.href || (item.href !== `/${locale}` && pathname.startsWith(`${item.href}/`));
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[var(--soft)] text-[#6D28D9] shadow-sm"
                    : "text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--foreground)]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {localeButtons}
          {themeButton}
          {effectiveUser ? (
            <>
              {effectiveUser.role === "DRIVER" && (
                <span className="rounded-xl bg-[#0D9488]/10 px-3 py-2 text-xs font-bold text-[#0D9488]">
                  {effectiveUser.balance} сом
                </span>
              )}
              <a href={`/${locale}/profile`} className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm font-semibold text-[var(--foreground)]">
                {t.profile}
              </a>
              <button type="button" onClick={handleLogout} className="rounded-xl px-2 py-2 text-sm font-semibold text-[var(--muted)]">
                {t.signOut}
              </button>
            </>
          ) : (
            <a href={`/${locale}/auth`} className="rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/20">
              {t.signIn}
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--foreground)] lg:hidden"
          aria-expanded={open}
          aria-label={open ? t.closeMenu : t.menu}
        >
          {open ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav className="absolute left-3 right-3 top-[62px] rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-2xl lg:hidden" aria-label={t.menu}>
          {links.map((item) => {
            const active = pathname === item.href || (item.href !== `/${locale}` && pathname.startsWith(`${item.href}/`));
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`mb-1 block rounded-xl px-4 py-3 text-sm font-semibold ${
                  active ? "bg-[var(--soft)] text-[#6D28D9]" : "text-[var(--foreground)] hover:bg-[var(--soft)]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
            {localeButtons}
            {themeButton}
            {effectiveUser ? (
              <a href={`/${locale}/profile`} onClick={() => setOpen(false)} className="rounded-xl bg-[var(--soft)] px-3 py-2 text-sm font-bold">
                {t.profile}
              </a>
            ) : (
              <a href={`/${locale}/auth`} onClick={() => setOpen(false)} className="rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-3 py-2 text-sm font-bold text-white">
                {t.signIn}
              </a>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
