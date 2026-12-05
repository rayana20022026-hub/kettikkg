import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const locales = ["ru", "kg", "en"] as const;
const defaultLocale = "kg";

// Legacy alias: the old Kyrgyz locale code was "ky".
// Redirect those URLs to the canonical "kg" prefix.
const legacyRedirects: Record<string, string> = {
  ky: "kg",
};

// Old driver pages → tab of the new driver dashboard (/[lang]/driver/...)
const LEGACY_DRIVER_PATHS: Record<string, string> = {
  "/driver-dashboard": "/driver",
  "/create-trip": "/driver/add-trip",
  "/driver-trips": "/driver/profile",
  "/driver-profile": "/driver/profile",
};

// ── JWT decode (Web Crypto, Edge-safe) ───────────────────────────────────────

function base64UrlDecode(str: string): Uint8Array {
  const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
  const binary = atob(base64 + pad);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function decodeJwt(
  token: string,
  secret: string,
): Promise<Record<string, unknown> | null> {
  try {
    const [headerB64, payloadB64, sigB64] = token.split(".");
    if (!headerB64 || !payloadB64 || !sigB64) return null;

    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );

    const sig = base64UrlDecode(sigB64);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sig as BufferSource,
      enc.encode(`${headerB64}.${payloadB64}`),
    );
    if (!valid) return null;

    const payload = JSON.parse(
      new TextDecoder().decode(base64UrlDecode(payloadB64)),
    ) as Record<string, unknown>;

    if (typeof payload.exp === "number" && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

// ── locale helper (unchanged) ────────────────────────────────────────────────

function getLocale(request: NextRequest): string {
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  if (cookieLocale && (locales as readonly string[]).includes(cookieLocale)) {
    return cookieLocale;
  }

  const header = request.headers.get("accept-language") ?? "";
  const accepted = header
    .split(",")
    .map((part) => part.split(";")[0].trim().split("-")[0])
    .filter(Boolean);

  for (const l of accepted) {
    const mapped = l === "ky" ? "kg" : l;
    if ((locales as readonly string[]).includes(mapped)) return mapped;
  }

  return defaultLocale;
}

// ── main proxy function ───────────────────────────────────────────────────────

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Admin RBAC — /admin/* except the login page itself
  if (pathname.startsWith("/admin/") || pathname === "/admin") {
    if (pathname !== "/admin" && pathname !== "/admin/") {
      const adminSecret = process.env.ADMIN_JWT_SECRET;
      const adminToken = request.cookies.get("admin_token")?.value;

      if (!adminSecret || !adminToken) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }

      const payload = await decodeJwt(adminToken, adminSecret);
      if (!payload || payload.role !== "admin") {
        const res = NextResponse.redirect(new URL("/admin", request.url));
        res.cookies.delete("admin_token");
        return res;
      }
    }
    // Admin pages pass through — no locale rewriting needed
    return NextResponse.next();
  }

  // 2. Legacy /ky/* redirect
  for (const [old, next] of Object.entries(legacyRedirects)) {
    if (pathname.startsWith(`/${old}/`) || pathname === `/${old}`) {
      request.nextUrl.pathname = pathname.replace(
        new RegExp(`^/${old}`),
        `/${next}`,
      );
      return NextResponse.redirect(request.nextUrl, { status: 308 });
    }
  }

  // 3. Already has a valid locale prefix
  const hasLocale = locales.some(
    (locale) =>
      pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  );

  // 4. Driver-only page RBAC (only for localised paths)
  if (hasLocale) {
    const segments = pathname.split("/"); // ["", "ru", "driver", ...]
    const pathWithoutLang = "/" + segments.slice(2).join("/"); // "/driver/..."

    const lang = segments[1] ?? "ru";

    // Old driver pages were merged into the dashboard at /[lang]/driver.
    const legacyTarget = LEGACY_DRIVER_PATHS[pathWithoutLang];
    if (legacyTarget) {
      const url = request.nextUrl.clone();
      url.pathname = `/${lang}${legacyTarget}`;
      return NextResponse.redirect(url);
    }

    // Guard /[lang]/driver and /[lang]/driver/* — must be a logged-in driver.
    // Admin approval is checked against the database in the dashboard layout,
    // because the session cookie can be older than the admin's decision.
    if (pathWithoutLang === "/driver" || pathWithoutLang.startsWith("/driver/")) {
      const sessionSecret =
        process.env.SESSION_SECRET ??
        process.env.ADMIN_JWT_SECRET ??
        "kettik_session_secret_change_me";
      const sessionToken = request.cookies.get("gettik_session")?.value;
      const authUrl = new URL(`/${lang}/auth?next=%2F${lang}%2Fdriver`, request.url);

      if (!sessionToken) return NextResponse.redirect(authUrl);

      const payload = await decodeJwt(sessionToken, sessionSecret);
      if (!payload) return NextResponse.redirect(authUrl);
      if (payload.role !== "DRIVER") {
        return NextResponse.redirect(new URL(`/${lang}`, request.url));
      }
    }

    return NextResponse.next();
  }

  // 5. No locale prefix — redirect to locale-prefixed path
  const locale = getLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: [
    // Skip internal paths, API routes, and static files.
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
