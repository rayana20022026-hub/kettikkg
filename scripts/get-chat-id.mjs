/**
 * Run: node scripts/get-chat-id.mjs
 * Then send any message to your bot @kettik_kg_bot in Telegram.
 * Your chat ID will appear below.
 */

const TOKEN = "8831089462:AAGHn4Ir3njD8GMl2i84_rB9w43AiGgjuZA";

async function getUpdates() {
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/getUpdates`);
  const data = await res.json();

  if (!data.ok) {
    console.error("Error:", data.description);
    return;
  }

  if (!data.result.length) {
    console.log("Нет сообщений. Отправьте любое сообщение боту @kettik_kg_bot и запустите снова.");
    return;
  }

  const seen = new Set();
  for (const update of data.result) {
    const msg = update.message || update.channel_post;
    if (msg) {
      const chatId = msg.chat.id;
      const name = msg.chat.first_name || msg.chat.title || "?";
      if (!seen.has(chatId)) {
        seen.add(chatId);
        console.log(`Chat: ${name} | Chat ID: ${chatId}`);
      }
    }
  }
}

getUpdates();
