import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import { verifyAdminOtp } from "@/lib/admin-otp";

const SESSION_COOKIE = "admin_token";
const TOKEN_MAX_AGE_SEC = 60 * 60 * 8; // 8 hours

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return Response.json(
        { error: "Email и код обязательны" },
        { status: 400 }
      );
    }

    const jwtSecret = process.env.ADMIN_JWT_SECRET;
    if (!jwtSecret) {
      return Response.json(
        { error: "Сервер не настроен" },
        { status: 500 }
      );
    }

    const valid = verifyAdminOtp(email.trim().toLowerCase(), code);
    if (!valid) {
      return Response.json(
        { error: "Неверный или истёкший код" },
        { status: 401 }
      );
    }

    // Issue a signed JWT stored as an httpOnly cookie
    const token = jwt.sign(
      { role: "admin", email: email.trim().toLowerCase() },
      jwtSecret,
      { expiresIn: TOKEN_MAX_AGE_SEC }
    );

    const cookieValue = [
      `${SESSION_COOKIE}=${token}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      `Max-Age=${TOKEN_MAX_AGE_SEC}`,
      process.env.NODE_ENV === "production" ? "Secure" : "",
    ]
      .filter(Boolean)
      .join("; ");

    return new Response(JSON.stringify({ message: "Успешный вход" }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": cookieValue,
      },
    });
  } catch (err) {
    console.error("OTP verify error:", err);
    return Response.json({ error: "Внутренняя ошибка сервера" }, { status: 500 });
  }
}
