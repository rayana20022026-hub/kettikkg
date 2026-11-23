import { notFound, redirect } from "next/navigation";
import { hasLocale, type Locale } from "@/app/[lang]/dictionaries-shared";
import { getSession } from "@/lib/session";
import { AuthForm } from "@/components/AuthForm";

export const instant = false;

export default async function AuthPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{
    reason?: string;
    mode?: string;
    role?: string;
    next?: string;
  }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const session = await getSession();
  const sp = await searchParams;
  if (session) {
    redirect(session.role === "DRIVER" ? `/${lang}/create-trip` : `/${lang}`);
  }

  return (
    <main className="min-h-screen bg-[var(--background)] flex items-center justify-center px-4 py-12">
      <AuthForm
        locale={lang as Locale}
        initialTab={sp?.mode === "register" ? "register" : "login"}
        initialRole={sp?.role === "DRIVER" ? "DRIVER" : "PASSENGER"}
        next={sp?.next === "driver-onboarding" ? sp.next : undefined}
        notice={sp?.reason === "driver-only"
          ? lang === "kg"
            ? "Сапар кошуу айдоочу аккаунтуна гана жеткиликтүү."
            : lang === "ru"
              ? "Добавление поездки доступно только водителю."
              : "Only drivers can create trips."
          : undefined}
      />
    </main>
  );
}
