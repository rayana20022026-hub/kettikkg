"use client";

import { useState, useActionState } from "react";
import { useRouter } from "next/navigation";
import { register, login, type AuthState } from "@/lib/actions/auth";
import { Logo } from "@/components/Logo";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

type Tab = "login" | "register";
type Role = "PASSENGER" | "DRIVER";

const labels = {
  ru: {
    loginTab: "Войти",
    registerTab: "Зарегистрироваться",
    fullName: "Имя и фамилия",
    fullNamePlaceholder: "Азамат Бакытбеков",
    phone: "Номер телефона",
    phonePlaceholder: "+996 700 000 000",
    password: "Пароль",
    passwordPlaceholder: "Минимум 6 символов",
    roleLabel: "Роль",
    passenger: "Пассажир",
    driver: "Водитель",
    carModel: "Марка автомобиля",
    carModelPlaceholder: "Honda Stepwgn",
    carNumber: "Гос. номер",
    carNumberPlaceholder: "01 KG 234",
    totalSeats: "Количество мест",
    paymentDetails: "Реквизит (MBank / O!Деньги)",
    paymentPlaceholder: "+996 700 000 000",
    submitLogin: "Войти",
    submitRegister: "Зарегистрироваться",
    noAccount: "Нет аккаунта?",
    hasAccount: "Уже есть аккаунт?",
    driverBonus: "Бонус 1000 сом при регистрации!",
    driverNextStep: "После регистрации укажите маршрут, дату и время поездки.",
  },
  kg: {
    loginTab: "Кирүү",
    registerTab: "Катталуу",
    fullName: "Аты-жөнү",
    fullNamePlaceholder: "Азамат Бакытбеков",
    phone: "Телефон номери",
    phonePlaceholder: "+996 700 000 000",
    password: "Сырсөз",
    passwordPlaceholder: "Минимум 6 символ",
    roleLabel: "Роль",
    passenger: "Жүргүнчү",
    driver: "Айдоочу",
    carModel: "Унаанын маркасы",
    carModelPlaceholder: "Honda Stepwgn",
    carNumber: "Мамлекеттик номери",
    carNumberPlaceholder: "01 KG 234",
    totalSeats: "Жалпы орундар",
    paymentDetails: "Реквизит (МБанк / О!Деньги)",
    paymentPlaceholder: "+996 700 000 000",
    submitLogin: "Кирүү",
    submitRegister: "Катталуу",
    noAccount: "Аккаунт жокпу?",
    hasAccount: "Аккаунтуңуз барбы?",
    driverBonus: "Катталганда 1000 сом бонус!",
    driverNextStep: "Катталгандан кийин маршрутуңузду, күнүн жана жөнөө убактысын көрсөтүңүз.",
  },
  en: {
    loginTab: "Sign In",
    registerTab: "Sign Up",
    fullName: "Full Name",
    fullNamePlaceholder: "Azamat Bakytbekov",
    phone: "Phone Number",
    phonePlaceholder: "+996 700 000 000",
    password: "Password",
    passwordPlaceholder: "Minimum 6 characters",
    roleLabel: "Role",
    passenger: "Passenger",
    driver: "Driver",
    carModel: "Car Model",
    carModelPlaceholder: "Honda Stepwgn",
    carNumber: "License Plate",
    carNumberPlaceholder: "01 KG 234",
    totalSeats: "Total Seats",
    paymentDetails: "Payment Details (MBank / O!Money)",
    paymentPlaceholder: "+996 700 000 000",
    submitLogin: "Sign In",
    submitRegister: "Sign Up",
    noAccount: "No account?",
    hasAccount: "Already have an account?",
    driverBonus: "1000 som bonus on registration!",
    driverNextStep: "After registration, add your route, travel date, and departure time.",
  },
};

export function AuthForm({
  locale,
  notice,
  initialTab = "login",
  initialRole = "PASSENGER",
  next,
}: {
  locale: Locale;
  notice?: string;
  initialTab?: Tab;
  initialRole?: Role;
  next?: string;
}) {
  const router = useRouter();
  const t = labels[locale] ?? labels.ru;
  const [tab, setTab] = useState<Tab>(initialTab);
  const [role, setRole] = useState<Role>(initialRole);

  const [registerState, registerAction, registerPending] = useActionState<AuthState, FormData>(
    register,
    undefined
  );
  const [loginState, loginAction, loginPending] = useActionState<AuthState, FormData>(
    login,
    undefined
  );

  const state = tab === "login" ? loginState : registerState;
  const pending = tab === "login" ? loginPending : registerPending;

  return (
    <div className="w-full max-w-md">
      {notice && (
        <div className="mb-4 rounded-xl border border-[#F59E0B]/30 bg-[#FEF3C7] px-4 py-3 text-sm font-bold text-[#92400E]">
          {notice}
        </div>
      )}
      {/* Card */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg overflow-hidden">
        {/* Logo */}
        <div className="flex justify-center pt-8 pb-2">
          <div className="flex items-center gap-2.5">
            <Logo className="h-10 w-10" />
            <span className="text-xl font-bold tracking-tight text-[#0F2922]">
              GETTIK<span className="text-[#7C3AED]">.KG</span>
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 mt-4 mx-6">
          {(["login", "register"] as Tab[]).map((t_) => (
            <button
              key={t_}
              type="button"
              onClick={() => setTab(t_)}
              className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${
                tab === t_
                  ? "border-b-2 border-[#7C3AED] text-[#7C3AED]"
                  : "text-[#0F2922]/50 hover:text-[#0F2922]"
              }`}
            >
              {t_ === "login" ? t.loginTab : t.registerTab}
            </button>
          ))}
        </div>

        {/* Error message */}
        {state?.message && (
          <div className="mx-6 mt-4 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
            {state.message}
          </div>
        )}

        {/* LOGIN FORM */}
        {tab === "login" && (
          <form action={loginAction} onSubmit={(event) => {
            const data = new FormData(event.currentTarget);
            const phone = String(data.get("phone") || "").trim();
            const password = String(data.get("password") || "");
            try {
              const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as Array<{
                phone?: string;
                password?: string;
                role?: Role;
                fullName?: string;
                balance?: number;
              }>;
              const found = users.find((item) =>
                item.phone === phone && (!item.password || item.password === password),
              );
              if (found) {
                event.preventDefault();
                localStorage.setItem("gettik-session", JSON.stringify({
                  fullName: found.fullName,
                  phone: found.phone,
                  role: found.role,
                  balance: found.balance ?? 1000,
                }));
                window.dispatchEvent(new Event("gettik-session-change"));
                router.push(`/${locale}`);
              }
            } catch {
              localStorage.removeItem("gettik-users");
            }
          }} className="px-6 pb-8 pt-5 space-y-4">
            <input type="hidden" name="lang" value={locale} />

            <Field label={t.phone} error={loginState?.errors?.phone?.[0]}>
              <input
                name="phone"
                type="tel"
                required
                placeholder={t.phonePlaceholder}
                className={inputCls(!!loginState?.errors?.phone)}
              />
            </Field>

            <Field label={t.password} error={loginState?.errors?.password?.[0]}>
              <input
                name="password"
                type="password"
                required
                placeholder={t.passwordPlaceholder}
                className={inputCls(!!loginState?.errors?.password)}
              />
            </Field>

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-60 transition-colors"
            >
              {pending ? "..." : t.submitLogin}
            </button>

            <p className="text-center text-sm text-[#0F2922]/50">
              {t.noAccount}{" "}
              <button
                type="button"
                onClick={() => setTab("register")}
                className="font-semibold text-[#7C3AED] hover:underline"
              >
                {t.registerTab}
              </button>
            </p>
          </form>
        )}

        {/* REGISTER FORM */}
        {tab === "register" && (
          <form action={registerAction} onSubmit={(event) => {
            if (!event.currentTarget.checkValidity()) return;
            const data = new FormData(event.currentTarget);
            let users: Array<Record<string, unknown>> = [];
            try { users = JSON.parse(localStorage.getItem("gettik-users") || "[]"); } catch { users = []; }
            users.push({
              fullName: data.get("fullName"),
              phone: data.get("phone"),
              role: data.get("role"),
              password: data.get("password"),
              balance: data.get("role") === "DRIVER" ? Number(data.get("initialBalance") || 1000) : 1000,
              carModel: data.get("carModel") || null,
              carNumber: data.get("carNumber") || null,
              paymentDetails: data.get("paymentDetails") || null,
              createdAt: new Date().toISOString(),
            });
            localStorage.setItem("gettik-users", JSON.stringify(users));
            localStorage.setItem("gettik-session", JSON.stringify({
              fullName: data.get("fullName"),
              phone: data.get("phone"),
              role: data.get("role"),
              balance: data.get("role") === "DRIVER" ? Number(data.get("initialBalance") || 1000) : 1000,
            }));
            window.dispatchEvent(new Event("gettik-session-change"));
          }} className="px-6 pb-8 pt-5 space-y-4">
            <input type="hidden" name="lang" value={locale} />
            <input type="hidden" name="role" value={role} />
            {next && <input type="hidden" name="next" value={next} />}

            {/* Role selector */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#0F2922]/50">
                {t.roleLabel}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(["PASSENGER", "DRIVER"] as Role[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`rounded-xl border py-2.5 text-sm font-semibold transition-all ${
                      role === r
                        ? "border-[#7C3AED] bg-[#EDE9FE] text-[#6D28D9]"
                        : "border-slate-200 text-[#0F2922]/60 hover:border-slate-300"
                    }`}
                  >
                    {r === "PASSENGER" ? t.passenger : t.driver}
                  </button>
                ))}
              </div>
              {role === "DRIVER" && (
                <div className="mt-1.5 space-y-1 text-xs font-medium text-[#0D9488]">
                  <p>🎁 {t.driverBonus}</p>
                  {next === "driver-onboarding" && <p className="text-[var(--muted)]">{t.driverNextStep}</p>}
                </div>
              )}
              {registerState?.errors?.role && (
                <p className="mt-1 text-xs text-red-600">{registerState.errors.role[0]}</p>
              )}
            </div>

            <Field label={t.fullName} error={registerState?.errors?.fullName?.[0]}>
              <input
                name="fullName"
                type="text"
                required
                placeholder={t.fullNamePlaceholder}
                className={inputCls(!!registerState?.errors?.fullName)}
              />
            </Field>

            <Field label={t.phone} error={registerState?.errors?.phone?.[0]}>
              <input
                name="phone"
                type="tel"
                required
                placeholder={t.phonePlaceholder}
                className={inputCls(!!registerState?.errors?.phone)}
              />
            </Field>

            <Field label={t.password} error={registerState?.errors?.password?.[0]}>
              <input
                name="password"
                type="password"
                required
                placeholder={t.passwordPlaceholder}
                className={inputCls(!!registerState?.errors?.password)}
              />
            </Field>

            {/* Driver-only fields */}
            {role === "DRIVER" && (
              <>
                <div className="border-t border-slate-100 pt-3 space-y-4">
                  <Field label={t.carModel} error={registerState?.errors?.carModel?.[0]}>
                    <input
                      name="carModel"
                      type="text"
                      required
                      placeholder={t.carModelPlaceholder}
                      className={inputCls(!!registerState?.errors?.carModel)}
                    />
                  </Field>

                  <div className="grid grid-cols-2 gap-3">
                    <Field label={t.carNumber} error={registerState?.errors?.carNumber?.[0]}>
                      <input
                        name="carNumber"
                        type="text"
                        required
                        placeholder={t.carNumberPlaceholder}
                        className={inputCls(!!registerState?.errors?.carNumber)}
                      />
                    </Field>
                    <Field label={t.totalSeats} error={registerState?.errors?.totalSeats?.[0]}>
                      <input
                        name="totalSeats"
                        type="number"
                        required
                        min={1}
                        max={20}
                        placeholder="4"
                        className={inputCls(!!registerState?.errors?.totalSeats)}
                      />
                    </Field>
                  </div>

                  <Field label={t.paymentDetails} error={registerState?.errors?.paymentDetails?.[0]}>
                    <input
                      name="paymentDetails"
                      type="text"
                      required
                      placeholder={t.paymentPlaceholder}
                      className={inputCls(!!registerState?.errors?.paymentDetails)}
                    />
                  </Field>
                  <Field label={locale === "kg" ? "Баштапкы баланс (сом)" : locale === "en" ? "Starting balance (som)" : "Начальный баланс (сом)"}>
                    <input
                      name="initialBalance"
                      type="number"
                      min={0}
                      defaultValue={1000}
                      className={inputCls(false)}
                    />
                  </Field>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-60 transition-colors"
            >
              {pending ? "..." : t.submitRegister}
            </button>

            <p className="text-center text-sm text-[#0F2922]/50">
              {t.hasAccount}{" "}
              <button
                type="button"
                onClick={() => setTab("login")}
                className="font-semibold text-[#7C3AED] hover:underline"
              >
                {t.loginTab}
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold uppercase tracking-wide text-[#0F2922]/50">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function inputCls(hasError: boolean) {
  return `w-full rounded-xl border px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors placeholder:text-slate-400 focus:ring-2 focus:ring-[#7C3AED]/20 ${
    hasError
      ? "border-red-300 bg-red-50"
      : "border-[var(--border)] bg-[var(--card)] focus:border-[#7C3AED]"
  }`;
}
