// Vercel Cron — runs every 5 minutes
// Checks for meetings starting in ~30 min and ~10 min
// Sends Telegram alert to admin with 1-tap WhatsApp link to notify client

import { JWT } from 'google-auth-library';
import { formatBossMessage } from '../lib/telegram.js';

const FIREBASE_PROJECT = 'crm-personal-clients-manage';
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT}/databases/(default)/documents`;

// ── Firestore helpers ────────────────────────────────────────────────────────

async function getAccessToken(): Promise<string> {
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  if (!clientEmail || !privateKey) throw new Error('Google credentials missing');

  const auth = new JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/datastore'],
  });
  const token = await auth.getAccessToken();
  if (!token.token) throw new Error('Failed to get access token');
  return token.token;
}

async function queryUpcomingMeetings(accessToken: string, fromMs: number, toMs: number): Promise<any[]> {
  const fromISO = new Date(fromMs).toISOString();
  const toISO = new Date(toMs).toISOString();

  const body = {
    structuredQuery: {
      from: [{ collectionId: 'meetings' }],
      where: {
        compositeFilter: {
          op: 'AND',
          filters: [
            {
              fieldFilter: {
                field: { fieldPath: 'status' },
                op: 'EQUAL',
                value: { stringValue: 'Scheduled' },
              },
            },
            {
              fieldFilter: {
                field: { fieldPath: 'startTime' },
                op: 'GREATER_THAN_OR_EQUAL',
                value: { stringValue: fromISO },
              },
            },
            {
              fieldFilter: {
                field: { fieldPath: 'startTime' },
                op: 'LESS_THAN',
                value: { stringValue: toISO },
              },
            },
          ],
        },
      },
    },
  };

  const res = await fetch(`${FIRESTORE_BASE}:runQuery`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Firestore query failed: ${err}`);
  }

  const results: any[] = await res.json();
  return results
    .filter((r: any) => r.document)
    .map((r: any) => {
      const fields = r.document.fields || {};
      const docName: string = r.document.name || '';
      const id = docName.split('/').pop() || '';
      const get = (key: string) =>
        fields[key]?.stringValue ??
        fields[key]?.booleanValue ??
        fields[key]?.integerValue ??
        null;
      return {
        id,
        startTime:    get('startTime'),
        clientName:   get('clientName')  || 'Client',
        clientPhone:  get('clientPhone') || '',
        meetLink:     get('meetLink')    || '',
        type:         get('type')        || 'Online',
        status:       fields['status']?.stringValue ?? 'Scheduled',
        reminderSent30: fields['reminderSent30']?.booleanValue ?? false,
        reminderSent10: fields['reminderSent10']?.booleanValue ?? false,
      };
    });
}

async function markReminderSent(accessToken: string, meetingId: string, field: 'reminderSent30' | 'reminderSent10') {
  const url = `${FIRESTORE_BASE}/meetings/${meetingId}?updateMask.fieldPaths=${field}`;
  await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        [field]: { booleanValue: true },
      },
    }),
  });
}

// ── Telegram helper ──────────────────────────────────────────────────────────

async function sendTelegram(message: string, customGreeting?: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) return;

  const formattedMessage = formatBossMessage(message, customGreeting);

  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: formattedMessage, parse_mode: 'Markdown' }),
  });
}

// ── Cron handler ─────────────────────────────────────────────────────────────

export default async function handler(req: any, res: any) {
  // Verify cron secret
  const authHeader = req.headers['authorization'];
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!process.env.GOOGLE_CLIENT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
    console.log('Google credentials not configured — skipping meeting reminders');
    return res.status(200).json({ skipped: true, reason: 'Google credentials missing' });
  }

  try {
    const accessToken = await getAccessToken();
    const now = Date.now();
    const sent: string[] = [];

    // ── 30-minute window (meetings starting in 25–35 min) ──
    const from30 = now + 25 * 60 * 1000;
    const to30 = now + 35 * 60 * 1000;
    const meetings30 = await queryUpcomingMeetings(accessToken, from30, to30);

    for (const m of meetings30) {
      if (m.reminderSent30) continue;
      if (!m.clientPhone) continue;
      if (m.status === 'Cancelled') continue;

      const timeStr = new Date(m.startTime).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      });

      const clientMsg =
        `Hi ${m.clientName},\n\n` +
        `Your meeting with Sanju Hardy starts in 30 minutes.\n\n` +
        `🕐 ${timeStr}\n` +
        (m.type === 'Online' && m.meetLink
          ? `🔗 Join here: ${m.meetLink}`
          : m.type === 'Call'
          ? `📞 We will call you at +91 ${m.clientPhone} shortly.`
          : `📍 Please start heading to the meeting location now.`) +
        `\n\nLooking forward to our conversation! 🙏\n— Sanju Hardy`;

      const waLink = `https://wa.me/91${m.clientPhone}?text=${encodeURIComponent(clientMsg)}`;

      await sendTelegram(
        [
          `👤 *${m.clientName}* — +91 ${m.clientPhone}`,
          `🕐 Meeting at *${timeStr}*`,
          m.type === 'Online' && m.meetLink ? `🔗 ${m.meetLink}` : '',
          ``,
          `📲 *Send WhatsApp now (1 tap):*`,
          waLink,
        ]
          .filter(Boolean)
          .join('\n'),
        `⏰ *BOSS, 30-MIN REMINDER — TAP TO SEND*`
      );

      await markReminderSent(accessToken, m.id, 'reminderSent30');
      sent.push(`30min:${m.id}`);
    }

    // ── 10-minute window (meetings starting in 7–13 min) ──
    const from10 = now + 7 * 60 * 1000;
    const to10 = now + 13 * 60 * 1000;
    const meetings10 = await queryUpcomingMeetings(accessToken, from10, to10);

    for (const m of meetings10) {
      if (m.reminderSent10) continue;
      if (!m.clientPhone) continue;
      if (m.status === 'Cancelled') continue;

      const timeStr = new Date(m.startTime).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      });

      const clientMsg =
        `Hi ${m.clientName},\n\n` +
        `Your meeting with Sanju Hardy starts in 10 minutes. Please be ready.\n\n` +
        `🕐 ${timeStr}\n` +
        (m.type === 'Online' && m.meetLink
          ? `🔗 Join now: ${m.meetLink}`
          : m.type === 'Call'
          ? `📞 We will call you at +91 ${m.clientPhone} in 10 minutes.`
          : `📍 Please be at the venue now.`) +
        `\n\nLooking forward to our conversation! 🙏\n— Sanju Hardy`;

      const waLink = `https://wa.me/91${m.clientPhone}?text=${encodeURIComponent(clientMsg)}`;

      await sendTelegram(
        [
          `👤 *${m.clientName}* — +91 ${m.clientPhone}`,
          `🕐 Meeting at *${timeStr}*`,
          m.type === 'Online' && m.meetLink ? `🔗 ${m.meetLink}` : '',
          ``,
          `📲 *Send WhatsApp now (1 tap):*`,
          waLink,
        ]
          .filter(Boolean)
          .join('\n'),
        `🔴 *BOSS, 10-MIN REMINDER — TAP TO SEND NOW*`
      );

      await markReminderSent(accessToken, m.id, 'reminderSent10');
      sent.push(`10min:${m.id}`);
    }

    console.log('Meeting reminders processed:', sent.length ? sent : 'none');
    return res.status(200).json({ success: true, processed: sent });
  } catch (error: any) {
    console.error('Meeting reminders cron error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
