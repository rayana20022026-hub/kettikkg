"use client";

import { addDriverBalance } from "@/lib/actions/trips";
import type { Locale } from "@/app/[lang]/dictionaries-shared";

export function BalanceTopUp({ lang }: { lang: Locale }) {
  const label = lang === "kg" ? "Балансты толтуруу:" : lang === "ru" ? "Пополнить баланс:" : "Top up balance:";
  function mirrorBalance(amount: number) {
    try {
      const balances = JSON.parse(localStorage.getItem("gettik-balances") || "{}") as Record<string, number>;
      balances["current-driver"] = (balances["current-driver"] ?? 1000) + amount;
      localStorage.setItem("gettik-balances", JSON.stringify(balances));
    } catch {
      localStorage.setItem("gettik-balances", JSON.stringify({ "current-driver": 1000 }));
    }
  }

  return (
    <form action={addDriverBalance} className="mx-auto mt-4 flex max-w-4xl flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
      <input type="hidden" name="lang" value={lang} />
      <span className="mr-auto text-sm font-bold">{label}</span>
      {[500, 1000, 2000].map((amount) => (
        <button
          key={amount}
          type="submit"
          name="amount"
          value={amount}
          onClick={() => mirrorBalance(amount)}
          className="rounded-xl border border-[#7C3AED] px-4 py-2 text-sm font-bold text-[#6D28D9]"
        >
          +{amount} сом
        </button>
      ))}
    </form>
  );
}
