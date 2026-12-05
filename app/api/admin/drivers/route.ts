import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const secret = process.env.ADMIN_JWT_SECRET;
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!secret || !token) return false;
  try {
    const payload = jwt.verify(token, secret) as { role?: string };
    return payload.role === "admin";
  } catch {
    return false;
  }
}

// PATCH /api/admin/drivers  — approve or reject a driver
export async function PATCH(request: NextRequest) {
  if (!(await requireAdmin())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json() as { driverId: string; action: "approve" | "reject"; reason?: string };
  const { driverId, action, reason } = body;

  if (!driverId || !["approve", "reject"].includes(action)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  if (action === "approve") {
    try {
      await prisma.user.update({
        where: { id: driverId },
        data: { verified: true, driverStatus: "approved", rejectionReason: null },
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : "unknown";
      console.error("[api/admin/drivers] approve failed:", message);
      return Response.json({ error: `Ошибка базы данных: ${message}` }, { status: 500 });
    }
  } else {
    try {
      await prisma.user.update({
        where: { id: driverId },
        data: { verified: false, driverStatus: "rejected", rejectionReason: reason ?? null },
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : "unknown";
      console.error("[api/admin/drivers] reject failed:", message);
      return Response.json({ error: `Ошибка базы данных: ${message}` }, { status: 500 });
    }
  }

  return Response.json({ ok: true });
}
