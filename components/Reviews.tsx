import { getDictionary } from "@/app/[lang]/dictionaries";
import type { Locale } from "@/app/[lang]/dictionaries-shared";
import { IconQuote, IconStar } from "./icons";
import { SectionHeading } from "./PopularDirections";

export async function Reviews({ locale }: { locale: Locale }) {
  const dict = await getDictionary(locale);
  const t = dict.reviews;

  return (
    <section className="bg-slate-50/70 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {t.items.map((r) => (
            <figure
              key={r.name}
              className="review-card relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <IconQuote className="h-9 w-9 text-brand-100" />
              <blockquote className="mt-3 flex-1 text-slate-700 leading-relaxed">
                {r.text}
              </blockquote>
              <div className="mt-5 flex items-center gap-1 text-accent-500">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <IconStar key={i} className="h-4 w-4" />
                ))}
              </div>
              <figcaption className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${r.color} text-sm font-bold text-white`}
                >
                  {r.initials}
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">{r.name}</p>
                  <p className="text-xs text-slate-500">{r.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
