import { notFound } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { RouteMap } from "@/components/RouteMap";

export default async function MapPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const copy = lang === "kg"
    ? {
        eyebrow: "Маршрут пландоо",
        title: "Кыргызстандын жол картасы",
        description: "Бара турган шаарларыңызды тандап, маршруттун жол боюнча аралыгын жана болжолдуу убакытты эсептеңиз.",
      }
    : lang === "ru"
      ? {
          eyebrow: "Планирование маршрута",
          title: "Карта дорог Кыргызстана",
          description: "Выберите города отправления и назначения, чтобы увидеть дорожный маршрут, расстояние и примерное время в пути.",
        }
      : {
          eyebrow: "Route planner",
          title: "Kyrgyzstan road map",
          description: "Choose your start and destination to view the road route, distance and estimated travel time.",
        };

  return (
    <main className="min-h-[calc(100vh-70px)] bg-[var(--background)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C3AED]">{copy.eyebrow}</p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{copy.title}</h1>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">{copy.description}</p>
        <div className="mt-6"><RouteMap locale={lang} /></div>
      </div>
    </main>
  );
}
