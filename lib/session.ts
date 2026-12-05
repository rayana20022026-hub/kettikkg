import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import jwt from "jsonwebtoken";

const SECRET = process.env.SESSION_SECRET ?? process.env.ADMIN_JWT_SECRET ?? "kettik_session_secret_change_me";
const COOKIE_NAME = "gettik_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export type SessionPayload = {
  userId: string;
  role: "PASSENGER" | "DRIVER";
  fullName: string;
  phone?: string;
  email?: string;
  balance: number;
  verified?: boolean;
  driverStatus?: string; // "none" | "pending" | "approved" | "rejected"
  isBlocked?: boolean;
};

export async function createSession(payload: SessionPayload) {
  // Drop JWT claims left over from a decoded token (re-signing a session).
  const { iat: _iat, exp: _exp, ...claims } = payload as SessionPayload & { iat?: number; exp?: number };
  void _iat; void _exp;
  const token = jwt.sign(claims, SECRET, { expiresIn: "7d" });
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  await connection();
  try {
    const payload = jwt.verify(token, SECRET) as SessionPayload;
    return payload;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
