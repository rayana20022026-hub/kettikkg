"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries-shared";

export type StoredTrip = {
  id: string;
  fromCity: string;
  toCity: string;
  date: string;
  departureTime: string;
  price: number;
  parcelPrice?: number;
  totalSeats?: number;
  availableSeats?: number;
  vehicleType?: string;
  comment?: string;
  seatMap?: string;
  pickupPoint?: string;
  urgent?: boolean;
};

export type StoredTicket = {
  tripId: string;
  ticketCode?: string;
  route?: string;
  seats?: number[];
  type?: "PASSENGER" | "PARCEL";
  status?: "WAITING_CONFIRMATION" | "CONFIRMED" | "REJECTED";
  totalPrice?: number;
  createdAt?: string;
  demo?: boolean;
};

type Theme = "light" | "dark";

type AppContextValue = {
  dict: Dictionary;
  locale: Locale;
  theme: Theme;
  toggleTheme: () => void;
  switchLocale: (locale: Locale) => void;
  trips: StoredTrip[];
  tickets: StoredTicket[];
  saveTrips: (trips: StoredTrip[]) => void;
  saveTickets: (tickets: StoredTicket[]) => void;
  hasLocalSession: boolean;
  localSession: { id?: string; fullName?: string; phone?: string; role?: "PASSENGER" | "DRIVER"; balance?: number; verified?: boolean; licenseNumber?: string; carModel?: string; carNumber?: string } | null;
};

const AppContext = createContext<AppContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseTrips(snapshot: string): StoredTrip[] {
  try {
    const stored: unknown = JSON.parse(snapshot);
    if (!Array.isArray(stored)) return [];
    return stored.filter((trip): trip is StoredTrip =>
      isRecord(trip) &&
      typeof trip.id === "string" &&
      typeof trip.fromCity === "string" &&
      typeof trip.toCity === "string" &&
      typeof trip.date === "string" &&
      typeof trip.departureTime === "string" &&
      typeof trip.price === "number",
    );
  } catch {
    return [];
  }
}

function parseTickets(snapshot: string): StoredTicket[] {
  try {
    const stored: unknown = JSON.parse(snapshot);
    if (!Array.isArray(stored)) return [];
    return stored.filter((ticket): ticket is StoredTicket =>
      isRecord(ticket) && typeof ticket.tripId === "string",
    );
  } catch {
    return [];
  }
}

function parseLocalSession(snapshot: string): AppContextValue["localSession"] {
  try {
    const session: unknown = JSON.parse(snapshot || "null");
    if (!isRecord(session) || (session.role !== "PASSENGER" && session.role !== "DRIVER")) return null;
    return {
      fullName: typeof session.fullName === "string" ? session.fullName : undefined,
      phone: typeof session.phone === "string" ? session.phone : undefined,
      role: session.role,
      balance: typeof session.balance === "number" ? session.balance : undefined,
      verified: session.verified === true,
      id: typeof session.id === "string" ? session.id : undefined,
      licenseNumber: typeof session.licenseNumber === "string" ? session.licenseNumber : undefined,
      carModel: typeof session.carModel === "string" ? session.carModel : undefined,
      carNumber: typeof session.carNumber === "string" ? session.carNumber : undefined,
    };
  } catch {
    return null;
  }
}

function subscribeTheme(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== "gettik-theme") return;
    document.documentElement.dataset.theme = event.newValue === "dark" ? "dark" : "light";
    callback();
  };
  window.addEventListener("storage", onStorage);
  document.addEventListener("gettik-theme-change", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    document.removeEventListener("gettik-theme-change", callback);
  };
}

function getThemeSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot(): Theme {
  return "light";
}

function subscribeStorageKey(key: string, eventName: string, callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(eventName, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(eventName, callback);
  };
}

const getTripsSnapshot = () => {
  try {
    return localStorage.getItem("gettik-trips") || "[]";
  } catch {
    return "[]";
  }
};

const getTicketsSnapshot = () => {
  try {
    return localStorage.getItem("gettik-tickets") || "[]";
  } catch {
    return "[]";
  }
};

const getSessionSnapshot = () => {
  try {
    return localStorage.getItem("gettik-session") || "";
  } catch {
    return "";
  }
};

const getEmptySnapshot = () => "[]";
const getEmptySessionSnapshot = () => "";

function saveStorage(key: string, value: unknown, eventName: string) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(eventName));
}

export function LocaleProvider({
  dict,
  locale,
  children,
}: {
  dict: Dictionary;
  locale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const tripsSnapshot = useSyncExternalStore(
    (callback) => subscribeStorageKey("gettik-trips", "gettik-trips-change", callback),
    getTripsSnapshot,
    getEmptySnapshot,
  );
  const ticketsSnapshot = useSyncExternalStore(
    (callback) => subscribeStorageKey("gettik-tickets", "gettik-tickets-change", callback),
    getTicketsSnapshot,
    getEmptySnapshot,
  );
  const sessionSnapshot = useSyncExternalStore(
    (callback) => subscribeStorageKey("gettik-session", "gettik-session-change", callback),
    getSessionSnapshot,
    getEmptySessionSnapshot,
  );
  const trips = parseTrips(tripsSnapshot);
  const tickets = parseTickets(ticketsSnapshot);
  const localSession = parseLocalSession(sessionSnapshot);
  const hasLocalSession = Boolean(localSession);

  useEffect(() => {
    const storedTheme = localStorage.getItem("gettik-theme");
    const initialTheme: Theme =
      storedTheme === "light" || storedTheme === "dark"
        ? storedTheme
        : document.documentElement.dataset.theme === "dark"
          ? "dark"
          : "light";
    document.documentElement.dataset.theme = initialTheme;
  }, []);

  useEffect(() => {
    localStorage.setItem("gettik-locale", locale);
    document.documentElement.dataset.locale = locale;
  }, [locale]);

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("gettik-theme", nextTheme);
    document.dispatchEvent(new Event("gettik-theme-change"));
  }, [theme]);

  const switchLocale = useCallback((nextLocale: Locale) => {
    document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    localStorage.setItem("gettik-locale", nextLocale);
    const nextPath = pathname.replace(/^\/(kg|ru|en)(?=\/|$)/, `/${nextLocale}`);
    router.push(`${nextPath}${window.location.search}`);
  }, [pathname, router]);

  const saveTrips = useCallback((nextTrips: StoredTrip[]) => {
    saveStorage("gettik-trips", nextTrips, "gettik-trips-change");
  }, []);
  const saveTickets = useCallback((nextTickets: StoredTicket[]) => {
    saveStorage("gettik-tickets", nextTickets, "gettik-tickets-change");
  }, []);

  const value = useMemo(() => ({
    dict,
    locale,
    theme,
    toggleTheme,
    switchLocale,
    trips,
    tickets,
    saveTrips,
    saveTickets,
    hasLocalSession,
    localSession,
  }), [
    dict,
    locale,
    theme,
    toggleTheme,
    switchLocale,
    trips,
    tickets,
    saveTrips,
    saveTickets,
    hasLocalSession,
    localSession,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error("App context must be used within a LocaleProvider");
  return context;
}

export function useTranslations() {
  return useAppContext().dict;
}

export function useLocale() {
  return useAppContext().locale;
}

export function useTheme() {
  const { theme, toggleTheme } = useAppContext();
  return { theme, toggleTheme };
}

export function useLanguage() {
  const { locale, switchLocale } = useAppContext();
  return { locale, switchLocale };
}

export function useTrips() {
  const { trips, tickets, saveTrips, saveTickets, hasLocalSession, localSession } = useAppContext();
  return { trips, tickets, saveTrips, saveTickets, hasLocalSession, localSession };
}
