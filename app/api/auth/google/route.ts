import { NextRequest, NextResponse } from "next/server";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") || "ru";
  const next = searchParams.get("next") || "";
  const role = searchParams.get("role") || "PASSENGER";

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3001";

  if (!clientId) {
    return NextResponse.json({ error: "Google OAuth не настроен" }, { status: 500 });
  }

  const redirectUri = `${appUrl}/api/auth/callback/google`;

  // Encode lang/next/role in state so we can retrieve them in the callback
  const state = Buffer.from(JSON.stringify({ lang, next, role })).toString("base64url");

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
    state,
  });

  return NextResponse.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`);
}
