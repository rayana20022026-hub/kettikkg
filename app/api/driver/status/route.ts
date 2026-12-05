import { createSession, getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "DRIVER") {
    return Response.json({ status: "none" }, { status: 401 });
  }

  // local-only accounts — check localStorage on client, not here
  if (session.userId.startsWith("local-")) {
    return Response.json({
      status: session.verified ? "approved" : "pending",
      approved: session.verified === true,
    });
  }

  const driver = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { verified: true, driverStatus: true, rejectionReason: true, isBlocked: true },
  });
  if (!driver) return Response.json({ status: "none" }, { status: 404 });

  const approved = driver.verified || driver.driverStatus === "approved";

  // The session JWT is signed at login; refresh it when the admin changed the
  // driver's status so the proxy and pages see the current state.
  if (
    session.verified !== driver.verified ||
    session.driverStatus !== driver.driverStatus ||
    (session.isBlocked === true) !== driver.isBlocked
  ) {
    await createSession({
      ...session,
      verified: driver.verified,
      driverStatus: driver.driverStatus,
      isBlocked: driver.isBlocked,
    });
  }

  return Response.json({
    status: driver.driverStatus,     // "none" | "pending" | "approved" | "rejected"
    approved,
    rejectionReason: driver.rejectionReason ?? null,
    isBlocked: driver.isBlocked,
  });
}
