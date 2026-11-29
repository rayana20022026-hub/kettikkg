"use client";
import { useAdminTheme, type AdminLocale } from "@/components/AdminThemeProvider";

const copy: Record<AdminLocale, Record<string, string>> = {
  ru: {
    title: "Настройки",
    subtitle: "Параметры панели администратора",
    language: "Язык",
    langDesc: "Выберите язык интерфейса",
    theme: "Тема оформления",
    themeDesc: "Переключение между светлой и тёмной темой",
    themeLight: "Светлая",
    themeDark: "Тёмная",
    admin: "Данные администратора",
    adminDesc: "Данные для входа",
    email: "Email",
    password: "Пароль",
    passwordMask: "••••••••",
    tariffs: "Тарифы",
    tariffsDesc: "Настройка комиссий и тарифов (скоро)",
    cities: "Города",
    citiesDesc: "Управление городами и маршрутами (скоро)",
    soon: "Скоро",
    current: "Текущее",
  },
  kg: {
    title: "Жөндөөлөр",
    subtitle: "Администратор панелинин параметрлери",
    language: "Тил",
    langDesc: "Интерфейс тилин тандаңыз",
    theme: "Теманын жөндөөсү",
    themeDesc: "Жарык жана күңүрт теманы которуу",
    themeLight: "Жарык",
    themeDark: "Күңүрт",
    admin: "Администратордун маалыматтары",
    adminDesc: "Кирүү маалыматтары",
    email: "Email",
    password: "Сырсөз",
    passwordMask: "••••••••",
    tariffs: "Тарифтер",
    tariffsDesc: "Комиссиялар жана тарифтерди жөндөө (жакында)",
    cities: "Шаарлар",
    citiesDesc: "Шаарларды жана маршруттарды башкаруу (жакында)",
    soon: "Жакында",
    current: "Учурдагы",
  },
  en: {
    title: "Settings",
    subtitle: "Admin panel configuration",
    language: "Language",
    langDesc: "Select interface language",
    theme: "Theme",
    themeDesc: "Switch between light and dark themes",
    themeLight: "Light",
    themeDark: "Dark",
    admin: "Admin credentials",
    adminDesc: "Login information",
    email: "Email",
    password: "Password",
    passwordMask: "••••••••",
    tariffs: "Tariffs",
    tariffsDesc: "Configure commissions and pricing (coming soon)",
    cities: "Cities",
    citiesDesc: "Manage cities and routes (coming soon)",
    soon: "Soon",
    current: "Current",
  },
};

const languageNames: Record<AdminLocale, Record<AdminLocale, string>> = {
  ru: { ru: "Русский", kg: "Кыргызча", en: "English" },
  kg: { ru: "Орусча", kg: "Кыргызча", en: "Англисче" },
  en: { ru: "Russian", kg: "Kyrgyz", en: "English" },
};

export default function SettingsPage() {
  const { locale, theme, setLocale, toggleTheme } = useAdminTheme();
  const t = copy[locale];

  const sections = [
    {
      icon: "🌐",
      title: t.language,
      desc: t.langDesc,
      content: (
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {(["kg", "ru", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLocale(l)}
              style={{
                padding: "0.5rem 1.25rem",
                borderRadius: "0.75rem",
                fontWeight: 700,
                fontSize: "0.875rem",
                cursor: "pointer",
                border: locale === l ? "none" : "1px solid var(--adm-border)",
                background: locale === l ? "var(--adm-accent)" : "var(--adm-subcard)",
                color: locale === l ? "#fff" : "var(--adm-muted)",
                transition: "all 0.15s ease",
              }}
            >
              {languageNames[locale][l]}
              {locale === l && (
                <span style={{ marginLeft: "0.4rem", fontSize: "0.7rem", opacity: 0.75 }}>
                  ({t.current})
                </span>
              )}
            </button>
          ))}
        </div>
      ),
    },
    {
      icon: "🎨",
      title: t.theme,
      desc: t.themeDesc,
      content: (
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {(["light", "dark"] as const).map((th) => (
            <button
              key={th}
              type="button"
              onClick={() => { if (theme !== th) toggleTheme(); }}
              style={{
                padding: "0.5rem 1.25rem",
                borderRadius: "0.75rem",
                fontWeight: 700,
                fontSize: "0.875rem",
                cursor: "pointer",
                border: theme === th ? "none" : "1px solid var(--adm-border)",
                background: theme === th ? "var(--adm-accent)" : "var(--adm-subcard)",
                color: theme === th ? "#fff" : "var(--adm-muted)",
                transition: "all 0.15s ease",
              }}
            >
              {th === "light" ? `☀ ${t.themeLight}` : `☾ ${t.themeDark}`}
              {theme === th && (
                <span style={{ marginLeft: "0.4rem", fontSize: "0.7rem", opacity: 0.75 }}>
                  ({t.current})
                </span>
              )}
            </button>
          ))}
        </div>
      ),
    },
    {
      icon: "🔐",
      title: t.admin,
      desc: t.adminDesc,
      content: (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.75rem 1rem",
              background: "var(--adm-subcard)",
              borderRadius: "0.75rem",
              border: "1px solid var(--adm-border)",
            }}
          >
            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--adm-muted)", minWidth: "5rem" }}>
              {t.email}
            </span>
            <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>admin@gettik.kg</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.75rem 1rem",
              background: "var(--adm-subcard)",
              borderRadius: "0.75rem",
              border: "1px solid var(--adm-border)",
            }}
          >
            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--adm-muted)", minWidth: "5rem" }}>
              {t.password}
            </span>
            <span style={{ fontSize: "0.875rem", fontWeight: 600, letterSpacing: "0.1em" }}>
              {t.passwordMask}
            </span>
          </div>
        </div>
      ),
    },
    {
      icon: "💲",
      title: t.tariffs,
      desc: t.tariffsDesc,
      content: (
        <div
          style={{
            padding: "1rem",
            background: "var(--adm-subcard)",
            borderRadius: "0.75rem",
            border: "1px dashed var(--adm-border)",
            textAlign: "center",
            color: "var(--adm-muted)",
            fontSize: "0.875rem",
          }}
        >
          🚧 {t.soon}
        </div>
      ),
    },
    {
      icon: "🏙️",
      title: t.cities,
      desc: t.citiesDesc,
      content: (
        <div
          style={{
            padding: "1rem",
            background: "var(--adm-subcard)",
            borderRadius: "0.75rem",
            border: "1px dashed var(--adm-border)",
            textAlign: "center",
            color: "var(--adm-muted)",
            fontSize: "0.875rem",
          }}
        >
          🚧 {t.soon}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: "1.5rem" }}>
        <p style={{ fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--adm-accent)", marginBottom: "0.25rem" }}>
          GETTIK.KG
        </p>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, letterSpacing: "-0.02em" }}>{t.title}</h1>
        <p style={{ color: "var(--adm-muted)", fontSize: "0.875rem", marginTop: "0.25rem" }}>{t.subtitle}</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem", maxWidth: "720px" }}>
        {sections.map((section) => (
          <div key={section.title} className="adm-card" style={{ padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "0.875rem", marginBottom: "1.25rem" }}>
              <div
                style={{
                  width: "2.5rem",
                  height: "2.5rem",
                  borderRadius: "0.75rem",
                  background: "rgba(99,57,249,0.1)",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "1.1rem",
                  flexShrink: 0,
                }}
              >
                {section.icon}
              </div>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: "0.9375rem" }}>{section.title}</h2>
                <p style={{ color: "var(--adm-muted)", fontSize: "0.8125rem", marginTop: "0.125rem" }}>
                  {section.desc}
                </p>
              </div>
            </div>
            {section.content}
          </div>
        ))}
      </div>
    </div>
  );
}
