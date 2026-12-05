"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { plural, type Locale } from "@/app/[lang]/dictionaries-shared";
import { payForTrip } from "@/lib/actions/trips";
import { AuthForm } from "./AuthForm";
import { SeatMap, type SeatMapMode } from "./SeatMap";
import { useTranslations, useTrips } from "./LocaleProvider";
import { EffectCoverflow, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/navigation";
import "swiper/css/pagination";

type UserReview = {
  id: string;
  name: string;
  route: string;
  rating: number;
  text: string;
};

export type HomeTrip = {
  id: string;
  fromCity: string;
  toCity: string;
  date: string;
  departureTime: string;
  availableSeats: number;
  price: number;
  parcelPrice: number;
  seatMap: SeatMapMode;
  occupiedSeats: number[];
  demo?: boolean;
  driver: {
    fullName: string;
    carModel: string | null;
    verified: boolean;
    rating: number;
  };
};

type HeroRoute = {
  from: string;
  to: string;
  distanceKm: number;
  fromPrice: number;
  durationHours: number | string;
};

type HeroCarouselLabels = {
  km: string;
  from: string;
  currency: string;
  about: string;
  hourShort: string;
};

function HeroCoverflow({
  routes,
  labels,
  ariaLabel,
}: {
  routes: HeroRoute[];
  labels: HeroCarouselLabels;
  ariaLabel: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [currentTranslate, setCurrentTranslate] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);

  const currentIndex = ((activeIndex % routes.length) + routes.length) % routes.length;

  const handlePrev = () => {
    setActiveIndex((prev) => prev - 1);
  };

  const handleNext = () => {
    setActiveIndex((prev) => prev + 1);
  };

  const handleDotClick = (index: number) => {
    setActiveIndex(index);
  };

  const onTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    setIsDragging(true);
    setStartX(clientX);
    setDragOffset(0);
  };

  const onTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const diff = clientX - startX;
    setDragOffset(diff);
  };

  const onTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 60;
    if (dragOffset > threshold) {
      handlePrev();
    } else if (dragOffset < -threshold) {
      handleNext();
    }
    setDragOffset(0);
  };

  if (routes.length === 0) return null;

  // Approximate card width (e.g. 440px) + gap (24px) = 464px per card step
  const cardStepWidth = 464;
  const baseTranslate = -currentIndex * cardStepWidth;
  const totalTranslate = baseTranslate + dragOffset;

  return (
    <div className="flex flex-col items-center w-full">
      <div
        className="home-coverflow-shell w-full select-none overflow-hidden"
        role="region"
        aria-label={ariaLabel}
        aria-roledescription="карусель"
        onMouseDown={onTouchStart}
        onMouseMove={onTouchMove}
        onMouseUp={onTouchEnd}
        onMouseLeave={onTouchEnd}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="home-coverflow-track"
          style={{
            transform: `translateX(${totalTranslate}px)`,
            transition: isDragging ? "none" : "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          aria-live="off"
        >
          {routes.map((route, index) => {
            const offset = (index - currentIndex + routes.length) % routes.length;
            let sizeClass = "home-coverflow-card--other";
            if (offset === 0) sizeClass = "home-coverflow-card--active";
            else if (offset === 1) sizeClass = "home-coverflow-card--next1";
            else if (offset === 2) sizeClass = "home-coverflow-card--next2";

            return (
              <article
                key={`${route.from}-${route.to}`}
                aria-hidden={offset !== 0}
                className={`hero-destination-card home-coverflow-card ${sizeClass}`}
                style={{
                  backgroundImage: `linear-gradient(180deg,rgba(18,9,38,.04) 0%,rgba(18,9,38,.16) 38%,rgba(18,9,38,.88) 100%),url(https://images.unsplash.com/${directionPhotos[index % directionPhotos.length]}?auto=format&fit=crop&w=1200&q=88)`,
                }}
              >
                <div className="hero-destination-content">
                  <div className="hero-destination-badges">
                    <span>{route.distanceKm} {labels.km}</span>
                    <span>{labels.from} {route.fromPrice} {labels.currency}</span>
                  </div>
                  <h3>
                    {route.from} <span aria-hidden="true">→</span> {route.to}
                  </h3>
                  <p>{labels.about} {route.durationHours} {labels.hourShort}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Subtle Bottom Navigation Row with 28px-32px circle minimal arrows and pagination dots */}
      <div className="mt-5 flex items-center justify-center gap-4 z-10">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous card"
          className="flex items-center justify-center w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] opacity-80 hover:opacity-100 hover:border-[#7C3AED] transition shadow-sm"
        >
          <span aria-hidden="true" className="text-sm font-bold">←</span>
        </button>

        <div className="flex items-center gap-2">
          {routes.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleDotClick(i)}
              aria-label={`Go to card ${i + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === currentIndex
                  ? "w-6 bg-[#7C3AED]"
                  : "w-2 bg-[var(--border)] hover:bg-[var(--muted)]"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next card"
          className="flex items-center justify-center w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] opacity-80 hover:opacity-100 hover:border-[#7C3AED] transition shadow-sm"
        >
          <span aria-hidden="true" className="text-sm font-bold">→</span>
        </button>
      </div>
    </div>
  );
}

const reviewsStorageKey = "gettik-reviews";
const directionPhotos = [
  "photo-1500530855697-b586d89ba3ee",
  "photo-1464822759023-fed622ff2c3b",
  "photo-1501785888041-af3ef285b470",
  "photo-1519681393784-d120267933ba",
  "photo-1470770841072-f978cf4d019e",
  "photo-1500534623283-312aade485b7",
];
const cityAliases: Record<string, string> = {
  bishkek: "bishkek",
  "бишкек": "bishkek",
  karakol: "karakol",
  "каракол": "karakol",
  osh: "osh",
  "ош": "osh",
  "cholpon-ata": "cholpon-ata",
  "чолпон-ата": "cholpon-ata",
  naryn: "naryn",
  "нарын": "naryn",
  talas: "talas",
  "талас": "talas",
  balykchy: "balykchy",
  "балыкчы": "balykchy",
  "jalal-abad": "jalal-abad",
  "жалал-абад": "jalal-abad",
  "джалал-абад": "jalal-abad",
};

function normalizeCity(city: string) {
  const normalized = city.trim().toLocaleLowerCase();
  return cityAliases[normalized] || normalized;
}

function subscribeToReviews(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("gettik-reviews-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("gettik-reviews-change", callback);
  };
}

function getReviewsSnapshot() {
  try {
    return localStorage.getItem(reviewsStorageKey) || "[]";
  } catch {
    return "[]";
  }
}

function parseReviews(snapshot: string): UserReview[] {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((review): review is UserReview =>
      typeof review?.id === "string" &&
      typeof review?.name === "string" &&
      typeof review?.route === "string" &&
      Number.isInteger(review?.rating) &&
      review.rating >= 1 &&
      review.rating <= 5 &&
      typeof review?.text === "string",
    );
  } catch {
    return [];
  }
}

function subscribeToPortalRoot() {
  return () => {};
}

function getPortalRootSnapshot() {
  return document.body;
}

function getServerPortalRootSnapshot() {
  return null;
}

export function HomeLanding({
  locale,
  driverCanPublish = false,
  isAuthenticated = false,
  trips = [],
  demoTripDate,
  initialBookingRoute = null,
}: {
  locale: Locale;
  driverCanPublish?: boolean;
  isAuthenticated?: boolean;
  trips?: HomeTrip[];
  demoTripDate: string;
  initialBookingRoute?: { from: string; to: string } | null;
}) {
  const router = useRouter();
  const dict = useTranslations();
  const { trips: localTrips, tickets, saveTickets, localSession } = useTrips();
  const [reviewMessage, setReviewMessage] = useState<"saved" | "error" | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<{ from: string; to: string } | null>(initialBookingRoute);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [bookingType, setBookingType] = useState<"PASSENGER" | "PARCEL">("PASSENGER");
  const [authRoute, setAuthRoute] = useState<{ from: string; to: string } | null>(null);
  const [activeDirectionIndex, setActiveDirectionIndex] = useState(0);
  const [swiperRef, setSwiperRef] = useState<SwiperType | null>(null);
  const reviewsSnapshot = useSyncExternalStore(
    subscribeToReviews,
    getReviewsSnapshot,
    () => "[]",
  );
  const portalRoot = useSyncExternalStore(
    subscribeToPortalRoot,
    getPortalRootSnapshot,
    getServerPortalRootSnapshot,
  );
  const hasLocalSession = Boolean(localSession);
  const authenticated = isAuthenticated || hasLocalSession;
  const userReviews = parseReviews(reviewsSnapshot);
  const loginPromptRoute = authRoute || (initialBookingRoute && !authenticated ? initialBookingRoute : null);
  const reviewFormCopy = {
    kg: {
      title: "Пикир калтырыңыз",
      name: "Атыңыз",
      namePlaceholder: "Атыңызды жазыңыз",
      route: "Маршрут",
      routePlaceholder: "Бишкек → Ош",
      rating: "Баалоо",
      comment: "Пикириңиз",
      commentPlaceholder: "Сапар тууралуу айтып бериңиз",
      submit: "Пикир жөнөтүү",
      saved: "Пикириңиз сакталды.",
      error: "Пикир сакталган жок. Кайра аракет кылыңыз.",
    },
    ru: {
      title: "Оставить отзыв",
      name: "Ваше имя",
      namePlaceholder: "Введите имя",
      route: "Маршрут",
      routePlaceholder: "Бишкек → Ош",
      rating: "Оценка",
      comment: "Ваш отзыв",
      commentPlaceholder: "Расскажите о поездке",
      submit: "Отправить отзыв",
      saved: "Ваш отзыв сохранён.",
      error: "Не удалось сохранить отзыв. Попробуйте ещё раз.",
    },
    en: {
      title: "Leave a review",
      name: "Your name",
      namePlaceholder: "Enter your name",
      route: "Route",
      routePlaceholder: "Bishkek → Osh",
      rating: "Rating",
      comment: "Your review",
      commentPlaceholder: "Tell us about your trip",
      submit: "Submit review",
      saved: "Your review was saved.",
      error: "Could not save your review. Please try again.",
    },
  }[locale];
  const driverRegistrationHref = `/${locale}/auth?mode=register&role=DRIVER&next=driver-onboarding`;
  const publishTripHref = driverCanPublish ? `/${locale}/create-trip` : driverRegistrationHref;
  const cityNames: Record<string, string> = {
    Bishkek: "Бишкек",
    Karakol: "Каракол",
    Osh: "Ош",
    "Cholpon-Ata": "Чолпон-Ата",
    Naryn: "Нарын",
    Talas: "Талас",
    Balykchy: "Балыкчы",
    "Jalal-Abad": "Жалал-Абад",
    "Джалал-Абад": "Жалал-Абад",
  };
  const selectedRouteInfo = selectedRoute && dict.popularDirections.items.find((route) =>
    normalizeCity(cityNames[route.from] || route.from) === normalizeCity(selectedRoute.from) &&
    normalizeCity(cityNames[route.to] || route.to) === normalizeCity(selectedRoute.to),
  );
  const localHomeTrips: HomeTrip[] = localTrips.map((trip) => ({
    id: trip.id,
    fromCity: trip.fromCity,
    toCity: trip.toCity,
    date: trip.date,
    departureTime: trip.departureTime,
    availableSeats: Math.max(0, Number(trip.availableSeats ?? trip.totalSeats ?? 4) - tickets
      .filter((ticket) => ticket.tripId === trip.id && ticket.status === "WAITING_CONFIRMATION")
      .reduce((count, ticket) => count + (ticket.seats?.length || 0), 0)),
    price: trip.price,
    parcelPrice: Number(trip.parcelPrice ?? Math.ceil(trip.price * 0.7)),
    seatMap: trip.seatMap === "MINIVAN" || trip.seatMap === "SPRINTER" || trip.seatMap === "BUS"
      ? trip.seatMap
      : "SEDAN",
    occupiedSeats: tickets.filter((ticket) => ticket.tripId === trip.id).flatMap((ticket) => ticket.seats || []),
    driver: {
      fullName: localSession?.fullName || (locale === "en" ? "Local driver" : locale === "ru" ? "Водитель" : "Айдоочу"),
      carModel: trip.vehicleType || null,
      verified: false,
      rating: 5,
    },
  }));
  const demoHomeTrips: HomeTrip[] = dict.popularDirections.items.map((route, index) => {
    const fromCity = cityNames[route.from] || route.from;
    const toCity = cityNames[route.to] || route.to;
    const demoDriver = locale === "en" ? "Demo driver" : locale === "ru" ? "Демо-водитель" : "Демо-айдоочу";
    return {
      id: `demo-home-${normalizeCity(fromCity)}-${normalizeCity(toCity)}`,
      fromCity,
      toCity,
      date: demoTripDate,
      departureTime: ["08:00", "06:30", "09:00", "07:45", "08:30", "10:00"][index] || "09:00",
      availableSeats: 6,
      price: route.fromPrice,
      parcelPrice: Math.max(100, Math.round(route.fromPrice * 0.7)),
      seatMap: "MINIVAN",
      occupiedSeats: [],
      demo: true,
      driver: {
        fullName: demoDriver,
        carModel: ["Toyota Sienta", "Honda Stepwgn", "Toyota Noah", "Honda Freed", "Hyundai Starex", "Toyota Sienta"][index] || "Toyota Sienta",
        verified: false,
        rating: 5,
      },
    };
  });
  const availableTrips = [...trips, ...localHomeTrips];
  const fallbackTrips = demoHomeTrips.filter((demoTrip) =>
    !availableTrips.some((trip) =>
      trip.availableSeats > 0 &&
      normalizeCity(trip.fromCity) === normalizeCity(demoTrip.fromCity) &&
      normalizeCity(trip.toCity) === normalizeCity(demoTrip.toCity),
    ),
  );
  const allHomeTrips = [...availableTrips, ...fallbackTrips];
  const activeTrip = selectedRoute
    ? allHomeTrips.find((trip) =>
        trip.id === selectedTripId &&
        normalizeCity(trip.fromCity) === normalizeCity(selectedRoute.from) &&
        normalizeCity(trip.toCity) === normalizeCity(selectedRoute.to),
      ) || allHomeTrips.find((trip) =>
        normalizeCity(trip.fromCity) === normalizeCity(selectedRoute.from) &&
        normalizeCity(trip.toCity) === normalizeCity(selectedRoute.to) &&
        trip.availableSeats > 0,
      )
    : undefined;
  const routeTrips = selectedRoute
    ? allHomeTrips.filter((trip) =>
        normalizeCity(trip.fromCity) === normalizeCity(selectedRoute.from) &&
        normalizeCity(trip.toCity) === normalizeCity(selectedRoute.to) &&
        trip.availableSeats > 0,
      )
    : [];
  const unitPrice = activeTrip
    ? bookingType === "PARCEL" ? activeTrip.parcelPrice : activeTrip.price
    : 0;
  const isLocalOnlyBooking = Boolean(activeTrip && (
    activeTrip.demo || activeTrip.id.startsWith("local-") || !isAuthenticated
  ));
  const localOnlyLabel = activeTrip?.demo
    ? { kg: "Демо-сапар", ru: "Демо-рейс", en: "Demo ride" }[locale]
    : { kg: "Жергиликтүү демо-режим", ru: "Локальный тестовый режим", en: "Local test mode" }[locale];
  const bookingNotice = isLocalOnlyBooking
    ? {
      kg: "Өтүнүч ушул браузерде гана сакталат, чыныгы айдоочуга жөнөтүлбөйт.",
      ru: "Заявка сохранится только в этом браузере и не будет отправлена реальному водителю.",
      en: "This request is saved only in this browser and is not sent to a real driver.",
      }[locale]
    : {
        kg: "Бул этапта төлөм алынбайт. Өтүнүч айдоочуга жөнөтүлөт.",
        ru: "Оплата на этом этапе не списывается. Запрос будет отправлен водителю.",
        en: "No payment is collected at this stage. Your request will be sent to the driver.",
      }[locale];
  const authReturn = loginPromptRoute
    ? `/${locale}?bookingFrom=${encodeURIComponent(loginPromptRoute.from)}&bookingTo=${encodeURIComponent(loginPromptRoute.to)}`
    : undefined;
  const sceneCities = locale === "en"
    ? ["Bishkek", "Issyk-Kul", "Naryn", "Osh"]
    : locale === "kg"
      ? ["Бишкек", "Ысык-Көл", "Нарын", "Ош"]
      : ["Бишкек", "Иссык-Куль", "Нарын", "Ош"];

  useEffect(() => {
    if (!authRoute && !selectedRoute) return;
    document.body.classList.add("modal-open");
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setAuthRoute(null);
      setSelectedRoute(null);
      setSelectedTripId("");
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [authRoute, selectedRoute]);

  function openRoute(from: string, to: string) {
    const route = { from: cityNames[from] || from, to: cityNames[to] || to };
    if (!authenticated) {
      setAuthRoute(route);
      return;
    }
    setSelectedRoute(route);
    setSelectedSeats([]);
    setBookingType("PASSENGER");
    const matchingTrip = allHomeTrips.find((trip) =>
      normalizeCity(trip.fromCity) === normalizeCity(route.from) &&
      normalizeCity(trip.toCity) === normalizeCity(route.to) &&
      trip.availableSeats > 0,
    );
    setSelectedTripId(matchingTrip?.id || "");
  }

  function closeBooking() {
    setSelectedRoute(null);
    setSelectedTripId("");
    setSelectedSeats([]);
    if (initialBookingRoute) router.replace(`/${locale}`, { scroll: false });
  }

  function closeAuthPrompt() {
    setAuthRoute(null);
    if (initialBookingRoute) router.replace(`/${locale}`, { scroll: false });
  }

  function toggleSeat(seat: number) {
    setSelectedSeats((current) => current.includes(seat)
      ? current.filter((value) => value !== seat)
      : activeTrip && current.length < activeTrip.availableSeats
        ? [...current, seat]
        : current);
  }

  function submitLocalBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeTrip || selectedSeats.length === 0 || !selectedRoute) return;
    saveTickets([...tickets, {
      tripId: activeTrip.id,
      ticketCode: `GTK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      totalPrice: unitPrice * selectedSeats.length,
      route: `${activeTrip.fromCity}-${activeTrip.toCity}`,
      seats: selectedSeats,
      type: bookingType,
      status: "WAITING_CONFIRMATION",
      createdAt: new Date().toISOString(),
      ...(isLocalOnlyBooking ? { demo: true } : {}),
    }]);
    closeBooking();
    router.push(`/${locale}/my-tickets`);
  }

  return (
    <main className="bg-[var(--background)]">
      <section
        className="home-hero relative isolate flex min-h-[calc(100svh-68px)] flex-col items-stretch overflow-hidden bg-[#140b2e] text-white lg:flex-row lg:items-center"
      >
        <div className="hero-aurora absolute inset-0" aria-hidden="true" />
        <div className="hero-stars absolute inset-0" aria-hidden="true" />
        <div className="hero-copy relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-10 sm:px-8 sm:py-14 lg:grid lg:grid-cols-[.95fr_1.05fr] lg:items-center lg:gap-8 lg:px-10 lg:py-16">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-4 py-2 text-xs font-bold tracking-wide text-violet-100 shadow-lg shadow-violet-950/20 backdrop-blur-xl">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#a5f3fc]" />
              {dict.hero.badge}
            </span>
            <h1 className="mt-7 max-w-[700px] text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] sm:text-5xl md:text-6xl xl:text-7xl">
              {dict.hero.titleLine1}{" "}
              <span className="bg-gradient-to-r from-[#e9d5ff] via-[#c4b5fd] to-[#67e8f9] bg-clip-text text-transparent">
                {dict.hero.titleHighlight}
              </span>{" "}
              {dict.hero.titleLine2}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-violet-100/75 sm:text-lg sm:leading-8">
              {dict.hero.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#directions" className="rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-[#40118a] shadow-[0_12px_40px_rgba(192,132,252,.26)] transition hover:-translate-y-1 hover:shadow-[0_16px_44px_rgba(192,132,252,.36)]">
                {dict.popularDirections.eyebrow}
                <span className="ml-2" aria-hidden="true">↓</span>
              </a>
              <Link href={driverRegistrationHref} className="rounded-full border border-white/25 bg-white/[0.08] px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xl transition hover:-translate-y-1 hover:border-white/50 hover:bg-white/[0.14]">
                {dict.forDrivers.becomeDriver}
                <span className="ml-2" aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-2 sm:gap-3 relative z-10">
              {dict.hero.stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-3 backdrop-blur-md sm:px-4">
                  <p className="text-lg font-extrabold sm:text-xl">{stat.value}</p>
                  <p className="mt-1 text-[10px] leading-4 text-violet-100/65 sm:text-xs">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-scene-shell relative z-10 mx-auto h-[260px] w-full max-w-[480px] sm:h-[340px] lg:mx-auto lg:h-[580px] lg:w-full lg:max-w-[680px]" aria-hidden="true">
            <div className="hero-scene absolute inset-0">
              <div className="hero-scene-glow absolute inset-[12%] rounded-full bg-violet-500/20 blur-[90px]" />
              <div className="hero-scene-photo absolute inset-[12%_2%_14%_4%] overflow-hidden rounded-[2rem] border border-white/15 shadow-[0_35px_90px_rgba(0,0,0,.4)]">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=88)" }} />
                <div className="absolute inset-0 bg-gradient-to-br from-[#160b31]/20 via-[#160b31]/25 to-[#160b31]/75" />
              </div>
              <svg className="hero-mountain-art absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 900 600" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="mountain-back" x1="450" y1="90" x2="450" y2="580" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#c4b5fd" stopOpacity=".72" />
                    <stop offset="1" stopColor="#3b1a72" stopOpacity=".06" />
                  </linearGradient>
                  <linearGradient id="mountain-front" x1="450" y1="230" x2="450" y2="600" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#8b5cf6" stopOpacity=".72" />
                    <stop offset="1" stopColor="#201046" />
                  </linearGradient>
                  <linearGradient id="route-neon" x1="140" y1="440" x2="770" y2="170" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#67e8f9" />
                    <stop offset=".52" stopColor="#c4b5fd" />
                    <stop offset="1" stopColor="#f0abfc" />
                  </linearGradient>
                  <filter id="route-glow" x="0" y="0" width="100%" height="100%">
                    <feGaussianBlur stdDeviation="9" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                </defs>
                <path d="m30 395 136-164 63 68 144-204 73 123 75-83 99 133 83-70 170 197v205H30z" fill="url(#mountain-back)" />
                <path d="m30 448 122-111 73 52 128-121 94 93 98-118 109 90 81-53 135 134v189H30z" fill="url(#mountain-front)" />
                <path d="m166 231 63 68 144-204 73 123-75-45-49 57-29-24-54 76-26-30-31 31z" fill="#f5f3ff" fillOpacity=".42" />
                <path d="m375 333 98-118 109 90 81-53 135 134" stroke="#d8b4fe" strokeOpacity=".22" strokeWidth="2" />
                <path d="M98 460c88 13 113-44 194-35 77 9 100 66 172 29 75-38 109-104 203-100 58 2 97-38 143-78" stroke="#c084fc" strokeOpacity=".28" strokeWidth="18" strokeLinecap="round" filter="url(#route-glow)" />
                <path d="M98 460c88 13 113-44 194-35 77 9 100 66 172 29 75-38 109-104 203-100 58 2 97-38 143-78" stroke="#171622" strokeOpacity=".78" strokeWidth="24" strokeLinecap="round" />
                <path d="M98 460c88 13 113-44 194-35 77 9 100 66 172 29 75-38 109-104 203-100 58 2 97-38 143-78" stroke="white" strokeOpacity=".72" strokeWidth="1.5" strokeDasharray="12 16" strokeLinecap="round" />
                <path className="hero-route-line" d="M98 460c88 13 113-44 194-35 77 9 100 66 172 29 75-38 109-104 203-100 58 2 97-38 143-78" stroke="url(#route-neon)" strokeWidth="4" strokeLinecap="round" />
                <path d="M98 460c88 13 113-44 194-35 77 9 100 66 172 29 75-38 109-104 203-100 58 2 97-38 143-78" stroke="white" strokeOpacity=".8" strokeWidth="1.2" strokeDasharray="2 13" strokeLinecap="round" />
              </svg>
              {[
                { label: sceneCities[0], left: "11%", top: "68%" },
                { label: sceneCities[1], left: "42%", top: "76%" },
                { label: sceneCities[2], left: "68%", top: "58%" },
                { label: sceneCities[3], left: "84%", top: "38%" },
              ].map((city) => (
                <div key={city.label} className="hero-city-marker absolute" style={{ left: city.left, top: city.top }}>
                  <span className="hero-city-dot" />
                  <span className="hero-city-label">{city.label}</span>
                </div>
              ))}
              <div className="hero-route-pill absolute bottom-[8%] right-[4%]">
                <span className="hero-route-pill-dot" aria-hidden="true" />
                <p>
                  {dict.hero.departureCity} <span className="hero-route-pill-arrow" aria-hidden="true">→</span> {dict.hero.arrivalCity}
                  <span className="hero-route-pill-separator" aria-hidden="true"> • </span>
                  {dict.hero.price} {locale === "en" ? "KGS" : "сом"}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[var(--background)] to-transparent" />
      </section>

      <section id="highlights" className="overflow-hidden py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7C3AED]">{dict.hero.badge}</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-4xl">
                {locale === "en" ? "A new way to explore" : locale === "ru" ? "Откройте Кыргызстан по-новому" : "Кыргызстанды жаңыча ачыңыз"}
              </h2>
            </div>
            <span className="rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-xs font-bold text-[var(--muted)]">{String(activeDirectionIndex + 1).padStart(2, "0")} / {String(dict.popularDirections.items.length).padStart(2, "0")}</span>
          </div>
          <Swiper
            modules={[EffectCoverflow, Navigation, Pagination]}
            effect="coverflow"
            grabCursor
            centeredSlides
            slidesPerView="auto"
            loop
            speed={1000}
            coverflowEffect={{ rotate: 35, stretch: 0, depth: 200, modifier: 1.5, slideShadows: true }}
            pagination={{ el: ".custom-pagination", clickable: true }}
            onSwiper={(swiper) => setSwiperRef(swiper)}
            onSlideChange={(swiper) => setActiveDirectionIndex(swiper.realIndex)}
            className="gettik-coverflow"
          >
            {dict.popularDirections.items.map((route, index) => (
              <SwiperSlide key={`${route.from}-${route.to}`} className="gettik-coverflow-slide">
                <article
                  className="coverflow-card"
                  style={{
                    backgroundImage: `linear-gradient(180deg,rgba(18,9,38,.06) 0%,rgba(18,9,38,.22) 35%,rgba(18,9,38,.88) 100%),url(https://images.unsplash.com/${directionPhotos[index % directionPhotos.length]}?auto=format&fit=crop&w=1200&q=82)`,
                  }}
                >
                  <div className="coverflow-card-content">
                    <div className="hero-destination-badges">
                      <span>{route.distanceKm} {dict.common.km}</span>
                      <span>{dict.common.from} {route.fromPrice} {dict.common.currency}</span>
                    </div>
                    <h3 className="mt-3 text-2xl font-extrabold">{route.from} <span className="text-violet-200" aria-hidden="true">→</span> {route.to}</h3>
                    <p className="mt-1 text-sm text-white/75">{dict.common.about} {route.durationHours} {dict.common.hourShort}</p>
                  </div>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => swiperRef?.slidePrev()}
              aria-label="Previous slide"
              className="grid h-8 w-8 place-items-center rounded-full border border-[var(--border)] bg-[var(--card)] text-sm font-bold text-[var(--foreground)] shadow-sm transition hover:border-[#8b5cf6] hover:bg-violet-50 hover:text-[#7C3AED] dark:hover:bg-violet-950/40"
            >
              ←
            </button>
            <div className="custom-pagination !relative !w-auto flex items-center justify-center gap-1.5" />
            <button
              type="button"
              onClick={() => swiperRef?.slideNext()}
              aria-label="Next slide"
              className="grid h-8 w-8 place-items-center rounded-full border border-[var(--border)] bg-[var(--card)] text-sm font-bold text-[var(--foreground)] shadow-sm transition hover:border-[#8b5cf6] hover:bg-violet-50 hover:text-[#7C3AED] dark:hover:bg-violet-950/40"
            >
              →
            </button>
          </div>
        </div>
      </section>

      <section id="directions" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{dict.popularDirections.eyebrow}</p>
          <h2 className="mt-1 text-3xl font-bold">{dict.popularDirections.title}</h2>
          <p className="mt-2 text-[var(--muted)]">{dict.popularDirections.description}</p>
        </div>
        <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {dict.popularDirections.items.map((route, index) => (
            <button
              key={`${route.from}-${route.to}`}
              type="button"
              onClick={() => openRoute(route.from, route.to)}
              className="direction-card group relative isolate h-full min-h-[190px] w-full overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 text-left shadow-lg hover:border-[#a855f7] hover:shadow-[0_24px_60px_rgba(109,40,217,.2)]"
            >
              <span className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center opacity-[.14] transition duration-500 group-hover:opacity-[.28]" style={{ backgroundImage: `url(https://images.unsplash.com/${directionPhotos[index % directionPhotos.length]}?auto=format&fit=crop&w=850&q=78)` }} />
              <span className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-br from-[var(--card)] via-[var(--card)]/95 to-violet-100/40 dark:to-violet-950/50" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <span className="text-lg font-bold truncate">{route.from}</span>
                    <span className="shrink-0 text-[#7C3AED]">→</span>
                    <span className="text-lg font-bold truncate">{route.to}</span>
                  </div>
                  <span className="shrink-0 grid h-10 w-10 place-items-center rounded-2xl border border-violet-200/70 bg-white/80 text-lg text-violet-700 shadow-md transition-colors group-hover:bg-white">↗</span>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm text-[var(--muted)]">
                  <span>{route.distanceKm} {dict.common.km} · {route.durationHours} {dict.common.hourShort}</span>
                  <span className="font-bold text-[#6D28D9]">{dict.common.from} {route.fromPrice} {dict.common.currency}</span>
                </div>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#6D28D9]">{dict.recentTrips.bookButton}<span aria-hidden="true">→</span></span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{dict.recentTrips.eyebrow}</p>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="mt-1 text-3xl font-bold">{dict.recentTrips.title}</h2>
              <p className="mt-2 text-[var(--muted)]">{dict.recentTrips.description}</p>
            </div>
            <Link href={`/${locale}/trips`} className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-bold text-[#6D28D9] transition hover:bg-[var(--soft)]">
              {dict.recentTrips.allTrips}
            </Link>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dict.recentTrips.items.map((trip) => (
            <button type="button" key={`${trip.from}-${trip.to}-${trip.time}`} onClick={() => openRoute(trip.from, trip.to)} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 text-left shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
              <p className="text-lg font-bold">{trip.from} → {trip.to}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{trip.time} · {trip.car}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-bold text-[#6D28D9]">{trip.price} {dict.common.currency}</span>
                <span className="rounded-full bg-[var(--soft)] px-3 py-1 text-xs font-semibold">{trip.seats} {dict.plural.seat[1]}</span>
              </div>
              <span className="mt-4 inline-block text-sm font-bold text-[#6D28D9]">{dict.recentTrips.bookButton} →</span>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-[var(--soft)]/60 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{dict.howItWorks.eyebrow}</p>
          <h2 className="mt-1 text-3xl font-bold">{dict.howItWorks.title}</h2>
          <p className="mt-2 max-w-2xl text-[var(--muted)]">{dict.howItWorks.description}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {dict.howItWorks.steps.map((step) => (
              <article key={step.n} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg">
                <span className="text-sm font-extrabold text-[#7C3AED]">{step.n}</span>
                <h3 className="mt-3 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-7 shadow-lg">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{dict.advantages.eyebrow}</p>
            <h2 className="mt-2 text-2xl font-bold">{dict.advantages.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{dict.advantages.description}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {dict.advantages.features.slice(0, 4).map((feature) => (
                <div key={feature.title} className="rounded-xl bg-[var(--soft)] p-4">
                  <h3 className="font-bold">{feature.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{feature.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-gradient-to-br from-[#4C1D95] to-[#7C3AED] p-7 text-white shadow-xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200">{dict.forDrivers.badge}</p>
            <h2 className="mt-2 text-2xl font-bold">{dict.forDrivers.title}</h2>
            <p className="mt-3 text-sm leading-6 text-white/80">{dict.forDrivers.description}</p>
            <ul className="mt-5 space-y-2 text-sm">
              {dict.forDrivers.perks.slice(0, 3).map((perk) => <li key={perk}>✓ {perk}</li>)}
            </ul>
            <Link href={driverRegistrationHref} className="mt-6 inline-block rounded-full bg-white px-5 py-3 text-sm font-bold text-[#5B21B6] transition hover:-translate-y-0.5">
              {dict.forDrivers.becomeDriver}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-7 shadow-lg">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{dict.reviews.eyebrow}</p>
          <h2 className="mt-2 text-2xl font-bold">{dict.reviews.title}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{dict.reviews.description}</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {dict.reviews.items.map((review) => (
              <blockquote key={review.name} className="review-card rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-5">
                <p className="text-sm leading-6">“{review.text}”</p>
                <footer className="mt-4">
                  <p className="font-bold">{review.name}</p>
                  <p className="text-xs text-[var(--muted)]">{review.role}</p>
                </footer>
              </blockquote>
            ))}
            {userReviews.map((review) => (
              <blockquote key={review.id} className="review-card rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-5">
                <p className="text-sm leading-6">“{review.text}”</p>
                <footer className="mt-4">
                  <p className="font-bold">{review.name}</p>
                  <p className="text-xs text-[var(--muted)]">{review.route} · {"★".repeat(review.rating)}</p>
                </footer>
              </blockquote>
            ))}
          </div>
          <form
            className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5"
            onSubmit={(event: FormEvent<HTMLFormElement>) => {
              event.preventDefault();
              const form = event.currentTarget;
              const formData = new FormData(form);
              const review: UserReview = {
                id: `${Date.now()}`,
                name: String(formData.get("name") || "").trim(),
                route: String(formData.get("route") || "").trim(),
                rating: Number(formData.get("rating")),
                text: String(formData.get("text") || "").trim(),
              };
              try {
                const stored = JSON.parse(localStorage.getItem(reviewsStorageKey) || "[]");
                if (!Array.isArray(stored)) throw new Error("Invalid reviews data");
                localStorage.setItem(reviewsStorageKey, JSON.stringify([...stored, review]));
                window.dispatchEvent(new Event("gettik-reviews-change"));
                form.reset();
                setReviewMessage("saved");
              } catch {
                setReviewMessage("error");
              }
            }}
          >
            <h3 className="text-lg font-bold">{reviewFormCopy.title}</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-semibold">
                <span>{reviewFormCopy.name}</span>
                <input name="name" required maxLength={80} placeholder={reviewFormCopy.namePlaceholder} className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3" />
              </label>
              <label className="space-y-1 text-sm font-semibold">
                <span>{reviewFormCopy.route}</span>
                <input name="route" required maxLength={100} placeholder={reviewFormCopy.routePlaceholder} className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3" />
              </label>
              <label className="space-y-1 text-sm font-semibold">
                <span>{reviewFormCopy.rating}</span>
                <select name="rating" defaultValue="5" className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3">
                  {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}
                </select>
              </label>
              <label className="space-y-1 text-sm font-semibold sm:col-span-2">
                <span>{reviewFormCopy.comment}</span>
                <textarea name="text" required minLength={5} maxLength={500} rows={4} placeholder={reviewFormCopy.commentPlaceholder} className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3" />
              </label>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button type="submit" className="rounded-xl bg-[#6D28D9] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#5B21B6]">
                {reviewFormCopy.submit}
              </button>
              {reviewMessage && <p role="status" className={`text-sm ${reviewMessage === "saved" ? "text-emerald-700" : "text-red-700"}`}>{reviewMessage === "saved" ? reviewFormCopy.saved : reviewFormCopy.error}</p>}
            </div>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-7">
          <h2 className="text-2xl font-bold">{dict.faq.title}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{dict.faq.description}</p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {dict.faq.items.map((item) => (
              <details key={item.q} className="rounded-xl border border-[var(--border)] bg-[var(--soft)] p-4">
                <summary className="cursor-pointer font-bold">{item.q}</summary>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-6 py-9 text-white shadow-xl sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200">{dict.cta.badge}</p>
          <h2 className="mt-2 text-3xl font-bold">{dict.cta.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">{dict.cta.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/${locale}/trips`} className="rounded-full bg-white px-5 py-3 text-sm font-bold text-[#5B21B6]">{dict.cta.findRide}</Link>
            <Link href={publishTripHref} className="rounded-full border border-white/40 px-5 py-3 text-sm font-bold text-white">{dict.cta.publishTrip}</Link>
          </div>
        </div>
      </section>

      {portalRoot && loginPromptRoute && authReturn && createPortal(
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-[#100820]/80 p-3 backdrop-blur-md sm:items-center sm:p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeAuthPrompt();
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="booking-auth-title" className="modal-3d-panel relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-[2rem] border border-white/15 bg-[var(--background)] p-4 shadow-[0_35px_120px_rgba(0,0,0,.5)] sm:max-h-[calc(100dvh-2rem)] sm:p-6">
            <button type="button" onClick={closeAuthPrompt} aria-label={dict.tripListing.close} className="absolute right-5 top-5 z-10 grid h-10 w-10 place-items-center rounded-full border border-[var(--border)] bg-[var(--card)] text-xl text-[var(--foreground)] transition hover:rotate-90 hover:text-violet-700">×</button>
            <div className="mb-4 rounded-2xl border border-violet-300/40 bg-violet-100/70 p-4 pr-12 text-sm font-semibold leading-6 text-violet-950 dark:bg-violet-950/45 dark:text-violet-100">
              <h2 id="booking-auth-title" className="mb-1 text-lg font-extrabold">
                {locale === "en" ? "Sign in / Register" : locale === "ru" ? "Войти / Регистрация" : "Кирүү / Катталуу"}
              </h2>
              {locale === "en"
                ? "To choose a seat and send a ride request, please sign in or register."
                : locale === "ru"
                  ? "Чтобы выбрать место и отправить заявку на поездку, пожалуйста, войдите или зарегистрируйтесь"
                  : "Орун тандап, сапарга өтүнүч жөнөтүү үчүн аккаунтуңузга кириңиз же катталыңыз."}
              <p className="mt-2 text-xs font-bold opacity-80">{loginPromptRoute.from} → {loginPromptRoute.to}</p>
            </div>
            <AuthForm locale={locale} initialTab="register" next={authReturn} open embedded />
          </section>
        </div>,
        portalRoot,
      )}

      {portalRoot && selectedRoute && authenticated && createPortal(
        <div
          className="fixed inset-0 z-[65] flex items-start justify-center overflow-y-auto bg-[#100820]/80 p-3 backdrop-blur-md sm:items-center sm:p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeBooking();
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="booking-title" className="modal-3d-panel my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-[2rem] border border-white/20 bg-[var(--card)] shadow-[0_35px_120px_rgba(0,0,0,.5)] sm:max-h-[calc(100dvh-2rem)]">
            <div className="booking-modal-header relative overflow-hidden bg-gradient-to-br from-[#35116f] via-[#5b21b6] to-[#7c3aed] px-5 pb-5 pt-6 text-white sm:px-7">
              <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-violet-200">{dict.tripListing.booking}</p>
                  <h2 id="booking-title" className="mt-2 text-2xl font-extrabold tracking-tight">{selectedRoute.from} <span className="text-cyan-200">→</span> {selectedRoute.to}</h2>
                  <p className="mt-2 text-xs text-white/70">{dict.common.from} {selectedRouteInfo?.fromPrice ?? activeTrip?.price ?? "—"} {dict.common.currency}</p>
                </div>
                <button type="button" onClick={closeBooking} aria-label={dict.tripListing.close} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-xl transition hover:rotate-90 hover:bg-white/20">×</button>
              </div>
            </div>
            <div className="booking-modal-content min-h-0 flex-1 space-y-2 overflow-y-auto p-3 sm:p-4">
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[var(--soft)] p-1.5">
                {(["PASSENGER", "PARCEL"] as const).map((kind) => (
                  <button key={kind} type="button" onClick={() => setBookingType(kind)} className={`rounded-xl px-3 py-2.5 text-sm font-extrabold transition ${bookingType === kind ? "bg-[var(--card)] text-[#6D28D9] shadow-md" : "text-[var(--muted)] hover:text-[var(--foreground)]"}`}>
                    {kind === "PASSENGER" ? dict.tripListing.filter.passenger : dict.tripListing.filter.parcel}
                  </button>
                ))}
              </div>
              {routeTrips.length > 1 && (
                <label className="block rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3">
                  <span className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
                    {locale === "en" ? "Departure" : locale === "ru" ? "Время отправления" : "Жөнөө убактысы"}
                  </span>
                  <select value={activeTrip?.id || ""} onChange={(event) => { setSelectedTripId(event.target.value); setSelectedSeats([]); }} className="w-full bg-transparent text-sm font-bold text-[var(--foreground)] outline-none">
                    {routeTrips.map((trip) => <option key={trip.id} value={trip.id}>{trip.date} · {trip.departureTime} · {trip.driver.carModel || trip.driver.fullName} · {trip.price} {dict.common.currency}</option>)}
                  </select>
                </label>
              )}
              {activeTrip ? (
                <>
                  <div className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3 py-1">
                    <div>
                      <p className="text-xs font-bold text-[var(--muted)]">{activeTrip.date} · {activeTrip.departureTime}</p>
                      <p className="mt-1 font-extrabold">{activeTrip.driver.fullName} <span className="ml-1 text-xs font-semibold text-[var(--muted)]">★ {activeTrip.driver.rating}{activeTrip.driver.verified ? ` · ${dict.tripListing.verified}` : ""}</span></p>
                      {isLocalOnlyBooking && <p className="mt-1 text-xs font-bold text-amber-700">{localOnlyLabel}</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-extrabold text-[#6D28D9]">{unitPrice} <span className="text-xs">{dict.common.currency}</span></p>
                      <p className="text-[10px] text-[var(--muted)]">{activeTrip.availableSeats} {plural(activeTrip.availableSeats, dict.tripListing.seatsAvailable as [string, string, string])}</p>
                    </div>
                  </div>
                  <div className="booking-seatmap">
                    <SeatMap mode={activeTrip.seatMap} occupied={activeTrip.occupiedSeats} selected={selectedSeats} onToggle={toggleSeat} locale={locale} />
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-[var(--soft)] p-2">
                    <div>
                      <p className="text-xs font-bold text-[var(--muted)]">{dict.tripListing.selectedSeats}</p>
                      <p className="mt-1 font-extrabold">{selectedSeats.join(", ") || dict.tripListing.notSelected}</p>
                    </div>
                    <p className="text-xl font-extrabold text-[#6D28D9]">{unitPrice * selectedSeats.length} {dict.common.currency}</p>
                  </div>
                  {isLocalOnlyBooking ? (
                    <form onSubmit={submitLocalBooking}>
                      <button type="submit" disabled={selectedSeats.length === 0} className="w-full rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-4 py-2 text-sm font-extrabold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">{dict.tripListing.submitBooking}</button>
                    </form>
                  ) : (
                    <form action={payForTrip}>
                      <input type="hidden" name="tripId" value={activeTrip.id} />
                      <input type="hidden" name="lang" value={locale} />
                      <input type="hidden" name="seatNumbers" value={JSON.stringify(selectedSeats)} />
                      <input type="hidden" name="bookingType" value={bookingType} />
                      <button type="submit" disabled={selectedSeats.length === 0} className="w-full rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-4 py-2 text-sm font-extrabold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">{dict.tripListing.submitBooking}</button>
                    </form>
                  )}
                  <p className="text-center text-[11px] leading-5 text-[var(--muted)]">
                    {bookingNotice}
                  </p>
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-violet-300 bg-violet-50/70 p-5 text-center dark:bg-violet-950/25">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl text-violet-700 shadow">⌁</span>
                  <p className="mt-3 font-extrabold text-[var(--foreground)]">
                    {locale === "en" ? "No available departures yet" : locale === "ru" ? "Пока нет доступных поездок" : "Азырынча жеткиликтүү сапарлар жок"}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                    {locale === "en" ? "Check back soon or browse all upcoming rides." : locale === "ru" ? "Загляните позже или посмотрите все ближайшие поездки." : "Кийинчерээк келиңиз же бардык сапарларды караңыз."}
                  </p>
                  <Link href={`/${locale}/trips?from=${encodeURIComponent(selectedRoute.from)}&to=${encodeURIComponent(selectedRoute.to)}`} className="mt-4 inline-flex rounded-full bg-[#6D28D9] px-5 py-2.5 text-xs font-extrabold text-white shadow-lg transition hover:-translate-y-0.5">{dict.recentTrips.allTrips}</Link>
                </div>
              )}
            </div>
          </section>
        </div>,
        portalRoot,
      )}
    </main>
  );
}
