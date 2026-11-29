import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { AdminUsersClient } from "@/components/AdminUsersClient";
import { TableSkeleton } from "@/components/AdminSkeleton";

export default function UsersPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={8} />}>
      <UsersContent />
    </Suspense>
  );
}

async function UsersContent() {
  await connection();
  const cookieStore = await cookies();
  const secret = process.env.ADMIN_JWT_SECRET;
  const token = cookieStore.get("admin_token")?.value;
  if (!secret || !token) redirect("/admin");
  try {
    const payload = jwt.verify(token, secret) as { role?: string };
    if (payload.role !== "admin") redirect("/admin");
  } catch {
    redirect("/admin");
  }

  const users = await prisma.user
    .findMany({
      select: {
        id: true,
        fullName: true,
        phone: true,
        role: true,
        verified: true,
        createdAt: true,
        balance: true,
      },
      orderBy: { createdAt: "desc" },
    })
    .catch(() => []);

  return (
    <AdminUsersClient
      users={users.map((u) => ({
        id: u.id,
        fullName: u.fullName,
        phone: u.phone,
        role: u.role,
        verified: u.verified,
        balance: u.balance,
        createdAt: u.createdAt.toISOString(),
      }))}
    />
  );
}
