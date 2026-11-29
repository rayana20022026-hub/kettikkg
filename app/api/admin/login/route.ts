import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { generateAdminOtp } from "@/lib/admin-otp";
import { sendTelegramMessage } from "@/lib/telegram";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json(
        { error: "Email и пароль обязательны" },
        { status: 400 }
      );
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
    const plainPassword = process.env.ADMIN_PASSWORD;
    const passwordHash = process.env.ADMIN_PASSWORD_HASH;

    if (!adminEmail || (!plainPassword && !passwordHash) || !adminChatId) {
      console.error("Admin credentials or Telegram chat ID not configured");
      return Response.json(
        { error: "Сервер не настроен. Обратитесь к разработчику." },
        { status: 500 }
      );
    }

    // Check email
    if (email.trim().toLowerCase() !== adminEmail.toLowerCase()) {
      return Response.json(
        { error: "Неверный email или пароль" },
        { status: 401 }
      );
    }

    // Check password: ADMIN_PASSWORD (plain) takes precedence over ADMIN_PASSWORD_HASH (bcrypt)
    let passwordMatch = false;
    if (plainPassword) {
      passwordMatch = password === plainPassword;
    } else if (passwordHash) {
      passwordMatch = await bcrypt.compare(password, passwordHash);
    }

    if (!passwordMatch) {
      return Response.json(
        { error: "Неверный email или пароль" },
        { status: 401 }
      );
    }

    // Generate OTP and send via Telegram
    const otp = generateAdminOtp(email.trim().toLowerCase());

    await sendTelegramMessage(
      adminChatId,
      `🔐 <b>Kettik.kg Admin</b>\n\nКод подтверждения для входа в админ-панель:\n\n<b>${otp}</b>\n\n⏱ Действителен 5 минут.`
    );

    return Response.json({ message: "Код отправлен в Telegram" });
  } catch (err) {
    console.error("Admin login error:", err);
    return Response.json(
      { error: "Внутренняя ошибка сервера" },
      { status: 500 }
    );
  }
}
