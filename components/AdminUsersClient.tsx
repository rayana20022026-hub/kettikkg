"use client";
import { useCallback, useEffect, useState } from "react";
import { useAdminTheme, type AdminLocale } from "./AdminThemeProvider";

type User = {
  id: string;
  fullName: string;
  phone: string;
  role: string;
  verified: boolean;
  balance: number;
  createdAt: string;
  local?: boolean;
};

type RoleFilter = "all" | "PASSENGER" | "DRIVER";

const copy: Record<AdminLocale, Record<string, string>> = {
  ru: {
    title: "Пассажиры и пользователи",
    subtitle: "Все зарегистрированные пользователи",
    all: "Все",
    passengers: "Пассажиры",
    drivers: "Водители",
    search: "Поиск по имени или телефону...",
    empty: "Пользователи не найдены",
    name: "Имя",
    phone: "Телефон",
    role: "Роль",
    status: "Статус",
    registered: "Дата",
    balance: "Баланс",
    passenger: "Пассажир",
    driver: "Водитель",
    approved: "✓ Одобрен",
    pending: "Ожидает",
    active: "Активен",
    currency: "сом",
  },
  kg: {
    title: "Жүргүнчүлөр жана колдонуучулар",
    subtitle: "Бардык катталган колдонуучулар",
    all: "Баары",
    passengers: "Жүргүнчүлөр",
    drivers: "Айдоочулар",
    search: "Аты же телефону боюнча издөө...",
    empty: "Колдонуучулар табылган жок",
    name: "Аты",
    phone: "Телефон",
    role: "Роль",
    status: "Статус",
    registered: "Датасы",
    balance: "Баланс",
    passenger: "Жүргүнчү",
    driver: "Айдоочу",
    approved: "✓ Бекитилди",
    pending: "Күтүп жатат",
    active: "Активдүү",
    currency: "сом",
  },
  en: {
    title: "Passengers & Users",
    subtitle: "All registered users",
    all: "All",
    passengers: "Passengers",
    drivers: "Drivers",
    search: "Search by name or phone...",
    empty: "No users found",
    name: "Name",
    phone: "Phone",
    role: "Role",
    status: "Status",
    registered: "Date",
    balance: "Balance",
    passenger: "Passenger",
    driver: "Driver",
    approved: "✓ Approved",
    pending: "Pending",
    active: "Active",
    currency: "KGS",
  },
};

export function AdminUsersClient({ users: dbUsers }: { users: User[] }) {
  const { locale } = useAdminTheme();
  const t = copy[locale];
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [search, setSearch] = useState("");
  const [allUsers, setAllUsers] = useState<User[]>(dbUsers);

  const loadLocalUsers = useCallback(() => {
    try {
      const local = JSON.parse(localStorage.getItem("gettik-users") || "[]") as User[];
      const dbPhones = new Set(dbUsers.map((u) => u.phone));
      const unique = local.filter((u) => !dbPhones.has(u.phone));
      setAllUsers([
        ...dbUsers,
        ...unique.map((u) => ({
          id: u.id || u.phone || String(Math.random()),
          fullName: u.fullName || "User",
          phone: u.phone,
          role: (u.role as string) || "PASSENGER",
          verified: u.verified ?? false,
          balance: u.balance ?? 0,
          createdAt: u.createdAt || new Date().toISOString(),
          local: true,
        })),
      ]);
    } catch {
      setAllUsers(dbUsers);
    }
  }, [dbUsers]);

  useEffect(() => {
    const timer = window.setTimeout(loadLocalUsers, 0);
    window.addEventListener("storage", loadLocalUsers);
    window.addEventListener("gettik-session-change", loadLocalUsers);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", loadLocalUsers);
      window.removeEventListener("gettik-session-change", loadLocalUsers);
    };
  }, [loadLocalUsers]);

  const filtered = allUsers.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return u.fullName.toLowerCase().includes(q) || u.phone.toLowerCase().includes(q);
    }
    return true;
  });

  const tabs: { key: RoleFilter; label: string }[] = [
    { key: "all", label: t.all },
    { key: "PASSENGER", label: t.passengers },
    { key: "DRIVER", label: t.drivers },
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

      {/* Filters */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem", alignItems: "center" }}>
        <div style={{ display: "flex", gap: "0.25rem", background: "var(--adm-card)", border: "1px solid var(--adm-border)", borderRadius: "0.875rem", padding: "0.3rem" }}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRoleFilter(tab.key)}
              style={{
                borderRadius: "0.625rem",
                padding: "0.4rem 1rem",
                fontSize: "0.8125rem",
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
                background: roleFilter === tab.key ? "var(--adm-accent)" : "transparent",
                color: roleFilter === tab.key ? "#fff" : "var(--adm-muted)",
                transition: "background 0.15s ease, color 0.15s ease",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="adm-input"
          placeholder={t.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: "1 1 220px", maxWidth: "360px" }}
        />
        <span style={{ fontSize: "0.8125rem", color: "var(--adm-muted)", marginLeft: "auto" }}>
          {filtered.length} / {allUsers.length}
        </span>
      </div>

      {/* Table */}
      <div
        className="adm-card"
        style={{ overflowX: "auto" }}
      >
        {filtered.length === 0 ? (
          <p style={{ padding: "2rem", textAlign: "center", color: "var(--adm-muted)" }}>{t.empty}</p>
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th>{t.name}</th>
                <th>{t.phone}</th>
                <th>{t.role}</th>
                <th>{t.balance}</th>
                <th>{t.status}</th>
                <th>{t.registered}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                      <div
                        className="adm-avatar"
                        style={{ width: "2rem", height: "2rem", fontSize: "0.75rem", flexShrink: 0, color: "var(--adm-accent)" }}
                      >
                        {user.fullName.slice(0, 1).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600 }}>{user.fullName}</span>
                      {user.local && (
                        <span style={{ fontSize: "0.65rem", color: "var(--adm-muted)", background: "var(--adm-subcard)", border: "1px solid var(--adm-border)", borderRadius: "4px", padding: "1px 5px" }}>
                          local
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ color: "var(--adm-muted)" }}>{user.phone}</td>
                  <td>
                    {user.role === "DRIVER" ? (
                      <span className="adm-pill-violet">{t.driver}</span>
                    ) : (
                      <span className="adm-pill-amber">{t.passenger}</span>
                    )}
                  </td>
                  <td style={{ fontWeight: 600 }}>
                    {user.balance} {t.currency}
                  </td>
                  <td>
                    {user.role === "DRIVER" ? (
                      user.verified ? (
                        <span className="adm-pill-green">{t.approved}</span>
                      ) : (
                        <span className="adm-pill-amber">{t.pending}</span>
                      )
                    ) : (
                      <span className="adm-pill-green">{t.active}</span>
                    )}
                  </td>
                  <td style={{ color: "var(--adm-muted)", fontSize: "0.8125rem" }}>
                    {new Date(user.createdAt).toLocaleDateString(
                      locale === "en" ? "en-US" : locale === "kg" ? "ky-KG" : "ru-RU"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
