"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/app/[lang]/dictionaries-shared";
import { CopyrightYear } from "./CopyrightYear";
import { Logo } from "./Logo";

const copy = {
  kg: {
    description: "Кыргызстан боюнча сапардаштарды, такси жана автобус каттамдарын, посылка жеткирүүнү бир жерден табыңыз.",
    links: ["Башкы бет", "Сапарлар", "Маршрут", "Биз жөнүндө"],
    country: "Кыргызстан",
    rights: "Бардык укуктар корголгон.",
    languages: "КЫР · РУС · ENG",
  },
  ru: {
    description: "Находите попутчиков, поездки на такси и автобусах, а также доставку посылок по Кыргызстану.",
    links: ["Главная", "Поездки", "Маршрут", "О нас"],
    country: "Кыргызстан",
    rights: "Все права защищены.",
    languages: "КЫР · РУС · ENG",
  },
  en: {
    description: "Find rideshares, taxi and bus trips, and parcel delivery throughout Kyrgyzstan.",
    links: ["Home", "Trips", "Route", "About us"],
    country: "Kyrgyzstan",
    rights: "All rights reserved.",
    languages: "KY · RU · EN",
  },
};

export function Footer({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const t = copy[locale];
  const paths = [`/${locale}`, `/${locale}/trips`, `/${locale}/map`, `/${locale}/about`];

  if (pathname.endsWith("/auth")) return null;

  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--card)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr] lg:px-8">
        <div>
          <a href={`/${locale}`} className="inline-flex items-center gap-2.5">
            <Logo className="h-9 w-9" />
            <span className="text-lg font-bold tracking-tight text-[var(--foreground)]">
              GETTIK<span className="text-[#7C3AED]">.KG</span>
            </span>
          </a>
          <p className="mt-4 max-w-md text-sm leading-6 text-[var(--muted)]">{t.description}</p>
        </div>
        <nav className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:justify-items-end" aria-label="Footer">
          {t.links.map((label, index) => (
            <a key={paths[index]} href={paths[index]} className="text-sm font-semibold text-[var(--muted)] transition hover:text-[#6D28D9]">
              {label}
            </a>
          ))}
        </nav>
      </div>
      <div className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© <CopyrightYear /> GETTIK.KG. {t.rights}</p>
          <p>{t.country} · KGS · {t.languages}</p>
        </div>
      </div>
    </footer>
  );
}
