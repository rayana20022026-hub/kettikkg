"use client";

import { useActionState } from "react";
import { changePassword, type ChangePasswordState } from "@/lib/actions/auth";

const labels = {
  ru: {
    title:           "Сменить пароль",
    current:         "Текущий пароль",
    newPwd:          "Новый пароль",
    confirm:         "Повторите новый пароль",
    placeholder:     "Минимум 6 символов",
    submit:          "Сохранить",
    successMsg:      "Пароль успешно изменён",
  },
  kg: {
    title:           "Сырсөздү өзгөртүү",
    current:         "Учурдагы сырсөз",
    newPwd:          "Жаңы сырсөз",
    confirm:         "Жаңы сырсөздү кайталаңыз",
    placeholder:     "Минимум 6 символ",
    submit:          "Сактоо",
    successMsg:      "Сырсөз ийгиликтүү өзгөртүлдү",
  },
  en: {
    title:           "Change password",
    current:         "Current password",
    newPwd:          "New password",
    confirm:         "Confirm new password",
    placeholder:     "Minimum 6 characters",
    submit:          "Save",
    successMsg:      "Password changed successfully",
  },
} as const;

export function ChangePasswordForm({ locale }: { locale: "ru" | "kg" | "en" }) {
  const t = labels[locale];
  const [state, action, pending] = useActionState<ChangePasswordState, FormData>(
    changePassword,
    undefined,
  );

  return (
    <div className="three-d-card rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg sm:p-8">
      <h2 className="text-xl font-bold">{t.title}</h2>

      {"ok" in (state ?? {}) && (state as { ok?: boolean })?.ok && (
        <div className="mt-4 rounded-xl border border-[#0D9488]/30 bg-[#ECFDF5] px-4 py-3 text-sm font-semibold text-[#065F46]">
          ✓ {t.successMsg}
        </div>
      )}

      {"error" in (state ?? {}) && (
        <div role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {(state as { error?: string })?.error}
        </div>
      )}

      <form action={action} className="mt-5 space-y-4">
        <label className="block space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{t.current}</span>
          <input
            name="currentPassword"
            type="password"
            required
            placeholder={t.placeholder}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{t.newPwd}</span>
          <input
            name="newPassword"
            type="password"
            required
            minLength={6}
            placeholder={t.placeholder}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{t.confirm}</span>
          <input
            name="confirmPassword"
            type="password"
            required
            minLength={6}
            placeholder={t.placeholder}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20"
          />
        </label>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-sm font-semibold text-white shadow-sm transition-opacity disabled:opacity-60"
        >
          {pending ? "..." : t.submit}
        </button>
      </form>
    </div>
  );
}
