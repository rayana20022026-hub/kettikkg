import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { getDriverAccess } from "@/lib/driver-access";
import { prisma } from "@/lib/prisma";
import { DriverShellClient } from "@/components/DriverShellClient";

export const instant = false;

export default async function DriverShellLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  // Approval is read from the database (the session cookie may be stale).
  const access = await getDriverAccess();
  if (access.state === "anon") redirect(`/${lang}/auth?next=%2F${lang}%2Fdriver`);
  if (access.state === "not-driver") redirect(`/${lang}`);
  if (access.state === "blocked") redirect(`/${lang}?blocked=1`);
  if (access.state === "pending") redirect(`/${lang}/driver-pending`);

  // Fetch fresh driver info (balance / rating can change)
  const driver = await prisma.user
    .findUnique({
      where:  { id: access.session.userId },
      select: { fullName: true, phone: true, balance: true, rating: true, verified: true },
    })
    .catch(() => null);

  if (!driver) redirect(`/${lang}`);

  return (
    <DriverShellClient
      lang={lang}
      driver={{
        fullName: driver.fullName,
        phone:    driver.phone,
        balance:  driver.balance,
        rating:   driver.rating,
        verified: true,
      }}
    >
      {children}
    </DriverShellClient>
  );
}
