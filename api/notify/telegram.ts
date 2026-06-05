import { formatBossMessage } from '../lib/telegram.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { message, bypassBoss } = req.body;
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return res.status(400).json({ error: "Telegram configuration missing" });
  }

  // Always wrap in "Boss" context unless explicitly bypassed
  const formattedMessage = bypassBoss ? message : formatBossMessage(message);

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: formattedMessage,
        parse_mode: "Markdown",
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Telegram API error:", errorData);
      return res.status(500).json({ error: "Failed to send Telegram message" });
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Telegram notification error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
