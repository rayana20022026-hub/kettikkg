import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/app/[lang]/dictionaries-shared";
import { HomeLanding } from "@/components/HomeLanding";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <HomeLanding locale={lang as Locale} />;
}
