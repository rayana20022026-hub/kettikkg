"use client";

import { useActionState, useState } from "react";
import { driverUpdateProfile } from "@/lib/actions/driver";
import type { DriverProfileT } from "@/components/driver-profile-i18n";

export type DriverProfileEditData = {
  phone:      string;
  email:      string | null;
  carModel:   string | null;
  carNumber:  string | null;
  totalSeats: number | null;
  about:      string | null;
  rating:     number;
  completedTrips:    number;
  clientsCarried:    number;
};

const inputCls =
  "w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-[#1E1B2E] outline-none transition focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15";

export function DriverProfileEditCard({ t, data }: { t: DriverProfileT; data: DriverProfileEditData }) {
  const [state, formAction, pending] = useActionState(driverUpdateProfile, undefined);
  const [open, setOpen] = useState(false);
  const error = state && "error" in state ? (t.errors[state.error] ?? state.error) : null;
  const saved = state && "ok" in state;

  const stats = [
    { label: t.statRating,    value: `★ ${data.rating.toFixed(1)}` },
    { label: t.statCompleted, value: String(data.completedTrips) },
    { label: t.statClients,   value: String(data.clientsCarried) },
    { label: t.statSeats,     value: data.totalSeats ? String(data.totalSeats) : "—" },
  ];

  return (
    <section className="mb-6 space-y-4">
      {/* Verification badge */}
      <div className="flex items-start gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-[#F5F3FF] p-5 shadow-sm">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#10B981] to-[#7C3AED] text-white shadow-md"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
        <div>
          <p className="text-lg font-extrabold text-[#065F46]">
            {t.verifiedTitle}
            <span className="ml-2 rounded-full bg-emerald-100 px-2.5 py-0.5 align-middle text-xs font-bold text-emerald-700">
              {t.verifiedBadge}
            </span>
          </p>
          <p className="mt-1 text-sm text-[#4B5563]">{t.verifiedText}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-[#E5E7EB] bg-white p-4 text-center shadow-sm">
            <p className="text-2xl font-extrabold text-[#6D28D9]">{stat.value}</p>
            <p className="mt-1 text-xs font-semibold text-[#6B7280]">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Edit car + contacts */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-extrabold text-[#1E1B2E]">{t.editTitle}</h3>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] px-3.5 py-2 text-sm font-bold text-[#6D28D9] transition hover:bg-[#EDE9FE]"
            aria-expanded={open}
          >
            {open ? t.close : t.editOpen}
          </button>
        </div>

        {saved && !open && <p className="mt-3 text-sm font-semibold text-emerald-700">{t.profileSaved}</p>}

        {open && (
          <form action={formAction} className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-[#374151]">{t.phone} *</span>
              <input
                name="phone"
                type="tel"
                required
                defaultValue={data.phone.startsWith("email-") ? "" : data.phone}
                placeholder="+996 700 123 456"
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-[#374151]">{t.email}</span>
              <input value={data.email ?? "—"} disabled className={`${inputCls} cursor-not-allowed opacity-70`} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-[#374151]">{t.carModel} *</span>
              <input name="carModel" required maxLength={80} defaultValue={data.carModel ?? ""} placeholder="Toyota Noah" className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-[#374151]">{t.carNumber} *</span>
              <input name="carNumber" required maxLength={20} defaultValue={data.carNumber ?? ""} placeholder="01 KG 234 ABC" className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-[#374151]">{t.totalSeats} *</span>
              <input name="totalSeats" type="number" required min={1} max={50} defaultValue={data.totalSeats ?? 4} className={inputCls} />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-bold text-[#374151]">{t.aboutLabel}</span>
              <textarea name="about" rows={3} maxLength={500} defaultValue={data.about ?? ""} placeholder={t.aboutPh} className={`${inputCls} resize-y`} />
            </label>

            {error && <p role="alert" className="text-sm font-semibold text-red-600 sm:col-span-2">{error}</p>}
            {saved && <p role="status" className="text-sm font-semibold text-emerald-700 sm:col-span-2">{t.profileSaved}</p>}

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={pending}
                className="w-full rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 disabled:opacity-60 sm:w-auto"
              >
                {pending ? t.saving : t.save}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
