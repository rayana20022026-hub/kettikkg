import { notFound, redirect } from "next/navigation";
import { hasLocale, type Locale } from "@/app/[lang]/dictionaries-shared";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export const instant = false;

export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const sp = await searchParams;
  const token = typeof sp?.token === "string" ? sp.token : "";

  if (!token) redirect(`/${lang}/auth`);

  return (
    <main className="min-h-screen bg-[var(--background)] flex items-center justify-center px-4 py-12">
      <ResetPasswordForm locale={lang as Locale} token={token} />
    </main>
  );
}
