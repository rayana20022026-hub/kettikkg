import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { generateAdminOtp } from "@/lib/admin-otp";
import { sendTelegramMessage } from "@/lib/telegram";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = (body.email ?? "").trim().toLowerCase();
    const password = (body.password ?? "").trim();

    if (!email || !password) {
      return Response.json(
        { error: "Email и пароль обязательны" },
        { status: 400 }
      );
    }

    const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
    const plainPassword = (process.env.ADMIN_PASSWORD ?? "").trim();
    const passwordHash = (process.env.ADMIN_PASSWORD_HASH ?? "").trim();
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;

    if (!adminEmail) {
      console.error("[admin-login] ADMIN_EMAIL is not set");
      return Response.json(
        { error: "Сервер не настроен. Обратитесь к разработчику." },
        { status: 500 }
      );
    }

    if (!plainPassword && !passwordHash) {
      console.error("[admin-login] Neither ADMIN_PASSWORD nor ADMIN_PASSWORD_HASH is set");
      return Response.json(
        { error: "Сервер не настроен. Обратитесь к разработчику." },
        { status: 500 }
      );
    }

    // Check email
    if (email !== adminEmail) {
      return Response.json(
        { error: "Неверный email или пароль" },
        { status: 401 }
      );
    }

    // Check password — plain text first, then bcrypt hash
    let passwordMatch = false;
    if (plainPassword) {
      // Case-insensitive plain-text comparison so "Admin123!" and "admin123!" both work
      passwordMatch = password.toLowerCase() === plainPassword.toLowerCase();
    }
    if (!passwordMatch && passwordHash) {
      try {
        passwordMatch = await bcrypt.compare(password, passwordHash);
      } catch (err) {
        console.error("[admin-login] bcrypt.compare error:", err);
      }
    }

    if (!passwordMatch) {
      return Response.json(
        { error: "Неверный email или пароль" },
        { status: 401 }
      );
    }

    // Generate OTP
    const otp = generateAdminOtp(email);

    // Always print to server console — useful in dev and as a fallback
    console.log(
      `\n[admin-login] 🔐 OTP for ${email}: ${otp}  (valid 5 min)\n`
    );

    // Try sending via Telegram; never let a Telegram failure block login
    if (adminChatId) {
      try {
        await sendTelegramMessage(
          adminChatId,
          `🔐 <b>Kettik.kg Admin</b>\n\nКод подтверждения для входа в админ-панель:\n\n<b>${otp}</b>\n\n⏱ Действителен 5 минут.`
        );
      } catch (err) {
        console.error("[admin-login] Telegram send failed (OTP is in the server log above):", err);
      }
    }

    // In development, include the OTP in the response so you don't need Telegram
    const isDev = process.env.NODE_ENV !== "production";
    return Response.json({
      message: "Код отправлен в Telegram",
      ...(isDev ? { devOtp: otp } : {}),
    });
  } catch (err) {
    console.error("[admin-login] Unexpected error:", err);
    return Response.json(
      { error: "Внутренняя ошибка сервера" },
      { status: 500 }
    );
  }
}
