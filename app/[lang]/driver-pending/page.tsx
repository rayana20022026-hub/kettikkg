import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { getDriverAccess } from "@/lib/driver-access";
import { DriverPendingClient } from "@/components/DriverPendingClient";

export default async function DriverPendingPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const access = await getDriverAccess();

  // Not logged in
  if (access.state === "anon") redirect(`/${lang}/auth`);
  // Passengers have nothing to wait for
  if (access.state === "not-driver") redirect(`/${lang}`);
  if (access.state === "blocked") redirect(`/${lang}?blocked=1`);
  // Already approved (checked in the DB) — go to the driver dashboard
  if (access.state === "approved") redirect(`/${lang}/driver`);

  const status = access.driverStatus === "rejected" ? "rejected"
    : access.driverStatus === "none" ? "none" : "pending";

  return (
    <main className="min-h-screen bg-[var(--background)] flex items-center justify-center px-4 py-12">
      <DriverPendingClient
        locale={lang as "ru" | "kg" | "en"}
        isLocal={access.session.userId.startsWith("local-")}
        initialStatus={status}
      />
    </main>
  );
}
