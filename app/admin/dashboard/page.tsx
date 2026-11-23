import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { addDriverBalance, verifyDriver } from "@/lib/actions/admin";

export default async function AdminDashboard() {
  const secret = process.env.ADMIN_JWT_SECRET;
  const token = (await cookies()).get("admin_token")?.value;
  if (!secret || !token) redirect("/admin");
  try {
    const payload = jwt.verify(token, secret) as { role?: string };
    if (payload.role !== "admin") redirect("/admin");
  } catch {
    redirect("/admin");
  }

  const [users, trips, bookings, drivers] = await Promise.all([
    prisma.user.count(),
    prisma.trip.count(),
    prisma.booking.findMany({
      where: { status: "CONFIRMED" },
      select: { totalPrice: true },
    }),
    prisma.user.findMany({
      where: { role: "DRIVER" },
      orderBy: { createdAt: "desc"},
    }),
  ]);
  const allBookings = await prisma.booking.findMany({
    include: {
      passenger: { select: { fullName: true, phone: true } },
      trip: { select: { fromCity: true, toCity: true, date: true, driverId: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  const commission = bookings.reduce(
    (sum, booking) => sum + Math.floor((booking.totalPrice * 10) / 100),
    0,
  );

  return (
    <main className="min-h-screen bg-[#F8F7F4] px-4 py-8 text-[#0F2922] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold">Админ-панель</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["Колдонуучулар", users],
            ["Сапарлар", trips],
            ["Кармалган 10% комиссия", `${commission} сом`],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold">Айдоочулар</h2>
          <div className="mt-4 space-y-3">
            {drivers.map((driver) => (
              <div key={driver.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F8F7F4] p-4">
                <div>
                  <p className="font-semibold">{driver.fullName}</p>
                  <p className="text-sm text-slate-500">{driver.phone} · Баланс: {driver.balance} сом</p>
                </div>
                <div className="flex gap-2">
                  {!driver.verified && (
                    <form action={verifyDriver}>
                      <input type="hidden" name="driverId" value={driver.id} />
                      <button className="rounded-lg border border-[#7C3AED] px-3 py-2 text-sm font-bold text-[#7C3AED]">
                        Текшерилген кылуу
                      </button>
                    </form>
                  )}
                  {driver.verified && (
                    <span className="rounded-lg bg-[#DCFCE7] px-3 py-2 text-sm font-bold text-[#166534]">Текшерилген айдоочу</span>
                  )}
                  {[500, 1000].map((amount) => (
                    <form key={amount} action={addDriverBalance}>
                      <input type="hidden" name="driverId" value={driver.id} />
                      <input type="hidden" name="amount" value={amount} />
                      <button className="rounded-lg bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-3 py-2 text-sm font-semibold text-white">
                        +{amount}
                      </button>
                    </form>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <h2 className="p-5 text-xl font-bold">Бардык билеттер</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-3">Жүргүнчү</th>
                  <th className="px-5 py-3">Маршрут</th>
                  <th className="px-5 py-3">Күнү</th>
                  <th className="px-5 py-3">Сумма</th>
                  <th className="px-5 py-3">Статус</th>
                  <th className="px-5 py-3">Код</th>
                </tr>
              </thead>
              <tbody>
                {allBookings.map((booking) => (
                  <tr key={booking.id} className="border-t border-slate-100">
                    <td className="px-5 py-3">{booking.passenger.fullName}<br /><span className="text-slate-500">{booking.passenger.phone}</span></td>
                    <td className="px-5 py-3">{booking.trip.fromCity} → {booking.trip.toCity}</td>
                    <td className="px-5 py-3">{booking.trip.date}</td>
                    <td className="px-5 py-3">{booking.totalPrice} сом</td>
                    <td className="px-5 py-3 font-semibold">{booking.status}</td>
                    <td className="px-5 py-3">{booking.ticketCode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
