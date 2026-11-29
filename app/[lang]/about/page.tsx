import { notFound } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { MotionGrid } from "@/components/MotionGrid";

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
        stats: [
          { value: "6", label: "популярных направлений" },
          { value: "3", label: "языка интерфейса" },
          { value: "1–6", label: "мест в схеме салона" },
        ],
        benefits: [
          { title: "Выбор места", text: "Посмотрите схему салона и отправьте запрос на конкретное место." },
          { title: "Понятный маршрут", text: "Сравните направления, время отправления и стоимость поездки." },
          { title: "Без онлайн-оплаты", text: "На этом этапе GETTIK.KG не списывает оплату за бронирование." },
        ],
        steps: ["Выберите направление и подходящую поездку.", "Укажите пассажирский запрос или отправку посылки.", "Водитель подтвердит детали поездки."],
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
          stats: [
            { value: "6", label: "popular routes" },
            { value: "3", label: "interface languages" },
            { value: "1–6", label: "seats in the cabin layout" },
          ],
          benefits: [
            { title: "Choose your seat", text: "View the cabin layout and request a specific seat." },
            { title: "Clear route details", text: "Compare destinations, departure times and ride prices." },
            { title: "No online payment", text: "GETTIK.KG does not collect booking payments at this stage." },
          ],
          steps: ["Choose a destination and a suitable ride.", "Select a passenger request or parcel delivery.", "The driver confirms the ride details."],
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
          stats: [
            { value: "6", label: "популярдуу багыт" },
            { value: "3", label: "интерфейс тили" },
            { value: "1–6", label: "салондогу орун" },
          ],
          benefits: [
            { title: "Орун тандоо", text: "Салондун схемасын карап, керектүү орунга өтүнүч жөнөтүңүз." },
            { title: "Так маршрут", text: "Багытты, жөнөө убактысын жана сапардын баасын салыштырыңыз." },
            { title: "Онлайн төлөмсүз", text: "Бул этапта GETTIK.KG брондоо үчүн төлөм албайт." },
          ],
          steps: ["Багытты жана ылайыктуу сапарды тандаңыз.", "Жүргүнчү же посылка өтүнүчүн белгилеңиз.", "Айдоочу сапардын чоо-жайын ырастайт."],
        };

  return (
    <main className="min-h-[calc(100vh-70px)] bg-[var(--background)] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <section className="about-hero three-d-card rounded-[2rem] border border-[var(--border)] bg-[var(--card)] p-7 shadow-xl sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">GETTIK.KG</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">{copy.title}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-[var(--muted)]">{copy.intro}</p>
          <p className="mt-3 max-w-3xl leading-7 text-[var(--muted)]">{copy.service}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={`/${lang}/trips`} className="inline-flex rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-bold">{copy.trips}</a>
            <a href={`/${lang}/auth`} className="inline-flex rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-3 text-sm font-bold text-white">{copy.auth}</a>
          </div>
        </section>

        <MotionGrid className="mt-6 grid gap-4 sm:grid-cols-3">
          {copy.stats.map((stat) => (
            <article key={stat.label} className="three-d-card rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg">
              <p className="text-3xl font-extrabold text-[#6D28D9]">{stat.value}</p>
              <p className="mt-2 text-sm font-semibold text-[var(--muted)]">{stat.label}</p>
            </article>
          ))}
        </MotionGrid>

        <section className="mt-10">
          <h2 className="text-2xl font-extrabold">{copy.mission}</h2>
          <p className="mt-2 max-w-2xl text-[var(--muted)]">{copy.missionText}</p>
          <MotionGrid className="mt-5 grid gap-4 md:grid-cols-3">
            {copy.benefits.map((benefit, index) => (
              <article key={benefit.title} className="three-d-card rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--soft)] font-extrabold text-[#6D28D9]">0{index + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{benefit.text}</p>
              </article>
            ))}
          </MotionGrid>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-extrabold">{lang === "en" ? "How it works" : lang === "ru" ? "Как это работает" : "Кантип иштейт"}</h2>
          <MotionGrid className="mt-5 grid gap-4 md:grid-cols-3">
            {copy.steps.map((step, index) => (
              <article key={step} className="three-d-card rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg">
                <span className="text-sm font-extrabold text-[#7C3AED]">{index + 1}</span>
                <p className="mt-3 leading-6 text-[var(--muted)]">{step}</p>
              </article>
            ))}
          </MotionGrid>
        </section>

        <section className="mt-10 rounded-3xl border border-[var(--border)] bg-[var(--soft)] p-6 sm:p-8">
          <h2 className="text-xl font-extrabold">{copy.contact}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <p className="rounded-xl bg-[var(--card)] p-4"><span className="text-xs text-[var(--muted)]">{copy.contact}</span><br /><strong>{copy.phone}</strong></p>
            <p className="rounded-xl bg-[var(--card)] p-4"><span className="text-xs text-[var(--muted)]">{copy.address}</span><br /><strong>{copy.work}</strong></p>
          </div>
        </section>
      </div>
    </main>
  );
}
