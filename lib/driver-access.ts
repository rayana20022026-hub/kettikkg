import "server-only";
import { prisma } from "@/lib/prisma";
import { getSession, type SessionPayload } from "@/lib/session";

export type DriverAccess =
  | { state: "anon" }
  | { state: "not-driver"; session: SessionPayload }
  | { state: "blocked"; session: SessionPayload }
  | { state: "pending"; session: SessionPayload; driverStatus: string }
  | { state: "approved"; session: SessionPayload };

/**
 * Resolves the driver's access level from the DATABASE, not from the JWT.
 *
 * The session cookie is signed at login, so after an admin approves a driver
 * its `driverStatus`/`verified` fields are stale until the next login.
 * Every driver-only page and action must use this helper so the dashboard
 * opens right after approval.
 */
export async function getDriverAccess(): Promise<DriverAccess> {
  const session = await getSession();
  if (!session) return { state: "anon" };
  if (session.role !== "DRIVER") return { state: "not-driver", session };

  let verified = session.verified === true;
  let driverStatus = session.driverStatus ?? "none";
  let isBlocked = session.isBlocked === true;

  if (!session.userId.startsWith("local-")) {
    // On a database error keep the session values instead of locking the
    // driver out (Neon can fail the first query while waking up).
    const user = await prisma.user
      .findUnique({
        where: { id: session.userId },
        select: { verified: true, driverStatus: true, isBlocked: true, role: true },
      })
      .catch(() => undefined);
    if (user === null || (user && user.role !== "DRIVER")) {
      return { state: "not-driver", session };
    }
    if (user) {
      verified = user.verified;
      driverStatus = user.driverStatus;
      isBlocked = user.isBlocked;
    }
  }

  const fresh: SessionPayload = { ...session, verified, driverStatus, isBlocked };
  if (isBlocked) return { state: "blocked", session: fresh };
  if (verified || driverStatus === "approved") return { state: "approved", session: fresh };
  return { state: "pending", session: fresh, driverStatus };
}

/** Same check for server actions: returns the session only for approved drivers. */
export async function requireApprovedDriverSession(): Promise<SessionPayload | null> {
  const access = await getDriverAccess();
  return access.state === "approved" ? access.session : null;
}
