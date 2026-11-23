"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/app/[lang]/dictionaries-shared";
import { useTranslations } from "./LocaleProvider";

type UserReview = {
  id: string;
  name: string;
  route: string;
  rating: number;
  text: string;
};

const reviewsStorageKey = "gettik-reviews";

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

export function HomeLanding({ locale }: { locale: Locale }) {
  const router = useRouter();
  const dict = useTranslations();
  const [reviewMessage, setReviewMessage] = useState<"saved" | "error" | null>(null);
  const reviewsSnapshot = useSyncExternalStore(
    subscribeToReviews,
    getReviewsSnapshot,
    () => "[]",
  );
  const userReviews = parseReviews(reviewsSnapshot);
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
  const routeHref = (from: string, to: string) =>
    `/${locale}/trips?from=${encodeURIComponent(cityNames[from] || from)}&to=${encodeURIComponent(cityNames[to] || to)}`;

  return (
    <main className="bg-[var(--background)]">
      <section className="px-4 pb-10 pt-5 sm:px-6 lg:px-8 lg:pb-14">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-[var(--border)] bg-gradient-to-br from-[#4C1D95] via-[#6D28D9] to-[#A78BFA] shadow-2xl shadow-violet-950/20">
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_80%_15%,#fff_0,transparent_28%),radial-gradient(circle_at_10%_90%,#F5EFE6_0,transparent_34%)]" />
          <div className="relative grid min-h-[420px] items-center gap-8 px-6 py-12 text-white sm:px-10 lg:grid-cols-[1.1fr_.9fr] lg:px-14">
            <div>
              <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold backdrop-blur">
                {dict.hero.badge}
              </span>
              <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
                {dict.hero.titleLine1} <span className="text-violet-200">{dict.hero.titleHighlight}</span> {dict.hero.titleLine2}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">{dict.hero.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={() => router.push(`/${locale}/trips`)} className="rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#5B21B6] shadow-lg transition hover:-translate-y-0.5">
                  {dict.header.findRide}
                </button>
                <button type="button" onClick={() => router.push(driverRegistrationHref)} className="rounded-full border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">
                  {dict.forDrivers.becomeDriver}
                </button>
              </div>
              <div className="mt-9 grid max-w-xl grid-cols-3 gap-3">
                {dict.hero.stats.map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur">
                    <p className="text-lg font-extrabold sm:text-xl">{stat.value}</p>
                    <p className="mt-1 text-[11px] leading-4 text-white/75 sm:text-xs">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="hidden min-h-[330px] items-center justify-center lg:flex">
              <div className="relative flex h-[330px] w-[330px] items-center justify-center rounded-[3rem] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md [transform:perspective(900px)_rotateY(-8deg)_rotateX(3deg)]">
                <svg viewBox="0 0 320 320" className="h-full w-full p-8" fill="none" aria-hidden="true">
                  <path d="M45 250 C95 180 120 230 160 165 C205 95 235 135 275 55" stroke="#EDE9FE" strokeWidth="5" strokeDasharray="9 10" />
                  <circle cx="45" cy="250" r="12" fill="white" />
                  <circle cx="275" cy="55" r="12" fill="#C4B5FD" />
                  <path d="m108 193 44-25 34 10 54-57" stroke="#DDD6FE" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="109" cy="193" r="7" fill="#4C1D95" />
                  <circle cx="240" cy="121" r="7" fill="#4C1D95" />
                </svg>
                <div className="absolute bottom-5 left-5 rounded-2xl bg-white px-4 py-3 text-[#1E1B2E] shadow-xl">
                  <p className="text-[11px] font-semibold text-slate-500">{dict.hero.offerOfDay}</p>
                  <p className="mt-1 font-bold">{dict.hero.departureCity} → {dict.hero.arrivalCity}</p>
                  <p className="mt-1 text-sm font-bold text-violet-700">{dict.hero.price} {locale === "en" ? "KGS" : "сом"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{dict.popularDirections.eyebrow}</p>
          <h2 className="mt-1 text-3xl font-bold">{dict.popularDirections.title}</h2>
          <p className="mt-2 text-[var(--muted)]">{dict.popularDirections.description}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dict.popularDirections.items.map((route) => (
            <button key={`${route.from}-${route.to}`} type="button" onClick={() => router.push(routeHref(route.from, route.to))} className="group rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 text-left shadow-lg transition hover:-translate-y-1 hover:border-[#7C3AED]/50 hover:shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <span className="text-lg font-bold">{route.from}</span>
                <span className="text-[#7C3AED]">→</span>
                <span className="text-lg font-bold">{route.to}</span>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm text-[var(--muted)]">
                <span>{route.distanceKm} {dict.common.km} · {route.durationHours} {dict.common.hourShort}</span>
                <span className="font-bold text-[#6D28D9]">{dict.common.from} {route.fromPrice} {dict.common.currency}</span>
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
            <button type="button" onClick={() => router.push(`/${locale}/trips`)} className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-bold text-[#6D28D9] transition hover:bg-[var(--soft)]">
              {dict.recentTrips.allTrips}
            </button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dict.recentTrips.items.map((trip) => (
            <button key={`${trip.from}-${trip.to}-${trip.time}`} type="button" onClick={() => router.push(routeHref(trip.from, trip.to))} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 text-left shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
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
            <button type="button" onClick={() => router.push(driverRegistrationHref)} className="mt-6 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#5B21B6] transition hover:-translate-y-0.5">
              {dict.forDrivers.becomeDriver}
            </button>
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
              <blockquote key={review.name} className="rounded-2xl bg-[var(--soft)] p-5">
                <p className="text-sm leading-6">“{review.text}”</p>
                <footer className="mt-4">
                  <p className="font-bold">{review.name}</p>
                  <p className="text-xs text-[var(--muted)]">{review.role}</p>
                </footer>
              </blockquote>
            ))}
            {userReviews.map((review) => (
              <blockquote key={review.id} className="rounded-2xl bg-[var(--soft)] p-5">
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
            <button type="button" onClick={() => router.push(`/${locale}/trips`)} className="rounded-full bg-white px-5 py-3 text-sm font-bold text-[#5B21B6]">{dict.cta.findRide}</button>
            <button type="button" onClick={() => router.push(driverRegistrationHref)} className="rounded-full border border-white/40 px-5 py-3 text-sm font-bold text-white">{dict.cta.publishTrip}</button>
          </div>
        </div>
      </section>
    </main>
  );
}
