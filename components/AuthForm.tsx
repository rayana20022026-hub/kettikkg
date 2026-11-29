"use client";

import { useState, useActionState, useEffect } from "react";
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
    licenseNumber: "Водительское удостоверение",
    licenseNumberPlaceholder: "Номер водительского удостоверения",
    carModel: "Марка автомобиля",
    carModelPlaceholder: "Honda Stepwgn",
    carNumber: "Гос. номер",
    carNumberPlaceholder: "01 KG 234",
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
    licenseNumber: "Айдоочулук күбөлүк",
    licenseNumberPlaceholder: "Айдоочулук күбөлүктүн номери",
    carModel: "Унаанын маркасы",
    carModelPlaceholder: "Honda Stepwgn",
    carNumber: "Мамлекеттик номери",
    carNumberPlaceholder: "01 KG 234",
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
    licenseNumber: "Driver's license",
    licenseNumberPlaceholder: "Driver's license number",
    carModel: "Car Model",
    carModelPlaceholder: "Honda Stepwgn",
    carNumber: "License Plate",
    carNumberPlaceholder: "01 KG 234",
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
  open = false,
  embedded = false,
}: {
  locale: Locale;
  notice?: string;
  initialTab?: Tab;
  initialRole?: Role;
  next?: string;
  open?: boolean;
  embedded?: boolean;
}) {
  const router = useRouter();
  const t = labels[locale] ?? labels.ru;
  const [tab, setTab] = useState<Tab>(initialTab);
  const [role, setRole] = useState<Role>(initialRole);
  const [clientError, setClientError] = useState("");
  const [pendingLocalRegistration, setPendingLocalRegistration] = useState<Record<string, unknown> | null>(null);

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

  function changeTab(nextTab: Tab) {
    setTab(nextTab);
    setClientError("");
    const params = new URLSearchParams();
    if (nextTab === "register") params.set("mode", "register");
    if (nextTab === "register" && role === "DRIVER") params.set("role", "DRIVER");
    if (next) params.set("next", next);
    if (open) params.set("open", "1");
    const query = params.toString();
    if (!embedded) router.replace(`/${locale}/auth${query ? `?${query}` : ""}`, { scroll: false });
  }

  useEffect(() => {
    if ((!registerState?.localFallback && !registerState?.registered) || !pendingLocalRegistration) return;
    try {
      if (pendingLocalRegistration.role === "DRIVER") {
        try {
          let documents: Record<string, unknown> = {};
          try {
            documents = JSON.parse(localStorage.getItem("gettik-driver-documents") || "{}");
          } catch {
            // Replace malformed local metadata while preserving the submitted profile.
          }
          documents[String(pendingLocalRegistration.phone)] = {
            about: pendingLocalRegistration.about,
            savedAt: new Date().toISOString(),
          };
          localStorage.setItem("gettik-driver-documents", JSON.stringify(documents));
        } catch (storageError) {
          if (registerState.localFallback) throw storageError;
          // A database account can still be used if optional browser file storage is unavailable.
        }
      }
      let localUser: Record<string, unknown> = pendingLocalRegistration;
      if (registerState.localFallback) {
        let users: Array<Record<string, unknown>> = [];
        try {
          users = JSON.parse(localStorage.getItem("gettik-users") || "[]");
        } catch {
          // Continue with a clean local account list if its previous snapshot is invalid.
        }
        localUser = {
          ...pendingLocalRegistration,
          id: `local-${Date.now()}`,
          verified: false,
          driverStatus: pendingLocalRegistration.role === "DRIVER" ? "pending" : "none",
        };
        localStorage.setItem("gettik-users", JSON.stringify([
          ...users.filter((user) => user.phone !== localUser.phone),
          localUser,
        ]));
        localStorage.setItem("gettik-session", JSON.stringify({
          id: localUser.id,
          fullName: localUser.fullName,
          phone: localUser.phone,
          role: localUser.role,
          balance: localUser.balance,
          verified: localUser.verified,
          driverStatus: localUser.driverStatus,
          licenseNumber: localUser.licenseNumber,
          carModel: localUser.carModel,
          carNumber: localUser.carNumber,
        }));
        window.dispatchEvent(new Event("gettik-session-change"));
      }
      router.push(
        localUser.role === "DRIVER" && next === "driver-onboarding"
          ? `/${locale}/create-trip?onboarding=1`
          : localUser.role === "DRIVER"
            ? `/${locale}/driver-pending`
            : next && (next === `/${locale}` || next.startsWith(`/${locale}/`) || next.startsWith(`/${locale}?`)) ? next : `/${locale}`,
      );
    } catch {
      window.setTimeout(() => {
        setClientError(locale === "en" ? "Could not save the demo account in this browser." : locale === "ru" ? "Не удалось сохранить демо-аккаунт в этом браузере." : "Демо-аккаунтты бул браузерде сактоо мүмкүн болгон жок.");
      }, 0);
    }
  }, [registerState?.localFallback, registerState?.registered, pendingLocalRegistration, locale, next, router]);

  return (
    <div className="w-full max-w-md">
      {notice && (
        <div className="mb-4 rounded-xl border border-[#F59E0B]/30 bg-[#FEF3C7] px-4 py-3 text-sm font-bold text-[#92400E]">
          {notice}
        </div>
      )}
      {/* Card */}
      <div className="auth-card three-d-card rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg overflow-hidden">
        {/* Logo */}
        <div className="flex justify-center pt-8 pb-2">
          <div className="flex items-center gap-2.5">
            <Logo className="h-10 w-10" />
            <span className="auth-brand-name text-xl font-bold tracking-tight text-[#0F2922]">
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
              onClick={() => changeTab(t_)}
              className={`auth-tab flex-1 py-2.5 text-sm font-semibold transition-colors ${
                tab === t_
                  ? "is-active border-b-2 border-[#7C3AED] text-[#7C3AED]"
                  : "text-[#0F2922]/50 hover:text-[#0F2922]"
              }`}
            >
              {t_ === "login" ? t.loginTab : t.registerTab}
            </button>
          ))}
        </div>

        {/* Error message */}
        {(state?.message || clientError) && (
          <div role="alert" className="mx-6 mt-4 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
            {clientError || state?.message}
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
                verified?: boolean;
                id?: string;
                licenseNumber?: string;
                carModel?: string;
                carNumber?: string;
              }>;
              const found = users.find((item) =>
                item.phone === phone && (!item.password || item.password === password),
              );
              if (found) {
                event.preventDefault();
                localStorage.setItem("gettik-session", JSON.stringify({
                  id: found.id,
                  fullName: found.fullName,
                  phone: found.phone,
                  role: found.role,
                  balance: found.balance ?? 1000,
                  verified: found.verified === true,
                  licenseNumber: found.licenseNumber,
                  carModel: found.carModel,
                  carNumber: found.carNumber,
                }));
                window.dispatchEvent(new Event("gettik-session-change"));
                router.push(next && (next === `/${locale}` || next.startsWith(`/${locale}/`) || next.startsWith(`/${locale}?`)) ? next : `/${locale}`);
              }
            } catch {
              localStorage.removeItem("gettik-users");
            }
          }} className="px-6 pb-8 pt-5 space-y-4">
            <input type="hidden" name="lang" value={locale} />
            {next && <input type="hidden" name="next" value={next} />}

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
                onClick={() => changeTab("register")}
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
            if (clientError) {
              event.preventDefault();
              return;
            }
            const data = new FormData(event.currentTarget);
            setClientError("");
            try {
              const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as Array<{ phone?: string }>;
              const phone = String(data.get("phone") || "").trim();
              if (users.some((user) => user.phone === phone)) {
                event.preventDefault();
                setClientError(locale === "en" ? "This phone number is already registered." : locale === "ru" ? "Этот номер уже зарегистрирован." : "Бул номер катталган.");
                return;
              }
            } catch {
              // Storage may be disabled; database registration should still proceed.
            }
            setPendingLocalRegistration({
              fullName: String(data.get("fullName") || "").trim(),
              phone: String(data.get("phone") || "").trim(),
              password: String(data.get("password") || ""),
              role: String(data.get("role") || "PASSENGER"),
              balance: 1000,
              licenseNumber: String(data.get("licenseNumber") || "").trim(),
              carModel: data.get("carModel") || null,
              carNumber: data.get("carNumber") || null,
              about: String(data.get("about") || "").trim(),
              paymentDetails: data.get("paymentDetails") || null,
              createdAt: new Date().toISOString(),
            });
          }} className="px-6 pb-8 pt-5 space-y-4">
            <input type="hidden" name="lang" value={locale} />
            <input type="hidden" name="role" value={role} />
            {next && <input type="hidden" name="next" value={next} />}

            {/* Role selector */}
            <div>
              <p className="auth-label mb-2 text-xs font-semibold uppercase tracking-wide text-[#0F2922]/50">
                {t.roleLabel}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(["PASSENGER", "DRIVER"] as Role[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`auth-role-button rounded-xl border py-2.5 text-sm font-semibold transition-all ${
                      role === r
                        ? "is-active border-[#7C3AED] bg-[#EDE9FE] text-[#6D28D9]"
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
                  <Field label={t.licenseNumber}>
                    <input
                      name="licenseNumber"
                      type="text"
                      placeholder={t.licenseNumberPlaceholder}
                      className={inputCls(false)}
                    />
                  </Field>
                  <Field label={locale === "en" ? "About you" : locale === "ru" ? "О себе" : "Өзүңүз жөнүндө"}>
                    <textarea
                      name="about"
                      rows={3}
                      maxLength={500}
                      placeholder={locale === "en" ? "A few words about your driving experience" : locale === "ru" ? "Коротко расскажите о себе и водительском опыте" : "Өзүңүз жана айдоочулук тажрыйбаңыз жөнүндө кыскача жазыңыз"}
                      className={inputCls(false)}
                    />
                  </Field>
                  <Field label={t.carModel} error={registerState?.errors?.carModel?.[0]}>
                    <input
                      name="carModel"
                      type="text"
                      required
                      placeholder={t.carModelPlaceholder}
                      className={inputCls(!!registerState?.errors?.carModel)}
                    />
                  </Field>

                  <Field label={t.carNumber} error={registerState?.errors?.carNumber?.[0]}>
                    <input
                      name="carNumber"
                      type="text"
                      required
                      placeholder={t.carNumberPlaceholder}
                      className={inputCls(!!registerState?.errors?.carNumber)}
                    />
                  </Field>

                  <Field label={t.paymentDetails} error={registerState?.errors?.paymentDetails?.[0]}>
                    <input
                      name="paymentDetails"
                      type="text"
                      required
                      placeholder={t.paymentPlaceholder}
                      className={inputCls(!!registerState?.errors?.paymentDetails)}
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
      <label className="auth-label block text-xs font-semibold uppercase tracking-wide text-[#0F2922]/50">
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
