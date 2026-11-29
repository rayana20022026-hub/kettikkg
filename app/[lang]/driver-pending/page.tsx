import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { getSession } from "@/lib/session";
import { DriverPendingClient } from "@/components/DriverPendingClient";

export default async function DriverPendingPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const session = await getSession();

  // Not logged in
  if (!session) redirect(`/${lang}/auth`);
  // Passengers have nothing to wait for
  if (session.role !== "DRIVER") redirect(`/${lang}`);
  // Already approved — go to dashboard
  if (session.verified || session.driverStatus === "approved") {
    redirect(`/${lang}/create-trip`);
  }

  return (
    <main className="min-h-screen bg-[var(--background)] flex items-center justify-center px-4 py-12">
      <DriverPendingClient
        locale={lang as "ru" | "kg" | "en"}
        isLocal={session.userId.startsWith("local-")}
        initialStatus={(session.driverStatus as "pending" | "rejected" | "none") ?? "pending"}
      />
    </main>
  );
}
