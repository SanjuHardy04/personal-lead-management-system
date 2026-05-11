// Vercel Cron Job — runs at 9:00 AM IST (03:30 UTC) every day
// Sends daily motivation + checklist reminder to Telegram
// Even works when the app is closed

import { formatBossMessage } from '../lib/telegram.js';

const FALLBACK_MOTIVATIONS = [
  "Every expert was once a beginner. Keep pushing forward. 🚀💪",
  "Your consistency today is your success tomorrow. Stay focused. 🎯🔥",
  "Small daily improvements lead to stunning results. Keep going. ⚡🌟",
  "Discipline is choosing what you want most over what you want now. 💎🏆",
  "The best time to close a deal is when you're in front of the client. 🤝✨",
  "Winners are not people who never fail, but people who never quit. 🏆🔥",
  "Action is the foundational key to all success. Start now. ⚡🎯",
];

export default async function handler(req: any, res: any) {
  // Vercel automatically calls cron routes — verify it's a legitimate cron call
  const authHeader = req.headers['authorization'];
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return res.status(400).json({ error: 'Telegram not configured' });
  }

  try {
    // 1. Generate motivation — try Gemini, fall back to built-in list
    let motivation = FALLBACK_MOTIVATIONS[new Date().getDay() % FALLBACK_MOTIVATIONS.length];

    const geminiKey = process.env.GEMINI_API || process.env.VITE_GEMINI_API;
    if (geminiKey) {
      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: 'Generate a short, powerful daily motivation for a high-performance sales and project manager. Use 2-3 emojis. Keep it under 150 characters.',
                }],
              }],
            }),
          }
        );

        if (geminiRes.ok) {
          const geminiData = await geminiRes.json();
          const aiText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (aiText) motivation = aiText.trim();
        }
      } catch (geminiError) {
        console.warn('Gemini unavailable in cron, using fallback:', geminiError);
      }
    }

    // 2. Build the daily briefing message
    const today = new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'Asia/Kolkata',
    });

    const body = [
      `🌟 *DAILY MOTIVATION*`,
      `"${motivation}"`,
      ``,
      `📋 *YOUR MORNING CHECKLIST*`,
      `• [ ] Review overdue projects`,
      `• [ ] Send new outreaches`,
      `• [ ] Follow up with FU1 due leads`,
      `• [ ] Check unsigned contracts (3d+)`,
      `• [ ] Update revision notes`,
      `• [ ] Request referrals from closed deals`,
      ``,
      `🎯 *Let's make today count!*`,
    ].join('\n');

    const formattedMessage = formatBossMessage(body, `🌅 *GOOD MORNING BOSS — ${today.toUpperCase()}*`);

    // 3. Send to Telegram
    const telegramRes = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: formattedMessage,
          parse_mode: 'Markdown',
        }),
      }
    );

    if (!telegramRes.ok) {
      const err = await telegramRes.json();
      console.error('Telegram error:', err);
      return res.status(500).json({ error: 'Failed to send Telegram message' });
    }

    console.log('Daily briefing sent successfully');
    return res.status(200).json({ success: true, sentAt: new Date().toISOString() });

  } catch (error) {
    console.error('Cron daily briefing error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
