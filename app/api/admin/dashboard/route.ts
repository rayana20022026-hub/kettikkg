import { cookies } from "next/headers";
import { connection } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

export const instant = false;

export async function GET() {
  await connection();

  // ── Admin auth guard ─────────────────────────────────────────────────────
  const cookieStore = await cookies();
  const secret = process.env.ADMIN_JWT_SECRET;
  const token = cookieStore.get("admin_token")?.value;
  if (!secret || !token) {
    return Response.json({ error: "Не авторизован" }, { status: 401 });
  }
  try {
    const payload = jwt.verify(token, secret) as { role?: string };
    if (payload.role !== "admin") {
      return Response.json({ error: "Доступ запрещён" }, { status: 403 });
    }
  } catch {
    return Response.json({ error: "Сессия недействительна" }, { status: 401 });
  }

  // ── Data queries — each guarded, failures are distinguishable ─────────────
  try {
    const [
      totalPassengers,
      totalDrivers,
      activeTrips,
      paidTotal,
      pendingDrivers,
      recentBookings,
    ] = await Promise.all([
      prisma.user
        .count({ where: { role: "PASSENGER" } })
        .catch((e) => { console.error("[admin/dashboard] user.count failed:", e.message); return 0; }),
      prisma.user
        .count({ where: { role: "DRIVER" } })
        .catch((e) => { console.error("[admin/dashboard] user.count(drivers) failed:", e.message); return 0; }),
      prisma.trip
        .count({ where: { status: "ACTIVE" } })
        .catch((e) => { console.error("[admin/dashboard] trip.count failed:", e.message); return 0; }),
      prisma.booking
        .aggregate({ _sum: { totalPrice: true }, where: { status: { in: ["PAID", "CONFIRMED"] } } })
        .catch((e) => { console.error("[admin/dashboard] booking.aggregate failed:", e.message); return { _sum: { totalPrice: null } }; }),
      prisma.user
        .findMany({
          where: { role: "DRIVER", driverStatus: "pending" },
          select: { id: true, fullName: true, phone: true, email: true, carModel: true, carNumber: true, balance: true },
          orderBy: { createdAt: "desc" },
          take: 20,
        })
        .catch((e) => { console.error("[admin/dashboard] pending drivers failed:", e.message); return []; }),
      prisma.booking
        .findMany({
          select: {
            id: true, totalPrice: true, status: true, ticketCode: true,
            passenger: { select: { fullName: true } },
            trip: { select: { fromCity: true, toCity: true, date: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 5,
        })
        .catch((e) => { console.error("[admin/dashboard] recent bookings failed:", e.message); return []; }),
    ]);

    // If ALL queries failed (all zero / empty while DB should be reachable),
    // do a canary check to distinguish "empty data" from "DB down"
    let canaryOk = true;
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (e) {
      canaryOk = false;
      console.error("[admin/dashboard] canary SELECT 1 failed:", (e as Error).message);
    }

    if (!canaryOk) {
      return Response.json(
        { error: "База данных недоступна. Проверьте подключение и нажмите «Повторить»." },
        { status: 500 },
      );
    }

    const commission = Math.floor(((paidTotal._sum.totalPrice ?? 0) * 10) / 100);

    return Response.json({
      totalUsers: totalPassengers,
      totalDrivers,
      activeTrips,
      commission,
      pendingDrivers: pendingDrivers.map((d) => ({
        id: d.id,
        fullName: d.fullName,
        phone: d.phone,
        email: d.email ?? null,
        carModel: d.carModel,
        carNumber: d.carNumber,
        balance: d.balance,
      })),
      recentBookings: recentBookings.map((b) => ({
        id: b.id,
        route: `${b.trip.fromCity} → ${b.trip.toCity}`,
        date: b.trip.date,
        passengerName: b.passenger.fullName,
        totalPrice: b.totalPrice,
        status: b.status,
        ticketCode: b.ticketCode,
      })),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Неизвестная ошибка";
    console.error("[admin/dashboard] Unexpected error:", message);
    return Response.json(
      { error: `Ошибка загрузки данных: ${message}` },
      { status: 500 },
    );
  }
}
