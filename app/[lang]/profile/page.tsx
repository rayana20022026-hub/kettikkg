import { redirect, notFound } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries-shared";
import { getSession } from "@/lib/session";

export const instant = false;
import { prisma } from "@/lib/prisma";

export default async function ProfilePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const copy = lang === "kg"
    ? { account: "Аккаунт", title: "Профиль", name: "Аты-жөнү", phone: "Телефон", role: "Ролу", driver: "Айдоочу", passenger: "Жүргүнчү", balance: "Баланс", car: "Унаа" }
    : lang === "ru"
      ? { account: "Аккаунт", title: "Профиль", name: "Имя", phone: "Телефон", role: "Роль", driver: "Водитель", passenger: "Пассажир", balance: "Баланс", car: "Автомобиль" }
      : { account: "Account", title: "Profile", name: "Full name", phone: "Phone", role: "Role", driver: "Driver", passenger: "Passenger", balance: "Balance", car: "Vehicle" };
  const session = await getSession();
  if (!session) redirect(`/${lang}/auth`);

  let user: {
    fullName: string;
    phone: string;
    role: string;
    balance: number;
    carModel: string | null;
    carNumber: string | null;
  } = {
    fullName: session.fullName,
    phone: session.phone ?? "",
    role: session.role,
    balance: session.balance,
    carModel: null,
    carNumber: null,
  };
  if (!session.userId.startsWith("local-")) {
    try {
      const databaseUser = await prisma.user.findUnique({ where: { id: session.userId } });
      if (databaseUser) user = databaseUser;
    } catch {
      // Keep the signed-in profile data available while the database is offline.
    }
  }

  return (
    <main className="min-h-[calc(100vh-70px)] bg-[var(--background)] px-4 py-10">
      <div className="three-d-card mx-auto max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0D9488]">{copy.account}</p>
        <h1 className="mt-2 text-3xl font-bold">{copy.title}</h1>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-[var(--soft)] p-4"><dt className="text-xs text-[var(--muted)]">{copy.name}</dt><dd className="mt-1 font-bold">{user.fullName}</dd></div>
          <div className="rounded-xl bg-[var(--soft)] p-4"><dt className="text-xs text-[var(--muted)]">{copy.phone}</dt><dd className="mt-1 font-bold">{user.phone}</dd></div>
          <div className="rounded-xl bg-[var(--soft)] p-4"><dt className="text-xs text-[var(--muted)]">{copy.role}</dt><dd className="mt-1 font-bold">{user.role === "DRIVER" ? copy.driver : copy.passenger}</dd></div>
          {user.role === "DRIVER" && <div className="rounded-xl bg-[var(--soft)] p-4"><dt className="text-xs text-[var(--muted)]">{copy.balance}</dt><dd className="mt-1 font-bold text-[#0D9488]">{user.balance} сом</dd></div>}
          {user.carModel && <div className="rounded-xl bg-[var(--soft)] p-4"><dt className="text-xs text-[var(--muted)]">{copy.car}</dt><dd className="mt-1 font-bold">{user.carModel} · {user.carNumber}</dd></div>}
        </dl>
      </div>
    </main>
  );
}
