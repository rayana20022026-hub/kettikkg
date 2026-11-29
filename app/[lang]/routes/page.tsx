import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";

export default async function RoutesAlias({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  redirect(`/${lang}/map`);
}
