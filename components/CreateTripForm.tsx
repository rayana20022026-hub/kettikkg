"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTrip } from "@/lib/actions/trips";
import { SeatMap, type SeatMapMode } from "./SeatMap";
import { useTrips } from "./LocaleProvider";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

const translations = {
  kg: {
    newTrip: "Жаңы сапар", title: "Сапар кошуу", balance: "Баланс", topUp: "Балансыңызды толтуруңуз",
    invalid: "Бардык талааларды туура толтуруңуз", from: "Кайдан", to: "Кайда", select: "Тандаңыз",
    car: "Унааңыз",
    license: "Водительское удостоверение",
    noLicense: "Не указано",
    seats: "Количество мест",
    comment: "Комментарий",
    commentPlaceholder: "Дополнительная информация для пассажиров",
    driverRequired: "Сапар жарыялоо үчүн айдоочу катары катталыңыз.",
    localError: "Маалыматты сактоо мүмкүн болгон жок. Кайра аракет кылыңыз.",
    date: "Күнү", time: "Жөнөө убактысы", pickup: "Алып кетүү чекити", pickupPlaceholder: "Ош базары, Батыш автобекети",
    vehicle: "Унаа түрү", price: "Бир орун үчүн баа (сом)", parcelPrice: "Посылка үчүн баа (сом)",
    layout: "Салондун схемасы", urgent: "Шашылыш / жакынкы сапар", save: "Сапарды сактоо",
    sedan: "Седан", minivan: "Минивэн", microbus: "Микроавтобус", sprinter: "Sprinter", bus: "Автобус",
  },
  ru: {
    newTrip: "Новая поездка", title: "Добавить поездку", balance: "Баланс", topUp: "Пополните баланс",
    invalid: "Проверьте правильность заполнения полей", from: "Откуда", to: "Куда", select: "Выберите город",
    car: "Ваш автомобиль",
    license: "Водительское удостоверение",
    noLicense: "Не указано",
    seats: "Количество мест",
    comment: "Комментарий",
    commentPlaceholder: "Дополнительная информация для пассажиров",
    driverRequired: "Чтобы опубликовать поездку, зарегистрируйтесь как водитель.",
    localError: "Не удалось сохранить данные. Попробуйте ещё раз.",
    date: "Дата", time: "Время отправления", pickup: "Место посадки", pickupPlaceholder: "Ошский рынок, Западный автовокзал",
    vehicle: "Тип транспорта", price: "Цена за место (сом)", parcelPrice: "Цена доставки посылки (сом)",
    layout: "Схема салона", urgent: "Срочная / ближайшая поездка", save: "Сохранить поездку",
    sedan: "Седан", minivan: "Минивэн", microbus: "Микроавтобус", sprinter: "Sprinter", bus: "Автобус",
  },
  en: {
    newTrip: "New trip", title: "Create a trip", balance: "Balance", topUp: "Please top up your balance",
    invalid: "Please check all required fields", from: "From", to: "To", select: "Select a city",
    car: "Your vehicle",
    license: "Driver's license",
    noLicense: "Not provided",
    seats: "Количество мест",
    comment: "Комментарий",
    commentPlaceholder: "Дополнительная информация для пассажиров",
    driverRequired: "Register as a driver to publish a trip.",
    localError: "Could not save your data. Please try again.",
    date: "Date", time: "Departure time", pickup: "Pickup point", pickupPlaceholder: "Osh Bazaar, West Bus Station",
    vehicle: "Vehicle type", price: "Price per seat (KGS)", parcelPrice: "Parcel delivery price (KGS)",
    layout: "Seat layout", urgent: "Urgent / departing soon", save: "Save trip",
    sedan: "Sedan", minivan: "Minivan", microbus: "Minibus", sprinter: "Sprinter", bus: "Bus",
  },
};

const cities = ["Бишкек", "Нарын", "Ош", "Жалал-Абад", "Каракол", "Талас", "Баткен", "Чолпон-Ата", "Балыкчы", "Кочкор"];
const englishCities: Record<string, string> = {
  "Бишкек": "Bishkek", "Нарын": "Naryn", "Ош": "Osh", "Жалал-Абад": "Jalal-Abad",
  "Каракол": "Karakol", "Талас": "Talas", "Баткен": "Batken", "Чолпон-Ата": "Cholpon-Ata",
  "Балыкчы": "Balykchy", "Кочкор": "Kochkor",
};

export function CreateTripForm({
  lang,
  balance,
  isAuthenticated,
  localMode,
  driverApproved,
  driverCar,
  driverLicense,
  error,
}: {
  lang: Locale;
  balance: number;
  isAuthenticated: boolean;
  localMode: boolean;
  driverApproved: boolean | null;
  driverCar: string;
  driverLicense: string;
  error: string;
}) {
  const router = useRouter();
  const { trips, saveTrips, localSession } = useTrips();
  const [mode, setMode] = useState<SeatMapMode>("SEDAN");
  const [localError, setLocalError] = useState(false);
  const approvalPending = driverApproved === false ||
    (localSession?.role === "DRIVER" && localSession.verified !== true);
  const t = translations[lang];
  const seatCount = mode === "SEDAN" ? 4 : mode === "MINIVAN" ? 6 : mode === "SPRINTER" ? 15 : 30;
  const cityLabel = (city: string) => lang === "en" ? englishCities[city] : lang === "ru" && city === "Жалал-Абад" ? "Джалал-Абад" : city;
  const carSummary = driverCar || [localSession?.carModel, localSession?.carNumber].filter(Boolean).join(" · ");
  const licenseSummary = driverLicense || localSession?.licenseNumber || t.noLicense;

  return (
    <div className="three-d-card mx-auto max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{t.newTrip}</p>
          <h1 className="mt-1 text-3xl font-bold">{t.title}</h1>
        </div>
        <span className="rounded-xl bg-[#EDE9FE] px-4 py-2 text-sm font-bold text-[#6D28D9]">{t.balance}: {balance} сом</span>
      </div>
      {balance <= 0 && <div className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 font-bold text-red-700">{t.topUp}</div>}
      {error === "validation" && <div className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-red-700">{t.invalid}</div>}
      {error === "approval" && <div role="status" className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">{lang === "en" ? "Your driver application is waiting for administrator approval." : lang === "ru" ? "Анкета водителя ожидает одобрения администратора." : "Айдоочунун анкетасы администратордун жактыруусун күтүп жатат."}</div>}
      <div className="mt-4 grid gap-3 rounded-xl bg-[var(--soft)] p-4 text-sm sm:grid-cols-2">
        <p><span className="font-bold">{t.license}:</span> {licenseSummary}</p>
        <p><span className="font-bold">{t.car}:</span> {carSummary || t.noLicense}</p>
        <p><span className="font-bold">{t.seats}:</span> {seatCount}</p>
      </div>
      {localError && <p role="alert" className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">{t.localError}</p>}

      {approvalPending ? (
        <div role="status" className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 font-semibold text-amber-900">
          {lang === "en" ? "Your driver application is waiting for administrator approval. Trip creation will be available after approval." : lang === "ru" ? "Заявка водителя ожидает одобрения администратора. Добавление поездок откроется после одобрения." : "Айдоочунун арызы администратордун жактыруусун күтүп жатат. Жактырылгандан кийин каттам кошууга болот."}
        </div>
      ) : (
      <form action={createTrip} onSubmit={(event) => {
        if (isAuthenticated && !localMode) return;
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        try {
          const storedSession = JSON.parse(localStorage.getItem("gettik-session") || "null") as { role?: string; verified?: boolean } | null;
          if (storedSession?.role !== "DRIVER") {
            router.push(`/${lang}/auth?mode=register&role=DRIVER&next=driver-onboarding`);
            return;
          }
          if (storedSession.verified !== true) {
            setLocalError(true);
            return;
          }
          saveTrips([...trips, {
            id: `local-${Date.now()}`,
            fromCity: String(data.get("fromCity") || ""),
            toCity: String(data.get("toCity") || ""),
            date: String(data.get("date") || ""),
            departureTime: String(data.get("departureTime") || ""),
            vehicleType: String(data.get("vehicleType") || "Седан"),
            seatMap: mode,
            totalSeats: seatCount,
            availableSeats: seatCount,
            price: Number(data.get("price")),
            parcelPrice: Number(data.get("parcelPrice")),
            comment: String(data.get("comment") || "").trim(),
            pickupPoint: String(data.get("pickupPoint") || ""),
            urgent: data.get("urgent") === "on",
          }]);
          router.push(`/${lang}/driver-trips`);
        } catch {
          setLocalError(true);
        }
      }} className="mt-6">
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="seatMap" value={mode} />
        <input type="hidden" name="totalSeats" value={seatCount} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1"><span className="text-sm font-bold">{t.from}</span><select name="fromCity" required className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3"><option value="">{t.select}</option>{cities.map((city) => <option key={city} value={city}>{cityLabel(city)}</option>)}</select></label>
          <label className="space-y-1"><span className="text-sm font-bold">{t.to}</span><select name="toCity" required className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3"><option value="">{t.select}</option>{cities.map((city) => <option key={city} value={city}>{cityLabel(city)}</option>)}</select></label>
          <label className="space-y-1"><span className="text-sm font-bold">{t.date}</span><input name="date" type="date" required className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3" /></label>
          <label className="space-y-1"><span className="text-sm font-bold">{t.time}</span><input name="departureTime" type="time" required className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3" /></label>
          <label className="space-y-1"><span className="text-sm font-bold">{t.pickup}</span><input name="pickupPoint" required placeholder={t.pickupPlaceholder} className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3" /></label>
          <label className="space-y-1"><span className="text-sm font-bold">{t.vehicle}</span><select name="vehicleType" value={mode} onChange={(event) => setMode(event.target.value as SeatMapMode)} required className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3"><option value="SEDAN">{t.sedan}</option><option value="MINIVAN">{t.minivan} / {t.microbus}</option><option value="SPRINTER">{t.sprinter}</option><option value="BUS">{t.bus}</option></select></label>
          <label className="space-y-1"><span className="text-sm font-bold">{t.price}</span><input name="price" type="number" min={1} required className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3" /></label>
          <label className="space-y-1"><span className="text-sm font-bold">{t.parcelPrice}</span><input name="parcelPrice" type="number" min={1} required className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3" /></label>
        </div>

        <label className="mt-4 block space-y-1">
          <span className="text-sm font-bold">{t.comment}</span>
          <textarea
            name="comment"
            rows={3}
            maxLength={500}
            placeholder={t.commentPlaceholder}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3"
          />
        </label>

        <fieldset className="mt-6">
          <legend className="mb-3 text-sm font-bold">{t.layout}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {([
              ["SEDAN", `4 ${lang === "en" ? "seats" : lang === "ru" ? "места" : "орун"} · ${t.sedan}`],
              ["MINIVAN", `6 ${lang === "en" ? "seats" : lang === "ru" ? "мест" : "орун"} · ${t.minivan}`],
              ["SPRINTER", `15 ${lang === "en" ? "seats" : lang === "ru" ? "мест" : "орун"} · ${t.sprinter}`],
              ["BUS", `30 ${lang === "en" ? "seats" : lang === "ru" ? "мест" : "орун"} · ${t.bus}`],
            ] as [SeatMapMode, string][]).map(([value, label]) => (
              <button key={value} type="button" onClick={() => setMode(value)} className={`rounded-xl border px-3 py-3 text-sm font-bold ${mode === value ? "border-[#7C3AED] bg-[#EDE9FE] text-[#6D28D9]" : "border-[var(--border)]"}`}>{label}</button>
            ))}
          </div>
        </fieldset>

        <div className="mt-5">
          <SeatMap mode={mode} occupied={[]} selected={[]} onToggle={() => {}} locale={lang} interactive={false} />
        </div>
        <label className="mt-5 flex items-center gap-3 rounded-xl bg-[var(--soft)] p-4 text-sm font-bold">
          <input type="checkbox" name="urgent" className="h-4 w-4 accent-[#7C3AED]" />
          {t.urgent}
        </label>
        <button type="submit" disabled={balance <= 0} className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] py-3.5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
          {t.save}
        </button>
      </form>
      )}
    </div>
  );
}
