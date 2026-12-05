import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { DriverDashboardShell } from "@/components/DriverDashboardShell";
import { DriverProfileClient } from "@/components/DriverProfileClient";

export const instant = false;

export default async function DriverProfilePage() {
  const session = await getSession();
  if (!session || session.role !== "DRIVER") redirect("/");
  if (!session.verified && session.driverStatus !== "approved") redirect("/");

  const driver = await prisma.user
    .findUnique({
      where:  { id: session.userId },
      select: {
        fullName:      true,
        phone:         true,
        email:         true,
        balance:       true,
        rating:        true,
        carModel:      true,
        carNumber:     true,
        licenseNumber: true,
        about:         true,
        photoUrl:      true,
        verified:      true,
        createdAt:     true,
      },
    })
    .catch(() => null);

  if (!driver) redirect("/");

  const now = new Date();
  const bishkekNow = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Bishkek" }),
  );
  const todayIso = `${bishkekNow.getFullYear()}-${String(bishkekNow.getMonth() + 1).padStart(2, "0")}-${String(bishkekNow.getDate()).padStart(2, "0")}`;
  const currentTime = `${String(bishkekNow.getHours()).padStart(2, "0")}:${String(bishkekNow.getMinutes()).padStart(2, "0")}`;

  const [trips, reviews] = await Promise.all([
    prisma.trip
      .findMany({
        where:   { driverId: session.userId },
        orderBy: [{ date: "desc" }, { departureTime: "desc" }],
        select: {
          id:            true,
          fromCity:      true,
          toCity:        true,
          date:          true,
          departureTime: true,
          price:         true,
          totalSeats:    true,
          availableSeats:true,
          status:        true,
          comment:       true,
          vehicleType:   true,
          pickupPoint:   true,
          urgent:        true,
          createdAt:     true,
        },
      })
      .catch(() => []),
    prisma.review
      .findMany({
        where:   { driverId: session.userId },
        orderBy: { createdAt: "desc" },
        take:   50,
      })
      .catch(() => []),
  ]);

  const serialized = trips.map((t) => {
    const isActive =
      t.status === "ACTIVE" &&
      (t.date > todayIso || (t.date === todayIso && t.departureTime > currentTime));
    // Trip is listed on the public /trips page only if it departs within
    // 2 days AND still has seats.
    const daysUntil = Math.round(
      (new Date(`${t.date}T12:00:00Z`).getTime() -
        new Date(`${todayIso}T12:00:00Z`).getTime()) /
        86400000,
    );
    const listedOnSite = isActive && daysUntil <= 2 && t.availableSeats > 0;
    return {
      id:            t.id,
      fromCity:      t.fromCity,
      toCity:        t.toCity,
      date:          t.date,
      departureTime: t.departureTime,
      price:         t.price,
      totalSeats:    t.totalSeats,
      availableSeats:t.availableSeats,
      status:        t.status,
      comment:       t.comment,
      vehicleType:   t.vehicleType,
      pickupPoint:   t.pickupPoint,
      urgent:        t.urgent,
      createdAt:     t.createdAt.toISOString(),
      isActive,
      listedOnSite,
    };
  });

  const serializedReviews = reviews.map((r) => ({
    id:         r.id,
    authorName: r.authorName,
    rating:     r.rating,
    comment:    r.comment,
    createdAt:  r.createdAt.toISOString(),
  }));

  return (
    <DriverDashboardShell
      driver={{
        fullName: driver.fullName,
        phone:    driver.phone,
        balance:  driver.balance,
        rating:   driver.rating,
      }}
      pageTitle="Я · Профиль водителя"
    >
      <DriverProfileClient
        profile={{
          fullName:      driver.fullName,
          phone:         driver.phone,
          email:         driver.email ?? null,
          totalSeats:    null,
          completedTrips: 0,
          clientsCarried: 0,
          photoUrl:      driver.photoUrl ?? null,
          balance:       driver.balance,
          rating:        driver.rating,
          carModel:      driver.carModel,
          carNumber:     driver.carNumber,
          licenseNumber: driver.licenseNumber,
          about:         driver.about,
          verified:      driver.verified,
          createdAt:     driver.createdAt.toISOString(),
        }}
        trips={serialized}
        reviews={serializedReviews}
      />
    </DriverDashboardShell>
  );
}
