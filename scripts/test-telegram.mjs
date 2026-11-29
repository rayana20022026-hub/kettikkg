import { config } from "dotenv";
config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_ADMIN_CHAT_ID;

console.log("BOT_TOKEN:", BOT_TOKEN ? BOT_TOKEN.slice(0, 10) + "..." : "NOT SET");
console.log("CHAT_ID:", CHAT_ID);

const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    chat_id: CHAT_ID,
    text: "🔐 <b>Тест</b>\n\nЭто тестовое сообщение от Gettik Admin.\n\nЕсли видите это — Telegram бот работает ✅",
    parse_mode: "HTML",
  }),
});

const data = await res.json();
console.log("Telegram response:", JSON.stringify(data, null, 2));
