"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type AdminLocale = "ru" | "kg" | "en";
export type AdminTheme = "light" | "dark";

interface AdminThemeCtx {
  theme: AdminTheme;
  locale: AdminLocale;
  toggleTheme: () => void;
  setLocale: (l: AdminLocale) => void;
}

const Ctx = createContext<AdminThemeCtx | null>(null);

export function AdminThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<AdminTheme>("light");
  const [locale, setLocaleState] = useState<AdminLocale>("ru");

  useEffect(() => {
    try {
      const t = (localStorage.getItem("gettik-adm-theme") as AdminTheme) || "light";
      const l = (localStorage.getItem("gettik-adm-locale") as AdminLocale) || "ru";
      const cookieLocale = document.cookie.match(/(?:^|; )NEXT_LOCALE=(ru|kg|en)(?:;|$)/)?.[1] as AdminLocale | undefined;
      const resolvedLocale: AdminLocale = cookieLocale ?? l;
      setTheme(t);
      setLocaleState(resolvedLocale);
      document.documentElement.setAttribute("data-adm-theme", t);
    } catch {
      document.documentElement.setAttribute("data-adm-theme", "light");
    }
  }, []);

  function toggleTheme() {
    const next: AdminTheme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-adm-theme", next);
    try {
      localStorage.setItem("gettik-adm-theme", next);
    } catch {
      // storage unavailable, in-page state still updates
    }
  }

  function setLocale(l: AdminLocale) {
    setLocaleState(l);
    try {
      localStorage.setItem("gettik-adm-locale", l);
      document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // storage unavailable
    }
  }

  return (
    <Ctx.Provider value={{ theme, locale, toggleTheme, setLocale }}>
      <div
        data-adm-theme={theme}
        style={{
          minHeight: "100vh",
          background: "var(--adm-bg)",
          color: "var(--adm-fg)",
          transition: "background 0.3s ease, color 0.3s ease",
        }}
      >
        {children}
      </div>
    </Ctx.Provider>
  );
}

export function useAdminTheme() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAdminTheme must be inside AdminThemeProvider");
  return v;
}
