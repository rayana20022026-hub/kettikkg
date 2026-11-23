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
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;

    if (!adminEmail || !adminPasswordHash || !adminChatId) {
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

    // Check password
    const passwordMatch = await bcrypt.compare(password, adminPasswordHash);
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
