"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { confirmPasswordReset } from "@/lib/actions/auth";
import { Logo } from "@/components/Logo";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

const labels = {
  ru: {
    title: "Новый пароль",
    subtitle: "Введите новый пароль для вашего аккаунта.",
    newPassword: "Новый пароль",
    confirmPassword: "Подтвердите пароль",
    placeholder: "Минимум 6 символов",
    submit: "Сохранить пароль",
    successTitle: "Пароль изменён!",
    successDesc: "Теперь вы можете войти с новым паролем.",
    successBtn: "Войти",
    backToLogin: "← Вернуться к входу",
  },
  kg: {
    title: "Жаңы сырсөз",
    subtitle: "Аккаунтуңуз үчүн жаңы сырсөз жазыңыз.",
    newPassword: "Жаңы сырсөз",
    confirmPassword: "Сырсөздү ырастаңыз",
    placeholder: "Минимум 6 символ",
    submit: "Сырсөздү сактоо",
    successTitle: "Сырсөз өзгөртүлдү!",
    successDesc: "Эми жаңы сырсөз менен кире аласыз.",
    successBtn: "Кирүү",
    backToLogin: "← Кирүүгө кайтуу",
  },
  en: {
    title: "New password",
    subtitle: "Enter a new password for your account.",
    newPassword: "New password",
    confirmPassword: "Confirm password",
    placeholder: "Minimum 6 characters",
    submit: "Save password",
    successTitle: "Password changed!",
    successDesc: "You can now log in with your new password.",
    successBtn: "Sign in",
    backToLogin: "← Back to login",
  },
};

const inputCls =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors placeholder:text-slate-400 focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20";

export function ResetPasswordForm({
  locale,
  token,
}: {
  locale: Locale;
  token: string;
}) {
  const router = useRouter();
  const t = labels[locale] ?? labels.ru;
  const [state, action, pending] = useActionState(confirmPasswordReset, undefined);

  if (state && "ok" in state && state.ok) {
    return (
      <div className="w-full max-w-md">
        <div className="auth-card three-d-card rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg p-8 text-center">
          <div className="flex justify-center mb-5">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
          <h2 className="text-xl font-bold text-[var(--foreground)]">{t.successTitle}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{t.successDesc}</p>
          <button
            type="button"
            onClick={() => router.push(`/${locale}/auth?mode=login&open=1`)}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-sm font-semibold text-white"
          >
            {t.successBtn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="auth-card three-d-card rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg overflow-hidden">
        <div className="flex justify-center pt-8 pb-2">
          <div className="flex items-center gap-2.5">
            <Logo className="h-10 w-10" />
            <span className="auth-brand-name text-xl font-bold tracking-tight text-[#0F2922]">
              GETTIK<span className="text-[#7C3AED]">.KG</span>
            </span>
          </div>
        </div>

        <div className="px-6 pb-8 pt-5">
          <h2 className="text-xl font-bold text-[var(--foreground)]">{t.title}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{t.subtitle}</p>

          {state && "error" in state && (
            <div role="alert" className="mt-4 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
              {state.error}
            </div>
          )}

          <form action={action} className="mt-5 space-y-4">
            <input type="hidden" name="token" value={token} />

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#0F2922]/50">
                {t.newPassword}
              </label>
              <input
                name="newPassword"
                type="password"
                required
                minLength={6}
                placeholder={t.placeholder}
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#0F2922]/50">
                {t.confirmPassword}
              </label>
              <input
                name="confirmPassword"
                type="password"
                required
                minLength={6}
                placeholder={t.placeholder}
                className={inputCls}
              />
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-60 transition-colors"
            >
              {pending ? "..." : t.submit}
            </button>
          </form>

          <div className="mt-4 text-center">
            <a
              href={`/${locale}/auth?mode=login&open=1`}
              className="text-xs font-semibold text-[#7C3AED] hover:underline"
            >
              {t.backToLogin}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
