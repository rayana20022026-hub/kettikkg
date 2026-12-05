import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { DriverDashboardShell } from "@/components/DriverDashboardShell";
import { DriverAddTripForm } from "@/components/DriverAddTripForm";

export const instant = false;

export default async function DriverAddTripPage() {
  const session = await getSession();
  if (!session || session.role !== "DRIVER") redirect("/");
  if (!session.verified && session.driverStatus !== "approved") redirect("/");

  const driver = await prisma.user
    .findUnique({
      where:  { id: session.userId },
      select: {
        fullName:    true,
        phone:       true,
        balance:     true,
        rating:      true,
        carModel:    true,
        carNumber:   true,
        licenseNumber: true,
      },
    })
    .catch(() => null);

  if (!driver) redirect("/");

  return (
    <DriverDashboardShell
      driver={{
        fullName: driver.fullName,
        phone:    driver.phone,
        balance:  driver.balance,
        rating:   driver.rating,
      }}
      pageTitle="Добавить поездку"
    >
      <DriverAddTripForm
        carModel={driver.carModel ?? ""}
        carNumber={driver.carNumber ?? ""}
        licenseNumber={driver.licenseNumber ?? ""}
      />
    </DriverDashboardShell>
  );
}
