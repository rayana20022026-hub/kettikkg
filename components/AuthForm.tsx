"use client";

import { useState, useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { register, login, requestPasswordReset, type AuthState, type ResetState } from "@/lib/actions/auth";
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
    email: "Email",
    emailPlaceholder: "azamat@example.com",
    phone: "Номер телефона (необязательно)",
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
    forgotPassword: "Забыли пароль?",
    forgotTitle: "Восстановление пароля",
    forgotDesc: "Введите email, привязанный к вашему аккаунту. Мы отправим ссылку для сброса пароля.",
    forgotSubmit: "Отправить ссылку",
    forgotBack: "Назад",
    forgotSentTitle: "Письмо отправлено!",
    forgotSentDesc: "Проверьте вашу почту и перейдите по ссылке в письме. Ссылка действует 1 час.",
    forgotNoEmail: "Не получили письмо? Проверьте папку «Спам» или запросите снова.",
  },
  kg: {
    loginTab: "Кирүү",
    registerTab: "Катталуу",
    fullName: "Аты-жөнү",
    fullNamePlaceholder: "Азамат Бакытбеков",
    email: "Email",
    emailPlaceholder: "azamat@example.com",
    phone: "Телефон номери (кошумча)",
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
    forgotPassword: "Сырсөздү унуттуңузбу?",
    forgotTitle: "Сырсөздү калыбына келтирүү",
    forgotDesc: "Аккаунтуңузга байланган emailди жазыңыз. Сырсөздү баштапкы абалга келтирүү шилтемесин жөнөтөбүз.",
    forgotSubmit: "Шилтеме жөнөтүү",
    forgotBack: "Артка",
    forgotSentTitle: "Кат жөнөтүлдү!",
    forgotSentDesc: "Почтаңызды текшерип, каттагы шилтемеге өтүңүз. Шилтеме 1 саатка жарактуу.",
    forgotNoEmail: "Кат келбедиби? «Спам» папкасын текшериңиз же кайра суранып көрүңүз.",
  },
  en: {
    loginTab: "Sign In",
    registerTab: "Sign Up",
    fullName: "Full Name",
    fullNamePlaceholder: "Azamat Bakytbekov",
    email: "Email",
    emailPlaceholder: "azamat@example.com",
    phone: "Phone Number (optional)",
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
    forgotPassword: "Forgot password?",
    forgotTitle: "Reset password",
    forgotDesc: "Enter the email linked to your account. We'll send you a reset link.",
    forgotSubmit: "Send reset link",
    forgotBack: "Back",
    forgotSentTitle: "Email sent!",
    forgotSentDesc: "Check your inbox and follow the link. It expires in 1 hour.",
    forgotNoEmail: "Didn't receive it? Check your spam folder or request again.",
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
  const [showForgot, setShowForgot] = useState(false);
  const [pendingLocalRegistration, setPendingLocalRegistration] = useState<Record<string, unknown> | null>(null);

  const [registerState, registerAction, registerPending] = useActionState<AuthState, FormData>(register, undefined);
  const [loginState, loginAction, loginPending] = useActionState<AuthState, FormData>(login, undefined);
  const [resetState, resetAction, resetPending] = useActionState<ResetState, FormData>(requestPasswordReset, undefined);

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
            /* ignore */
          }
          documents[String(pendingLocalRegistration.email || pendingLocalRegistration.phone)] = {
            about: pendingLocalRegistration.about,
            savedAt: new Date().toISOString(),
          };
          localStorage.setItem("gettik-driver-documents", JSON.stringify(documents));
        } catch (storageError) {
          if (registerState.localFallback) throw storageError;
        }
      }
      let localUser: Record<string, unknown> = pendingLocalRegistration;
      if (registerState.localFallback) {
        let users: Array<Record<string, unknown>> = [];
        try {
          users = JSON.parse(localStorage.getItem("gettik-users") || "[]");
        } catch {
          /* ignore */
        }
        localUser = {
          ...pendingLocalRegistration,
          id: `local-${Date.now()}`,
          verified: false,
          driverStatus: pendingLocalRegistration.role === "DRIVER" ? "pending" : "none",
        };
        localStorage.setItem("gettik-users", JSON.stringify([
          ...users.filter((u) => u.email !== localUser.email),
          localUser,
        ]));
        localStorage.setItem("gettik-session", JSON.stringify({
          id: localUser.id,
          fullName: localUser.fullName,
          email: localUser.email,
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
            : next && (next === `/${locale}` || next.startsWith(`/${locale}/`) || next.startsWith(`/${locale}?`))
              ? next
              : `/${locale}`,
      );
    } catch {
      window.setTimeout(() => {
        setClientError(
          locale === "en"
            ? "Could not save the demo account in this browser."
            : locale === "ru"
              ? "Не удалось сохранить демо-аккаунт в этом браузере."
              : "Демо-аккаунтту бул браузерде сактоо мүмкүн болгон жок.",
        );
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
      <div className="auth-card three-d-card relative rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg overflow-hidden">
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

        {/* Error / message banner */}
        {(state?.message || clientError) && (
          <div role="alert" className="mx-6 mt-4 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
            {clientError || state?.message}
          </div>
        )}

        {/* ── LOGIN FORM ── */}
        {tab === "login" && (
          <form
            action={loginAction}
            onSubmit={(event) => {
              const data = new FormData(event.currentTarget);
              const emailOrPhone = String(data.get("email") || "").trim().toLowerCase();
              const password = String(data.get("password") || "");
              try {
                const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as Array<{
                  email?: string;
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
                const found = users.find(
                  (u) =>
                    (u.email === emailOrPhone || u.phone === emailOrPhone) &&
                    (!u.password || u.password === password),
                );
                if (found) {
                  event.preventDefault();
                  localStorage.setItem("gettik-session", JSON.stringify({
                    id: found.id,
                    fullName: found.fullName,
                    email: found.email,
                    phone: found.phone,
                    role: found.role,
                    balance: found.balance ?? 1000,
                    verified: found.verified === true,
                    licenseNumber: found.licenseNumber,
                    carModel: found.carModel,
                    carNumber: found.carNumber,
                  }));
                  window.dispatchEvent(new Event("gettik-session-change"));
                  router.push(
                    next && (next === `/${locale}` || next.startsWith(`/${locale}/`) || next.startsWith(`/${locale}?`))
                      ? next
                      : `/${locale}`,
                  );
                }
              } catch {
                localStorage.removeItem("gettik-users");
              }
            }}
            className="px-6 pb-8 pt-5 space-y-4"
          >
            <input type="hidden" name="lang" value={locale} />
            {next && <input type="hidden" name="next" value={next} />}

            <Field label={t.email} error={loginState?.errors?.email?.[0]}>
              <input
                name="email"
                type="text"
                required
                autoComplete="email"
                placeholder={t.emailPlaceholder}
                className={inputCls(!!loginState?.errors?.email)}
              />
            </Field>

            <Field label={t.password} error={loginState?.errors?.password?.[0]}>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder={t.passwordPlaceholder}
                className={inputCls(!!loginState?.errors?.password)}
              />
            </Field>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowForgot(true)}
                className="text-xs font-semibold text-[#7C3AED] hover:underline"
              >
                {t.forgotPassword}
              </button>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-60 transition-colors"
            >
              {pending ? "..." : t.submitLogin}
            </button>

            <div className="relative flex items-center my-1">
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
              <span className="mx-3 text-xs text-[#0F2922]/40 dark:text-white/40 font-medium">
                {locale === "en" ? "or" : "или"}
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
            </div>

            <GoogleButton locale={locale} role="PASSENGER" next={next} />

            <p className="text-center text-sm text-[#0F2922]/50 dark:text-white/50">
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

        {/* ── REGISTER FORM ── */}
        {tab === "register" && (
          <form
            action={registerAction}
            onSubmit={(event) => {
              if (!event.currentTarget.checkValidity()) return;
              if (clientError) {
                event.preventDefault();
                return;
              }
              const data = new FormData(event.currentTarget);
              setClientError("");
              try {
                const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as Array<{ email?: string }>;
                const email = String(data.get("email") || "").trim().toLowerCase();
                if (users.some((u) => u.email === email)) {
                  event.preventDefault();
                  setClientError(
                    locale === "en"
                      ? "This email is already registered."
                      : locale === "ru"
                        ? "Этот email уже зарегистрирован."
                        : "Бул email катталган.",
                  );
                  return;
                }
              } catch {
                /* ignore */
              }
              setPendingLocalRegistration({
                fullName: String(data.get("fullName") || "").trim(),
                email: String(data.get("email") || "").trim().toLowerCase(),
                phone: String(data.get("phone") || "").trim() || null,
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
            }}
            className="px-6 pb-8 pt-5 space-y-4"
          >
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
                  {next === "driver-onboarding" && (
                    <p className="text-[var(--muted)]">{t.driverNextStep}</p>
                  )}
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
                autoComplete="name"
                placeholder={t.fullNamePlaceholder}
                className={inputCls(!!registerState?.errors?.fullName)}
              />
            </Field>

            <Field label={t.email} error={registerState?.errors?.email?.[0]}>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder={t.emailPlaceholder}
                className={inputCls(!!registerState?.errors?.email)}
              />
            </Field>

            <Field label={t.phone} error={registerState?.errors?.phone?.[0]}>
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder={t.phonePlaceholder}
                className={inputCls(!!registerState?.errors?.phone)}
              />
            </Field>

            <Field label={t.password} error={registerState?.errors?.password?.[0]}>
              <input
                name="password"
                type="password"
                required
                autoComplete="new-password"
                placeholder={t.passwordPlaceholder}
                className={inputCls(!!registerState?.errors?.password)}
              />
            </Field>

            {/* Driver-only fields */}
            {role === "DRIVER" && (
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
                    placeholder={
                      locale === "en"
                        ? "A few words about your driving experience"
                        : locale === "ru"
                          ? "Коротко расскажите о себе и водительском опыте"
                          : "Өзүңүз жана айдоочулук тажрыйбаңыз жөнүндө кыскача жазыңыз"
                    }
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
                    placeholder={t.paymentPlaceholder}
                    className={inputCls(!!registerState?.errors?.paymentDetails)}
                  />
                </Field>
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-60 transition-colors"
            >
              {pending ? "..." : t.submitRegister}
            </button>

            <div className="relative flex items-center my-1">
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
              <span className="mx-3 text-xs text-[#0F2922]/40 dark:text-white/40 font-medium">
                {locale === "en" ? "or" : "или"}
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
            </div>

            <GoogleButton locale={locale} role={role} next={next} />

            <p className="text-center text-sm text-[#0F2922]/50 dark:text-white/50">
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

        {/* ── FORGOT PASSWORD OVERLAY ── */}
        {showForgot && (
          <div className="absolute inset-0 z-10 flex flex-col overflow-y-auto rounded-2xl bg-[var(--card)] px-6 pb-8 pt-8">
            <button
              type="button"
              onClick={() => setShowForgot(false)}
              className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              ← {t.forgotBack}
            </button>
            <h2 className="text-xl font-bold">{t.forgotTitle}</h2>
            <p className="mt-1.5 text-sm text-[var(--muted)]">{t.forgotDesc}</p>

            {resetState?.step === "sent" ? (
              <div className="mt-6 rounded-xl border border-[#7C3AED]/30 bg-[#EDE9FE] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6D28D9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <p className="font-bold text-[#6D28D9]">{t.forgotSentTitle}</p>
                </div>
                <p className="text-sm text-[var(--muted)]">{t.forgotSentDesc}</p>
                {resetState.email && (
                  <p className="mt-2 text-sm font-semibold text-[#6D28D9]">
                    📧 {resetState.email}
                  </p>
                )}

                {/* DEV FALLBACK — only shown when SMTP is not configured */}
                {resetState.devResetUrl && (
                  <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3">
                    <p className="text-xs font-bold text-amber-800 uppercase tracking-wide mb-1.5">
                      🛠 Режим разработки — SMTP не настроен
                    </p>
                    <p className="text-xs text-amber-700 mb-2">
                      Ссылка для сброса пароля (действует 1 час):
                    </p>
                    <a
                      href={resetState.devResetUrl}
                      className="block text-xs font-mono text-[#6D28D9] break-all hover:underline"
                    >
                      {resetState.devResetUrl}
                    </a>
                    <p className="mt-2 text-xs text-amber-600">
                      В продакшне эта ссылка отправляется по email. Настройте SMTP_HOST/USER/PASS в .env.
                    </p>
                  </div>
                )}

                <p className="mt-3 text-xs text-[var(--muted)]">{t.forgotNoEmail}</p>
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-2.5 text-sm font-semibold text-white"
                >
                  {t.loginTab}
                </button>
              </div>
            ) : (
              <form action={resetAction} className="mt-5 space-y-4">
                <input type="hidden" name="lang" value={locale} />
                {resetState?.step === "error" && (
                  <div role="alert" className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
                    {resetState.message}
                  </div>
                )}
                <Field label={t.email}>
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t.emailPlaceholder}
                    className={inputCls(false)}
                  />
                </Field>
                <button
                  type="submit"
                  disabled={resetPending}
                  className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {resetPending ? "..." : t.forgotSubmit}
                </button>
              </form>
            )}
          </div>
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

function GoogleButton({
  locale,
  role,
  next,
}: {
  locale: Locale;
  role: Role;
  next?: string;
}) {
  const label =
    locale === "en"
      ? "Continue with Google"
      : locale === "kg"
      ? "Google аркылуу кирүү"
      : "Войти через Google";

  const params = new URLSearchParams({ lang: locale, role });
  if (next) params.set("next", next);

  return (
    <a
      href={`/api/auth/google?${params.toString()}`}
      className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-[#0F2922] shadow-sm transition-colors hover:bg-slate-50 hover:border-slate-300 dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 dark:hover:border-white/20"
    >
      {/* Google G logo */}
      <svg width="18" height="18" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
        <path fill="none" d="M0 0h48v48H0z" />
      </svg>
      {label}
    </a>
  );
}
