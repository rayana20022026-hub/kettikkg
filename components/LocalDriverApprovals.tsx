"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addDriverBalance, verifyDriver } from "@/lib/actions/admin";

type DriverRecord = {
  id?: string;
  fullName?: string;
  phone?: string;
  carModel?: string | null;
  carNumber?: string | null;
  about?: string;
  photoUrl?: string | null;
  documentData?: string | null;
  documentName?: string | null;
  verified?: boolean;
  balance?: number;
  role?: string;
  local?: boolean;
};

type DriverDocuments = Record<string, {
  about?: string;
  photoUrl?: string;
  documentData?: string;
  documentName?: string;
}>;
type Locale = "ru" | "kg" | "en";

const text = {
  ru: { title: "Заявки водителей", count: "заявок", empty: "Заявок водителей пока нет.", photo: "Фото водителя", driver: "Водитель", noCar: "Данные автомобиля не указаны", document: "Открыть документ", passport: "Паспорт / ID", balance: "Баланс", approved: "✓ Одобрено", approve: "✓ Одобрить" },
  kg: { title: "Айдоочулардын арыздары", count: "арыз", empty: "Азырынча айдоочулардын арыздары жок.", photo: "Айдоочунун сүрөтү", driver: "Айдоочу", noCar: "Унаа тууралуу маалымат жок", document: "Документти ачуу", passport: "Паспорт / ID", balance: "Баланс", approved: "✓ Бекитилди", approve: "✓ Бекитүү" },
  en: { title: "Driver applications", count: "applications", empty: "No driver applications yet.", photo: "Driver photo", driver: "Driver", noCar: "Vehicle details are not provided", document: "Open document", passport: "Passport / ID", balance: "Balance", approved: "✓ Approved", approve: "✓ Approve" },
} satisfies Record<Locale, Record<string, string>>;

export function LocalDriverApprovals({
  databaseDrivers = [],
  locale = "ru",
}: {
  databaseDrivers?: DriverRecord[];
  locale?: Locale;
}) {
  const router = useRouter();
  const [drivers, setDrivers] = useState<DriverRecord[]>(databaseDrivers);
  const copy = text[locale];

  const loadDrivers = useCallback(() => {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as DriverRecord[];
      const documents = JSON.parse(localStorage.getItem("gettik-driver-documents") || "{}") as DriverDocuments;
      const localDrivers = users.filter((user) => user.role === "DRIVER").map((user) => ({
        ...user,
        ...documents[user.phone || ""],
        local: true,
      }));
      const localPhones = new Set(localDrivers.map((driver) => driver.phone));
      const persistedDrivers = databaseDrivers.map((driver) => ({
        ...driver,
        ...documents[driver.phone || ""],
      })).filter((driver) => !localPhones.has(driver.phone));
      setDrivers([...localDrivers, ...persistedDrivers]);
    } catch {
      setDrivers(databaseDrivers);
    }
  }, [databaseDrivers]);

  useEffect(() => {
    const initialLoad = window.setTimeout(loadDrivers, 0);
    window.addEventListener("gettik-session-change", loadDrivers);
    window.addEventListener("storage", loadDrivers);
    return () => {
      window.clearTimeout(initialLoad);
      window.removeEventListener("gettik-session-change", loadDrivers);
      window.removeEventListener("storage", loadDrivers);
    };
  }, [loadDrivers]);

  function approveLocal(driver: DriverRecord) {
    try {
      const users = JSON.parse(localStorage.getItem("gettik-users") || "[]") as DriverRecord[];
      const nextUsers = users.map((user) =>
        user.role === "DRIVER" && user.phone === driver.phone ? { ...user, verified: true } : user,
      );
      localStorage.setItem("gettik-users", JSON.stringify(nextUsers));
      const session = JSON.parse(localStorage.getItem("gettik-session") || "null") as DriverRecord | null;
      if (session?.phone === driver.phone) {
        localStorage.setItem("gettik-session", JSON.stringify({ ...session, verified: true }));
      }
      window.dispatchEvent(new Event("gettik-session-change"));
      loadDrivers();
    } catch {
      // Preserve the application list if browser storage is unavailable.
    }
  }

  return (
    <section id="driver-applications" className="admin-card scroll-mt-24 rounded-2xl border p-5 shadow-lg shadow-[#493A63]/10 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-700">GETTIK.KG</p>
          <h2 className="mt-1 text-xl font-bold">{copy.title}</h2>
        </div>
        <span className="admin-status rounded-full px-3 py-1 text-xs font-semibold">{drivers.length} {copy.count}</span>
      </div>
      {drivers.length === 0 ? (
        <p className="admin-subcard admin-muted mt-4 rounded-xl border p-4 text-sm">{copy.empty}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {drivers.map((driver, index) => (
            <article key={driver.id || driver.phone || index} className="admin-subcard flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {driver.photoUrl ? <img src={driver.photoUrl} alt={copy.photo} className="h-16 w-16 shrink-0 rounded-full border border-[var(--admin-border)] object-cover" /> : <div className="admin-status flex h-16 w-16 shrink-0 items-center justify-center rounded-full border text-xl font-bold">{driver.fullName?.slice(0, 1) || "D"}</div>}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{driver.fullName || copy.driver}</p>
                <p className="admin-muted mt-1 break-words text-sm">
                  {driver.phone || "—"} · {[driver.carModel, driver.carNumber].filter(Boolean).join(" · ") || copy.noCar}
                </p>
                {driver.about && <p className="admin-muted mt-2 text-sm leading-5">{driver.about}</p>}
                {!driver.local && typeof driver.balance === "number" && <p className="admin-muted mt-1 text-xs font-semibold">{copy.balance}: {driver.balance} {locale === "en" ? "KGS" : "сом"}</p>}
                {driver.documentData && (
                  <a href={driver.documentData} download={driver.documentName || "driver-document"} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-violet-700 underline underline-offset-2">
                    {copy.document}: {driver.documentName || copy.passport}
                  </a>
                )}
              </div>
              {driver.verified ? (
                <span className="self-start rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800 sm:self-center">{copy.approved}</span>
              ) : driver.local ? (
                <button type="button" onClick={() => approveLocal(driver)} className="self-start rounded-lg bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-sm sm:self-center">{copy.approve}</button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                  <form action={async (formData) => { await verifyDriver(formData); router.refresh(); }}>
                    <input type="hidden" name="driverId" value={driver.id || ""} />
                    <button className="rounded-lg bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-sm">{copy.approve}</button>
                  </form>
                  {[500, 1000].map((amount) => <form key={amount} action={addDriverBalance}>
                    <input type="hidden" name="driverId" value={driver.id || ""} />
                    <input type="hidden" name="amount" value={amount} />
                    <button className="admin-field rounded-lg border px-3 py-2.5 text-xs font-bold">+{amount}</button>
                  </form>)}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
