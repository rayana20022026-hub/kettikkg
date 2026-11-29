"use client";

import { useState } from "react";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

export function PayWithFinikButton({
  bookingId,
  amount,
  locale,
}: {
  bookingId: string;
  amount:    number;
  locale:    Locale;
}) {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const labels = {
    button:  locale === "kg" ? `Finik аркылуу төлөө (${amount} сом)` : locale === "ru" ? `Оплатить через Finik (${amount} сом)` : `Pay via Finik (${amount} som)`,
    loading: locale === "kg" ? "Жүктөлүүдө..." : locale === "ru" ? "Создание платежа..." : "Creating payment...",
  };

  async function handlePay() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/finik/create-payment", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ bookingId, lang: locale }),
      });
      const data = (await res.json()) as {
        success?:    boolean;
        paymentUrl?: string;
        error?:      string;
        details?:    string;
      };
      if (!res.ok || !data.success) {
        throw new Error(data.details ?? data.error ?? "Payment error");
      }
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handlePay}
        disabled={loading}
        className="w-full rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] py-3 font-bold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? labels.loading : labels.button}
      </button>
      {error && (
        <p className="mt-2 text-center text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}
