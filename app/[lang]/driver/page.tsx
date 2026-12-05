import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";

// /[lang]/driver → first tab of the dashboard ("Заявки клиентов").
// Access checks live in the (shell) layout.
export default async function DriverIndexPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  redirect(`/${lang}/driver/requests`);
}
