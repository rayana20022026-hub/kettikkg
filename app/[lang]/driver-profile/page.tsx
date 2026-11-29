import { redirect, notFound } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { DriverProfilePanel } from "@/components/DriverProfilePanel";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function DriverProfilePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const session = await getSession();
  if (!session || session.role !== "DRIVER") redirect(`/${lang}/auth`);

  const localMode = session.userId.startsWith("local-");
  const driver = localMode
    ? null
    : await prisma.user.findUnique({
        where: { id: session.userId },
        select: {
          fullName: true,
          phone: true,
          balance: true,
          verified: true,
          licenseNumber: true,
          carModel: true,
          carNumber: true,
          tripsAsDriver: {
            select: {
              id: true,
              fromCity: true,
              toCity: true,
              date: true,
              departureTime: true,
              price: true,
              totalSeats: true,
              availableSeats: true,
              comment: true,
            },
            orderBy: [{ date: "desc" }, { departureTime: "desc" }],
          },
        },
      });

  if (!localMode && !driver) redirect(`/${lang}/auth`);

  return (
    <DriverProfilePanel
      locale={lang}
      localMode={localMode}
      profile={{
        fullName: driver?.fullName ?? session.fullName,
        phone: driver?.phone ?? session.phone ?? "",
        balance: driver?.balance ?? session.balance,
        verified: driver?.verified ?? session.verified === true,
        licenseNumber: driver?.licenseNumber ?? null,
        carModel: driver?.carModel ?? null,
        carNumber: driver?.carNumber ?? null,
      }}
      trips={driver?.tripsAsDriver ?? []}
    />
  );
}
