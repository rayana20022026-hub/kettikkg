"use client";

import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconClose, IconMenu, IconMoon, IconSun } from "./icons";
import { Logo } from "./Logo";
import { useLanguage, useTheme, useTranslations } from "./LocaleProvider";
import type { Locale } from "@/app/[lang]/dictionaries-shared";
import { logout } from "@/lib/actions/auth";

const localeSwitcher: { locale: Locale; label: string }[] = [
  { locale: "kg", label: "КЫР" },
  { locale: "ru", label: "РУС" },
  { locale: "en", label: "ENG" },
];

export type UserInfo = {
  id?: string;
  phone?: string;
  role: "PASSENGER" | "DRIVER";
  fullName: string;
  balance: number;
  verified?: boolean;
} | null;

const labels = {
  kg: { home: "Башкы бет", trips: "Сапарлар", route: "Маршрут", about: "Биз жөнүндө", profile: "Профиль", signIn: "Кирүү / Катталуу", signOut: "Чыгуу", driver: "Айдоочу", passenger: "Жүргүнчү", theme: "Теманы өзгөртүү", menu: "Меню", closeMenu: "Менюну жабуу", languages: "Тил тандоо" },
  ru: { home: "Главная", trips: "Поездки", route: "Маршрут", about: "О нас", profile: "Профиль", signIn: "Войти / Регистрация", signOut: "Выйти", driver: "Водитель", passenger: "Пассажир", theme: "Сменить тему", menu: "Меню", closeMenu: "Закрыть меню", languages: "Выбор языка" },
  en: { home: "Home", trips: "Trips", route: "Route", about: "About us", profile: "Profile", signIn: "Sign in / Register", signOut: "Sign out", driver: "Driver", passenger: "Passenger", theme: "Change theme", menu: "Menu", closeMenu: "Close menu", languages: "Choose language" },
};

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

export function Header({ user = null }: { user?: UserInfo }) {
  const { locale, switchLocale } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const dict = useTranslations();
  const pathname = usePathname();
  const t = labels[locale];
  const [open, setOpen] = useState(false);
  const sessionSnapshot = useSyncExternalStore(subscribeSession, getSessionSnapshot, () => "");
  const [, startTransition] = useTransition();
  const [approvedDriverKey, setApprovedDriverKey] = useState<string | null>(null);
  const [showApprovalNotice, setShowApprovalNotice] = useState(false);

  let localUser: UserInfo = null;
  try {
    const saved = JSON.parse(sessionSnapshot || "null") as
      | { id?: string; phone?: string; role?: "PASSENGER" | "DRIVER"; fullName?: string; balance?: number; verified?: boolean }
      | null;
    localUser = saved?.role
      ? {
          id: saved.id,
          phone: saved.phone,
          role: saved.role,
          fullName: saved.fullName || t.passenger,
          balance: saved.balance ?? 1000,
          verified: saved.verified === true,
        }
      : null;
  } catch {
    localUser = null;
  }

  const effectiveUser = user ?? localUser;
  const driverKey = effectiveUser?.id || effectiveUser?.phone || effectiveUser?.fullName || "";
  const driverApproved = effectiveUser?.role === "DRIVER" &&
    (effectiveUser.verified === true || approvedDriverKey === driverKey);

  useEffect(() => {
    if (effectiveUser?.role !== "DRIVER" || !driverKey) return;
    const noticeKey = `gettik-driver-approval-notice:${driverKey}`;
    const approvalKey = `gettik-driver-approved:${driverKey}`;
    let active = true;
    let timer = 0;
    const announceApproval = () => {
      if (!active) return;
      if (timer) window.clearInterval(timer);
      setApprovedDriverKey(driverKey);
      try {
        localStorage.setItem(approvalKey, "true");
        if (localStorage.getItem(noticeKey) !== "shown") {
          localStorage.setItem(noticeKey, "shown");
          setShowApprovalNotice(true);
        }
      } catch {
        setShowApprovalNotice(true);
      }
    };

    if (effectiveUser.verified) {
      announceApproval();
      return () => { active = false; };
    }
    try {
      if (localStorage.getItem(approvalKey) === "true") {
        announceApproval();
        return () => { active = false; };
      }
    } catch {
      // Continue with the server-side approval check when storage is unavailable.
    }
    if (effectiveUser.id?.startsWith("local-")) return;

    const checkApproval = async () => {
      try {
        const response = await fetch("/api/driver/status", { cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json() as { approved?: boolean };
        if (result.approved) announceApproval();
      } catch (error) {
        console.error("Не удалось проверить статус водителя", error);
      }
    };

    void checkApproval();
    timer = window.setInterval(checkApproval, 15000);
    return () => {
      active = false;
      if (timer) window.clearInterval(timer);
    };
  }, [driverKey, effectiveUser?.id, effectiveUser?.role, effectiveUser?.verified]);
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
  // Unapproved drivers are sent to the "application under review" screen by /[lang]/driver.
  if (effectiveUser?.role === "DRIVER") {
    links.push(
      { href: `/${locale}/driver`, label: locale === "kg" ? "Айдоочу кабинети" : locale === "en" ? "Driver Dashboard" : "Кабинет водителя" },
    );
  }

  function handleLocaleChange(nextLocale: Locale) {
    switchLocale(nextLocale);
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
      className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-md"
      aria-label={t.theme}
      title={t.theme}
    >
      <span aria-hidden="true">{theme === "light" ? <IconMoon className="h-5 w-5" /> : <IconSun className="h-5 w-5" />}</span>
    </button>
  );
  const localeButtons = (
    <div className="flex items-center gap-0.5 rounded-full border border-[var(--border)] bg-[var(--soft)] p-1" aria-label={t.languages}>
      {localeSwitcher.map((item) => (
        <button
          key={item.locale}
          type="button"
          onClick={() => handleLocaleChange(item.locale)}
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
    <>
    <header className="site-header sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--header)] backdrop-blur-xl" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a href={`/${locale}`} className="flex shrink-0 items-center gap-2.5" aria-label={`${t.home} — GETTIK.KG`}>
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
                  {effectiveUser.balance} {dict.common.currency}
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
            <a href={`/${locale}/auth?mode=login&open=1`} className="rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/20">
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
        <nav className="mobile-nav-menu absolute left-3 right-3 top-[calc(62px+env(safe-area-inset-top))] rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-2xl lg:hidden" aria-label={t.menu}>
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
              <a href={`/${locale}/auth?mode=login&open=1`} onClick={() => setOpen(false)} className="rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-3 py-2 text-sm font-bold text-white">
                {t.signIn}
              </a>
            )}
          </div>
        </nav>
      )}
    </header>
    {showApprovalNotice && driverApproved && (
      <aside
        role="status"
        aria-live="polite"
        className="fixed right-4 top-[84px] z-[70] w-[calc(100vw-2rem)] max-w-md rounded-2xl border border-[#2563eb]/25 bg-[var(--card)] p-5 text-[var(--foreground)] shadow-2xl"
      >
        <button
          type="button"
          onClick={() => setShowApprovalNotice(false)}
          className="absolute right-3 top-3 rounded-full px-2 py-1 text-[var(--muted)] hover:bg-[var(--soft)]"
          aria-label="Закрыть уведомление"
        >
          ×
        </button>
        <h2 className="pr-8 text-base font-extrabold">Вас одобрили как водителя!</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">Вы можете зайти в свой профиль водителя и добавить поездку.</p>
        <Link
          href={`/${locale}/driver`}
          onClick={() => setShowApprovalNotice(false)}
          className="mt-4 inline-flex rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1d4ed8]"
        >
          Перейти в кабинет водителя
        </Link>
      </aside>
    )}
    </>
  );
}
