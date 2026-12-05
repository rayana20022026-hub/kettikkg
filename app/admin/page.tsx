"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminAppearanceProvider, AppearanceControls, useAdminAppearance } from "@/components/AdminAppearance";

type Step = "credentials" | "otp" | "done";

const copyByLocale = {
  ru: {
    title: "Вход в админ-панель",
    password: "Пароль",
    checking: "Проверяем...",
    signIn: "Войти",
    sent: "Код отправлен в Telegram",
    codePrompt: "Введите 6-значный код из бота",
    verify: "Подтвердить",
    back: "← Назад",
    done: "Вход выполнен",
    redirect: "Переходим...",
    connection: "Не удалось подключиться к серверу",
    invalidCode: "Введите 6-значный код",
    wrongCode: "Неверный код",
    devNotice: "Режим разработки — код подставлен автоматически",
  },
  kg: {
    title: "Админ-панелге кирүү",
    password: "Сырсөз",
    checking: "Текшерилүүдө...",
    signIn: "Кирүү",
    sent: "Код Telegram'га жөнөтүлдү",
    codePrompt: "Боттон 6 орундуу кодду киргизиңиз",
    verify: "Ырастоо",
    back: "← Артка",
    done: "Кирүү аткарылды",
    redirect: "Өтүүдө...",
    connection: "Серверге туташуу мүмкүн болгон жок",
    invalidCode: "6 орундуу кодду киргизиңиз",
    wrongCode: "Код туура эмес",
    devNotice: "Иштеп чыгуу режими — код автоматтык түрдө коюлду",
  },
  en: {
    title: "Admin sign in",
    password: "Password",
    checking: "Checking...",
    signIn: "Sign in",
    sent: "Code sent to Telegram",
    codePrompt: "Enter the 6-digit code from the bot",
    verify: "Verify",
    back: "← Back",
    done: "Signed in",
    redirect: "Redirecting...",
    connection: "Could not connect to the server",
    invalidCode: "Enter the 6-digit code",
    wrongCode: "Invalid code",
    devNotice: "Dev mode — code was pre-filled automatically",
  },
} as const;

export default function AdminLoginPage() {
  return (
    <AdminAppearanceProvider initialLocale="ru">
      <AdminLoginContent />
    </AdminAppearanceProvider>
  );
}

function AdminLoginContent() {
  const { locale } = useAdminAppearance();
  const copy = copyByLocale[locale];
  const router = useRouter();

  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [devOtpNotice, setDevOtpNotice] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  async function handleCredentials(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password: password.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || copy.wrongCode);
        return;
      }
      // Dev mode: API returns the OTP directly so you don't need Telegram
      if (data.devOtp) {
        const digits = String(data.devOtp).split("");
        setOtp(Array.from({ length: 6 }, (_, i) => digits[i] ?? ""));
        setDevOtpNotice(true);
      } else {
        setOtp(["", "", "", "", "", ""]);
        setDevOtpNotice(false);
      }
      setStep("otp");
    } catch {
      setError(copy.connection);
    } finally {
      setLoading(false);
    }
  }

  async function handleOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const code = otp.join("");
    if (code.length !== 6) {
      setError(copy.invalidCode);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/admin/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), code }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || copy.wrongCode);
        return;
      }
      setStep("done");
      window.setTimeout(() => router.push("/admin/dashboard"), 700);
    } catch {
      setError(copy.connection);
    } finally {
      setLoading(false);
    }
  }

  function changeOtp(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
  }

  return (
    <main className="admin-login-page flex min-h-screen items-center justify-center px-4 py-8">
      <section className="admin-card w-full max-w-md rounded-2xl border p-6 shadow-2xl shadow-[#493A63]/15 sm:p-8">
        <header className="mb-8 flex items-start justify-between gap-3">
          <div>
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5B21B6] to-[#8B5CF6] text-lg font-extrabold text-white shadow-lg shadow-violet-500/20">
              G
            </div>
            <h1 className="text-2xl font-bold">GETTIK.KG</h1>
            <p className="admin-muted mt-1 text-sm">{copy.title}</p>
          </div>
          <AppearanceControls />
        </header>

        {/* ── Step 1: email + password ── */}
        {step === "credentials" && (
          <form onSubmit={handleCredentials} className="space-y-5">
            <label className="block space-y-1.5 text-sm font-semibold">
              <span className="admin-muted">Email</span>
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gmail.com"
                className="admin-field w-full rounded-xl border px-4 py-2.5 font-normal outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-semibold">
              <span className="admin-muted">{copy.password}</span>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="admin-field w-full rounded-xl border px-4 py-2.5 font-normal outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </label>
            {error && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-sm font-bold text-white shadow-lg shadow-violet-900/15 transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {loading ? copy.checking : copy.signIn}
            </button>
          </form>
        )}

        {/* ── Step 2: OTP ── */}
        {step === "otp" && (
          <form onSubmit={handleOtp} className="space-y-6">
            <div className="text-center">
              <div className="mb-3 text-4xl">✉</div>
              <p className="font-semibold">{copy.sent}</p>
              <p className="admin-muted mt-1 text-sm">{copy.codePrompt}</p>
            </div>

            {devOtpNotice && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-700">
                🛠 {copy.devNotice}
              </p>
            )}

            <div
              className="flex justify-center gap-2"
              onPaste={(e) => {
                e.preventDefault();
                const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6).split("");
                setOtp(Array.from({ length: 6 }, (_, i) => pasted[i] || ""));
                otpRefs.current[Math.min(pasted.length, 5)]?.focus();
              }}
            >
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { otpRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => changeOtp(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !digit && i > 0) otpRefs.current[i - 1]?.focus();
                  }}
                  className="admin-field h-12 w-10 rounded-xl border-2 text-center text-xl font-bold outline-none focus:border-violet-500 sm:h-14 sm:w-11"
                />
              ))}
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-center text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || otp.join("").length !== 6}
              className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-sm font-bold text-white shadow-lg shadow-violet-900/15 disabled:opacity-50"
            >
              {loading ? copy.checking : copy.verify}
            </button>

            <button
              type="button"
              onClick={() => { setStep("credentials"); setError(""); setOtp(["", "", "", "", "", ""]); setDevOtpNotice(false); }}
              className="w-full text-sm admin-muted hover:text-violet-700"
            >
              {copy.back}
            </button>
          </form>
        )}

        {/* ── Step 3: done ── */}
        {step === "done" && (
          <div className="space-y-3 py-8 text-center">
            <div className="text-5xl text-emerald-600">✓</div>
            <p className="text-lg font-semibold">{copy.done}</p>
            <p className="admin-muted text-sm">{copy.redirect}</p>
          </div>
        )}
      </section>
    </main>
  );
}
