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
    open?: string;
  }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const sp = await searchParams;
  const session = await getSession();
  // Keep the registration action mounted after it creates its session so its
  // returned state can persist the local driver documents before navigating.
  if (session && sp?.mode !== "register" && sp?.open !== "1") {
    // Drivers with pending status go to waiting page
    if (session.role === "DRIVER" && !session.verified && session.driverStatus === "pending") {
      redirect(`/${lang}/driver-pending`);
    }
    // Approved drivers go to driver dashboard
    if (session.role === "DRIVER" && (session.verified || session.driverStatus === "approved")) {
      redirect(`/${lang}/driver`);
    }
    redirect(session.role === "DRIVER" ? `/${lang}/create-trip` : `/${lang}`);
  }

  return (
    <main className="min-h-screen bg-[var(--background)] flex items-center justify-center px-4 py-12">
      <AuthForm
        locale={lang as Locale}
        initialTab={sp?.mode === "register" ? "register" : "login"}
        initialRole={sp?.role === "DRIVER" ? "DRIVER" : "PASSENGER"}
        next={
          sp?.next === "driver-onboarding"
            ? sp.next
            : typeof sp?.next === "string" &&
                (sp.next === `/${lang}` || sp.next.startsWith(`/${lang}/`) || sp.next.startsWith(`/${lang}?`))
              ? sp.next
              : undefined
        }
        open={sp?.open === "1"}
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
