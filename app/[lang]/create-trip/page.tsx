import { redirect, notFound } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { CreateTripForm } from "@/components/CreateTripForm";
import { BalanceTopUp } from "@/components/BalanceTopUp";

export const instant = false;

export default async function CreateTripPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const session = await getSession();
  if (!session) {
    // Client-side fallback session is stored in localStorage.
  } else if (session.role !== "DRIVER") redirect(`/${lang}/auth?reason=driver-only`);

  let driver = null;
  const localMode = !session || session.userId.startsWith("local-");
  if (session && !localMode) {
    try {
      driver = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { balance: true, carModel: true, carNumber: true, licenseNumber: true, verified: true },
      });
    } catch {
      driver = null;
    }
  }
  const sp = await searchParams;

  return (
    <main className="min-h-[calc(100vh-70px)] bg-[var(--background)] px-4 py-10">
      <CreateTripForm
        lang={lang}
        balance={driver?.balance ?? (session?.balance ?? 1000)}
        isAuthenticated={Boolean(session)}
        localMode={localMode}
        driverApproved={session && !localMode ? driver?.verified === true : null}
        driverCar={driver?.carModel && driver.carNumber
          ? `${driver.carModel} · ${driver.carNumber}`
          : ""}
        driverLicense={driver?.licenseNumber || ""}
        error={typeof sp?.error === "string" ? sp.error : ""}
      />
      <BalanceTopUp lang={lang} />
    </main>
  );
}
