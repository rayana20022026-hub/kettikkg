import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { getDriverAccess } from "@/lib/driver-access";
import { prisma } from "@/lib/prisma";
import { DriverAddTripForm } from "@/components/DriverAddTripForm";

export const instant = false;

export default async function LocalizedDriverAddTripPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const access = await getDriverAccess();
  if (access.state !== "approved") redirect(`/${lang}/driver-pending`);

  const driver = await prisma.user
    .findUnique({
      where:  { id: access.session.userId },
      select: { carModel: true, carNumber: true, licenseNumber: true },
    })
    .catch(() => null);

  if (!driver) redirect(`/${lang}`);

  return (
    <DriverAddTripForm
      lang={lang}
      carModel={driver.carModel ?? ""}
      carNumber={driver.carNumber ?? ""}
      licenseNumber={driver.licenseNumber ?? ""}
    />
  );
}
