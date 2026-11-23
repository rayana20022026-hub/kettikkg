import { notFound } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const copy = lang === "ru"
    ? {
        title: "О нас",
        intro: "GETTIK.KG — надежная платформа для межгородских поездок, такси, микроавтобусов и отправки посылок по Кыргызстану.",
        service: "Находите водителя по вашему маршруту, выбирайте место в салоне и управляйте бронированием онлайн.",
        mission: "Наша миссия",
        missionText: "Сделать каждую поездку по Кыргызстану понятной, доступной и безопасной.",
        contact: "Контакты",
        phone: "+996 700 000 000",
        address: "Бишкек, Кыргызстан",
        work: "Ежедневно 09:00–18:00",
        auth: "Войти / Зарегистрироваться",
        trips: "Посмотреть поездки",
      }
    : lang === "en"
      ? {
          title: "About us",
          intro: "GETTIK.KG is a trusted platform for intercity rides, taxis, vans, buses and parcel delivery across Kyrgyzstan.",
          service: "Find a driver on your route, select a seat and manage your booking online.",
          mission: "Our mission",
          missionText: "Make every journey across Kyrgyzstan simple, accessible and safe.",
          contact: "Contact",
          phone: "+996 700 000 000",
          address: "Bishkek, Kyrgyzstan",
          work: "Daily 09:00–18:00",
          auth: "Sign in / Sign up",
          trips: "View trips",
        }
      : {
          title: "Биз жөнүндө",
          intro: "GETTIK.KG — Кыргызстан боюнча аралык сапарлар, такси, микроавтобус жана посылка жөнөтүү үчүн ишенимдүү платформа.",
          service: "Маршрут боюнча айдоочуну табыңыз, унаа ичинен орун тандап, брондооңузду онлайн башкарыңыз.",
          mission: "Биздин миссия",
          missionText: "Кыргызстан боюнча ар бир сапарды ыңгайлуу, жеткиликтүү жана коопсуз кылуу.",
          contact: "Байланыш",
          phone: "+996 700 000 000",
          address: "Бишкек, Кыргызстан",
          work: "Күн сайын 09:00–18:00",
          auth: "Кирүү / Катталуу",
          trips: "Сапарларды көрүү",
        };

  return (
    <main className="min-h-[calc(100vh-70px)] bg-[var(--background)] px-4 py-14">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0D9488]">GETTIK.KG</p>
        <h1 className="mt-3 text-4xl font-bold">{copy.title}</h1>
        <div className="mt-6 space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-[var(--muted)] shadow-lg sm:p-8">
          <p className="leading-7">
            {copy.intro}
          </p>
          <p className="leading-7">{copy.service}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-[var(--soft)] p-4"><p className="text-xs text-[var(--muted)]">{copy.contact}</p><p className="mt-1 font-bold">{copy.phone}</p></div>
            <div className="rounded-xl bg-[var(--soft)] p-4"><p className="text-xs text-[var(--muted)]">{copy.address}</p><p className="mt-1 font-bold">{copy.work}</p></div>
            <div className="rounded-xl bg-[var(--soft)] p-4"><p className="text-xs text-[var(--muted)]">{copy.mission}</p><p className="mt-1 font-bold">{copy.missionText}</p></div>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`/${lang}/trips`} className="inline-flex rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-bold">{copy.trips}</a>
            <a href={`/${lang}/auth`} className="inline-flex rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-3 text-sm font-bold text-white">
              {copy.auth}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
