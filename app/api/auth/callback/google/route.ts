import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { randomUUID } from "node:crypto";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const stateRaw = searchParams.get("state");
  const error = searchParams.get("error");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3001";

  // User denied access
  if (error) {
    return NextResponse.redirect(`${appUrl}/ru/auth?reason=google-denied`);
  }

  if (!code) {
    return NextResponse.redirect(`${appUrl}/ru/auth?reason=google-error`);
  }

  // Parse state
  let lang = "ru";
  let next = "";
  let role = "PASSENGER";
  try {
    if (stateRaw) {
      const decoded = JSON.parse(Buffer.from(stateRaw, "base64url").toString());
      lang = decoded.lang || "ru";
      next = decoded.next || "";
      role = decoded.role || "PASSENGER";
    }
  } catch {
    /* use defaults */
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = `${appUrl}/api/auth/callback/google`;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${appUrl}/${lang}/auth?reason=google-config-error`);
  }

  // Exchange code for tokens
  let googleTokens: { access_token: string; id_token?: string };
  try {
    const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    googleTokens = await tokenRes.json();
    if (!googleTokens.access_token) {
      throw new Error("No access_token in response");
    }
  } catch (e) {
    console.error("[google-oauth] Token exchange failed:", e);
    return NextResponse.redirect(`${appUrl}/${lang}/auth?reason=google-error`);
  }

  // Get user info from Google
  let googleUser: { id: string; email: string; name: string; picture?: string };
  try {
    const userRes = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${googleTokens.access_token}` },
    });
    googleUser = await userRes.json();
    if (!googleUser.email) {
      throw new Error("No email in Google profile");
    }
  } catch (e) {
    console.error("[google-oauth] Userinfo fetch failed:", e);
    return NextResponse.redirect(`${appUrl}/${lang}/auth?reason=google-error`);
  }

  const email = googleUser.email.toLowerCase();
  const fullName = googleUser.name || email.split("@")[0];

  // Find or create user in DB
  let user;
  try {
    user = await prisma.user.findFirst({ where: { email } });

    if (!user) {
      // Register new user via Google
      const safeRole = role === "DRIVER" ? "DRIVER" : "PASSENGER";
      user = await prisma.user.create({
        data: {
          fullName,
          email,
          phone: `google-${randomUUID().slice(0, 8)}`, // phone is DB-required
          password: `google-oauth-${randomUUID()}`,    // not used for login
          role: safeRole,
          balance: 1000,
          verified: safeRole !== "DRIVER",
          driverStatus: safeRole === "DRIVER" ? "pending" : "none",
          photoUrl: googleUser.picture || null,
        },
      });
    }
  } catch (e) {
    console.error("[google-oauth] DB error:", e);
    return NextResponse.redirect(`${appUrl}/${lang}/auth?reason=google-db-error`);
  }

  if (user.isBlocked) {
    return NextResponse.redirect(`${appUrl}/${lang}/auth?reason=blocked`);
  }

  // Create session
  await createSession({
    userId: user.id,
    role: user.role as "PASSENGER" | "DRIVER",
    fullName: user.fullName,
    phone: user.phone,
    email: user.email ?? undefined,
    balance: user.balance,
    verified: user.verified,
    driverStatus: user.driverStatus ?? "none",
  });

  // Redirect based on role/status
  const driverStatus = user.driverStatus ?? "none";
  if (user.role === "DRIVER" && (driverStatus === "pending" || driverStatus === "rejected")) {
    return NextResponse.redirect(`${appUrl}/${lang}/driver-pending`);
  }
  if (user.role === "DRIVER" && (driverStatus === "approved" || user.verified)) {
    return NextResponse.redirect(`${appUrl}/${lang}/driver`);
  }

  const safeLangs = ["ru", "kg", "en"];
  const safeLang = safeLangs.includes(lang) ? lang : "ru";
  const destination =
    next && (next === `/${safeLang}` || next.startsWith(`/${safeLang}/`) || next.startsWith(`/${safeLang}?`))
      ? next
      : `/${safeLang}`;

  return NextResponse.redirect(`${appUrl}${destination}`);
}
