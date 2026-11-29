"use client";

import { useState } from "react";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

const AMOUNT = 5; // фиксированная сумма пополнения (сомов)

export function BalanceTopUp({ lang }: { lang: Locale }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const labels = {
    title:
      lang === "kg"
        ? "Балансты толтуруу:"
        : lang === "ru"
          ? "Пополнить баланс:"
          : "Top up balance:",
    button:
      lang === "kg"
        ? `Оплатить ${AMOUNT} сом`
        : lang === "ru"
          ? `Пополнить на ${AMOUNT} сом`
          : `Pay ${AMOUNT} som`,
    loading:
      lang === "kg"
        ? "Жүктөлүүдө..."
        : lang === "ru"
          ? "Создание платежа..."
          : "Creating payment...",
    errorFallback:
      lang === "kg"
        ? "Төлөм түзүлгөн жок"
        : lang === "ru"
          ? "Не удалось создать платёж"
          : "Failed to create payment",
  };

  async function handlePayment() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/finik/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang }),
      });

      const data = (await res.json()) as { success?: boolean; paymentUrl?: string; error?: string; details?: string };

      if (!res.ok || !data.success) {
        throw new Error(data.details ?? data.error ?? labels.errorFallback);
      }

      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        throw new Error(labels.errorFallback);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : labels.errorFallback);
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-4 max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="mr-auto text-sm font-bold">{labels.title}</span>
        <button
          type="button"
          onClick={handlePayment}
          disabled={loading}
          className="rounded-xl border border-[#7C3AED] px-6 py-2 text-sm font-bold text-[#6D28D9] transition hover:bg-[#EDE9FE] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? labels.loading : labels.button}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}
