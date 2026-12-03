exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: "Telegram is not configured" }) };
  }

  try {
    const data = JSON.parse(event.body || "{}");
    const clean = (v, max = 500) => String(v || "Не указано").replace(/[<>]/g, "").slice(0, max);
    const message = [
      "💌 Новые ответы на приглашение!",
      "",
      "🏡 Когда вернётся домой: " + clean(data.home, 250),
      "❤️ Прогулка: " + clean(data.walk, 100),
      "📍 Куда: " + clean(data.place, 100),
      "🫶 Как дела: " + clean(data.mood, 500)
    ].join("\n");

    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message })
    });

    if (!tg.ok) {
      return { statusCode: 502, headers, body: JSON.stringify({ error: "Telegram delivery failed" }) };
    }
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  } catch (error) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid request" }) };
  }
};
