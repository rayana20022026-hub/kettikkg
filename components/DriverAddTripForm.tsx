"use client";

import { useActionState, useState } from "react";
import { driverCreateTrip } from "@/lib/actions/driver";

const cities = [
  "Бишкек",
  "Нарын",
  "Ош",
  "Жалал-Абад",
  "Каракол",
  "Талас",
  "Баткен",
  "Чолпон-Ата",
  "Балыкчы",
  "Кочкор",
];

const pickupPoints = [
  "Батыш автобекети (Западный автовокзал)",
  "Ош базары",
  "Каракол автобекети",
  "Восточный автовокзал",
  "Ала-Тоо аянты",
];

const vehicleTypes = [
  { value: "Седан",    max: 4,  label: "Седан" },
  { value: "Минивэн",  max: 6,  label: "Минивэн" },
  { value: "Sprinter", max: 15, label: "Sprinter" },
  { value: "Автобус",  max: 30, label: "Автобус" },
];

const i18n = {
  ru: {
    eyebrow: "Новая поездка", title: "Добавить поездку",
    intro: "Поездка сразу появится на странице «Поездки» в блоке «Сегодня», «Завтра» или в блоке своей даты. Когда время отправления пройдёт, она автоматически скроется из актуальных и перейдёт в архив во вкладке «Я».",
    success: (n: number) => `Поездка опубликована — свободно мест: ${n}. Пассажиры уже видят её на странице «Поездки».`,
    another: "+ Ещё поездка", from: "Откуда (город)", to: "Куда (город)", chooseCity: "Выберите город",
    date: "Дата отправления", time: "Время отправления", pickup: "Точка посадки", pickupHint: "Например: Западный автовокзал",
    vehicleType: "Тип кузова", upTo: (n: number) => `до ${n} мест`, model: "Марка / модель", modelHint: "Из вашего профиля — можно изменить",
    seats: "Всего мест для пассажиров", seatsHint: (v: string, n: number) => `Максимум для «${v}»: ${n}`,
    price: "Цена за 1 место (сом)", parcelPrice: "Цена за посылку (сом)", parcelHint: "Необязательно; действует при включённой опции «Посылки»",
    comment: "Комментарий", commentPh: "Багажник, кондиционер, выезд точно по времени…",
    parcel: "📦 Перевозка посылок", luggage: "🧳 Багажник", ac: "❄️ Кондиционер", urgent: "⚡ Срочно · ближайшая поездка",
    yourCar: "Ваш авто:", license: "Удост.:", publishing: "Публикуем…", publish: "Опубликовать поездку",
  },
  kg: {
    eyebrow: "Жаңы сапар", title: "Сапар кошуу",
    intro: "Сапар дароо «Сапарлар» баракчасында «Бүгүн», «Эртең» же өз күнүнүн блогунда көрүнөт. Жөнөө убактысы өткөндө ал актуалдуулардан жашырылып, «Мен» бөлүмүндөгү архивге өтөт.",
    success: (n: number) => `Сапар жарыяланды — бош орун: ${n}. Жүргүнчүлөр аны «Сапарлар» баракчасында көрүп жатышат.`,
    another: "+ Дагы сапар", from: "Кайдан (шаар)", to: "Кайда (шаар)", chooseCity: "Шаарды тандаңыз",
    date: "Жөнөө күнү", time: "Жөнөө убактысы", pickup: "Отуруу жайы", pickupHint: "Мисалы: Батыш автобекети",
    vehicleType: "Кузов түрү", upTo: (n: number) => `${n} орунга чейин`, model: "Марка / модель", modelHint: "Профилиңизден — өзгөртсө болот",
    seats: "Жүргүнчүлөр үчүн орун саны", seatsHint: (v: string, n: number) => `«${v}» үчүн эң көп: ${n}`,
    price: "1 орундун баасы (сом)", parcelPrice: "Посылканын баасы (сом)", parcelHint: "Милдеттүү эмес; «Посылкалар» күйгүзүлгөндө иштейт",
    comment: "Комментарий", commentPh: "Багажник, кондиционер, так убагында жөнөө…",
    parcel: "📦 Посылка ташуу", luggage: "🧳 Багажник", ac: "❄️ Кондиционер", urgent: "⚡ Шашылыш · жакынкы сапар",
    yourCar: "Унааңыз:", license: "Күбөлүк:", publishing: "Жарыяланууда…", publish: "Сапарды жарыялоо",
  },
  en: {
    eyebrow: "New trip", title: "Add a trip",
    intro: "The trip appears on the Trips page right away, under “Today”, “Tomorrow” or its own date. Once the departure time has passed it is hidden from current trips and moves to the archive in the “Me” tab.",
    success: (n: number) => `Trip published — ${n} seats free. Passengers can already see it on the Trips page.`,
    another: "+ Another trip", from: "From (city)", to: "To (city)", chooseCity: "Choose a city",
    date: "Departure date", time: "Departure time", pickup: "Pickup point", pickupHint: "For example: Western bus station",
    vehicleType: "Body type", upTo: (n: number) => `up to ${n} seats`, model: "Make / model", modelHint: "From your profile — you can change it",
    seats: "Total passenger seats", seatsHint: (v: string, n: number) => `Maximum for “${v}”: ${n}`,
    price: "Price per seat (KGS)", parcelPrice: "Parcel price (KGS)", parcelHint: "Optional; applies when “Parcels” is on",
    comment: "Comment", commentPh: "Trunk, air conditioning, leaving exactly on time…",
    parcel: "📦 Parcel delivery", luggage: "🧳 Trunk", ac: "❄️ Air conditioning", urgent: "⚡ Urgent · next departure",
    yourCar: "Your car:", license: "License:", publishing: "Publishing…", publish: "Publish trip",
  },
} as const;
type Lang = keyof typeof i18n;

// Bishkek "today" in YYYY-MM-DD
function todayIso() {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Bishkek" }));
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.75rem 1rem",
  borderRadius: "0.75rem",
  border: "1px solid #E5E7EB",
  background: "#F9FAFB",
  fontSize: "0.9375rem",
  color: "#1E1B2E",
  outline: "none",
  boxSizing: "border-box",
};

function Field({
  label,
  hint,
  children,
  required,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label style={{ display: "block" }}>
      <span
        style={{
          display: "block",
          fontSize: "0.8125rem",
          fontWeight: 700,
          color: "#374151",
          marginBottom: "0.375rem",
        }}
      >
        {label}
        {required && <span style={{ color: "#EF4444", marginLeft: "0.25rem" }}>*</span>}
      </span>
      {children}
      {hint && (
        <span style={{ display: "block", marginTop: "0.25rem", fontSize: "0.72rem", color: "#9CA3AF" }}>
          {hint}
        </span>
      )}
    </label>
  );
}

export function DriverAddTripForm({
  lang = "ru",
  carModel,
  carNumber,
  licenseNumber,
}: {
  lang?: string;
  carModel: string;
  carNumber: string;
  licenseNumber: string;
}) {
  const t = i18n[(lang in i18n ? lang : "ru") as Lang];
  const [state, formAction, pending] = useActionState(driverCreateTrip, undefined);
  const [vehicleType, setVehicleType] = useState("Седан");
  const [seatCount, setSeatCount] = useState(4);
  const [successKey, setSuccessKey] = useState(0);

  const selectedVehicle =
    vehicleTypes.find((v) => v.value === vehicleType) ?? vehicleTypes[0];

  const isSuccess = state && "ok" in state && state.ok;
  const isError = state && "error" in state;

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto" }}>
      {/* Header card */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "1.25rem",
          border: "1px solid #E5E7EB",
          padding: "1.5rem",
          marginBottom: "1.25rem",
          boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
        }}
      >
        <p
          style={{
            fontSize: "0.72rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.14em",
            color: "#7C3AED",
            marginBottom: "0.25rem",
          }}
        >
          {t.eyebrow}
        </p>
        <h2
          style={{
            fontSize: "1.5rem",
            fontWeight: 800,
            color: "#1E1B2E",
            margin: 0,
          }}
        >
          {t.title}
        </h2>
        <p
          style={{
            marginTop: "0.5rem",
            fontSize: "0.85rem",
            color: "#6B7280",
            lineHeight: 1.5,
          }}
        >
          {t.intro}
        </p>
      </div>

      {/* Success banner */}
      {isSuccess && (
        <div
          role="status"
          style={{
            background: "#D1FAE5",
            border: "1px solid #6EE7B7",
            borderRadius: "0.875rem",
            padding: "1rem 1.25rem",
            marginBottom: "1rem",
            color: "#065F46",
            fontWeight: 600,
            fontSize: "0.9375rem",
            display: "flex",
            alignItems: "center",
            gap: "0.625rem",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span style={{ flex: 1 }}>
            {t.success(seatCount)}
          </span>
          <button
            type="button"
            onClick={() => setSuccessKey((k) => k + 1)}
            style={{
              background: "rgba(6,95,70,0.1)",
              color: "#065F46",
              border: "none",
              borderRadius: "0.5rem",
              padding: "0.4rem 0.75rem",
              fontWeight: 700,
              fontSize: "0.78rem",
              cursor: "pointer",
            }}
          >
            {t.another}
          </button>
        </div>
      )}

      {/* Error banner */}
      {isError && (
        <div
          role="alert"
          style={{
            background: "#FEE2E2",
            border: "1px solid #FCA5A5",
            borderRadius: "0.875rem",
            padding: "1rem 1.25rem",
            marginBottom: "1rem",
            color: "#991B1B",
            fontWeight: 600,
            fontSize: "0.9375rem",
          }}
        >
          {state.error}
        </div>
      )}

      {/* Form — re-mounted on success via key so all fields reset */}
      <form action={formAction} key={successKey}>
        <div
          style={{
            background: "#ffffff",
            borderRadius: "1.25rem",
            border: "1px solid #E5E7EB",
            padding: "1.5rem",
            boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: "1rem",
            }}
          >
            {/* From / To */}
            <Field label={t.from} required>
              <select name="fromCity" required style={inputStyle} defaultValue="">
                <option value="">{t.chooseCity}</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>

            <Field label={t.to} required>
              <select name="toCity" required style={inputStyle} defaultValue="">
                <option value="">{t.chooseCity}</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>

            {/* Date */}
            <Field label={t.date} required>
              <input
                type="date"
                name="date"
                required
                min={todayIso()}
                style={inputStyle}
              />
            </Field>

            {/* Time */}
            <Field label={t.time} required>
              <input
                type="time"
                name="departureTime"
                required
                style={inputStyle}
              />
            </Field>

            {/* Pickup point */}
            <Field
              label={t.pickup}
              required
              hint={t.pickupHint}
            >
              <input
                type="text"
                name="pickupPoint"
                required
                list="pickup-points"
                placeholder="Батыш автобекети"
                style={inputStyle}
              />
              <datalist id="pickup-points">
                {pickupPoints.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </Field>

            {/* Vehicle type */}
            <Field label={t.vehicleType} required>
              <select
                name="vehicleType"
                required
                value={vehicleType}
                onChange={(e) => {
                  const next = e.target.value;
                  setVehicleType(next);
                  const v = vehicleTypes.find((x) => x.value === next);
                  if (v) setSeatCount(v.max);
                }}
                style={inputStyle}
              >
                {vehicleTypes.map((v) => (
                  <option key={v.value} value={v.value}>
                    {v.label} ({t.upTo(v.max)})
                  </option>
                ))}
              </select>
            </Field>

            {/* Vehicle model */}
            <Field
              label={t.model}
              hint={t.modelHint}
            >
              <input
                type="text"
                name="vehicleModel"
                defaultValue={carModel}
                placeholder="Toyota Noah"
                style={inputStyle}
              />
            </Field>

            {/* Seats */}
            <Field
              label={t.seats}
              required
              hint={t.seatsHint(selectedVehicle.label, selectedVehicle.max)}
            >
              <input
                type="number"
                name="seatCount"
                required
                min={1}
                max={selectedVehicle.max}
                value={seatCount}
                onChange={(e) =>
                  setSeatCount(
                    Math.max(1, Math.min(selectedVehicle.max, Number(e.target.value) || 1)),
                  )
                }
                style={inputStyle}
              />
            </Field>

            {/* Price */}
            <Field label={t.price} required>
              <input
                type="number"
                name="price"
                required
                min={1}
                placeholder="900"
                style={inputStyle}
              />
            </Field>

            {/* Parcel price */}
            <Field label={t.parcelPrice} hint={t.parcelHint}>
              <input
                type="number"
                name="parcelPrice"
                min={0}
                placeholder="500"
                style={inputStyle}
              />
            </Field>
          </div>

          {/* Comment */}
          <div style={{ marginTop: "1rem" }}>
            <Field label={t.comment}>
              <textarea
                name="comment"
                rows={3}
                maxLength={500}
                placeholder={t.commentPh}
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </Field>
          </div>

          {/* Amenities + urgent */}
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "#F3F4F6",
                borderRadius: "0.75rem",
                padding: "0.625rem 0.875rem",
                cursor: "pointer",
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "#374151",
              }}
            >
              <input
                type="checkbox"
                name="hasParcel"
                defaultChecked
                style={{ accentColor: "#7C3AED", width: "1rem", height: "1rem" }}
              />
              {t.parcel}
            </label>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "#F3F4F6",
                borderRadius: "0.75rem",
                padding: "0.625rem 0.875rem",
                cursor: "pointer",
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "#374151",
              }}
            >
              <input
                type="checkbox"
                name="hasLuggage"
                defaultChecked
                style={{ accentColor: "#7C3AED", width: "1rem", height: "1rem" }}
              />
              {t.luggage}
            </label>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "#F3F4F6",
                borderRadius: "0.75rem",
                padding: "0.625rem 0.875rem",
                cursor: "pointer",
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "#374151",
              }}
            >
              <input
                type="checkbox"
                name="hasAC"
                defaultChecked
                style={{ accentColor: "#7C3AED", width: "1rem", height: "1rem" }}
              />
              {t.ac}
            </label>
            {/* URGENT — highlighted like the purple header on /trips */}
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "linear-gradient(135deg, #6D28D9, #8B5CF6)",
                borderRadius: "0.75rem",
                padding: "0.625rem 0.875rem",
                cursor: "pointer",
                fontSize: "0.875rem",
                fontWeight: 700,
                color: "#ffffff",
                boxShadow: "0 2px 10px rgba(109,40,217,0.3)",
              }}
            >
              <input
                type="checkbox"
                name="urgent"
                style={{ accentColor: "#ffffff", width: "1rem", height: "1rem" }}
              />
              {t.urgent}
            </label>
          </div>

          {/* License hint (read-only info) */}
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              gap: "0.75rem",
              flexWrap: "wrap",
              background: "#F9FAFB",
              borderRadius: "0.875rem",
              padding: "0.875rem",
              fontSize: "0.8125rem",
              color: "#6B7280",
            }}
          >
            {carModel && (
              <span>
                <strong>{t.yourCar}</strong> {carModel}
                {carNumber ? ` · ${carNumber}` : ""}
              </span>
            )}
            {licenseNumber && (
              <span>
                <strong>{t.license}</strong> {licenseNumber}
              </span>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={pending}
            style={{
              marginTop: "1.5rem",
              width: "100%",
              padding: "0.9375rem",
              borderRadius: "0.875rem",
              background: "linear-gradient(135deg, #6D28D9, #8B5CF6)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "1rem",
              border: "none",
              cursor: pending ? "not-allowed" : "pointer",
              opacity: pending ? 0.7 : 1,
              boxShadow: "0 4px 14px rgba(109,40,217,0.3)",
              transition: "opacity 0.15s",
            }}
          >
            {pending ? t.publishing : t.publish}
          </button>
        </div>
      </form>
    </div>
  );
}
