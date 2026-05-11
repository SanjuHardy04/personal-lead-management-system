import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { createGoogleMeeting } from "./api/lib/googleCalendar.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { formatBossMessage } from "./api/lib/telegram.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Telegram Notification API
  app.post("/api/notify/telegram", async (req, res) => {
    const { message, bypassBoss } = req.body;
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      return res.status(400).json({ error: "Telegram configuration missing" });
    }

    // Wrap in "Boss" context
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

      res.json({ success: true });
    } catch (error) {
      console.error("Telegram notification error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Google Meeting API
  app.post("/api/meetings/create", async (req, res) => {
    const { title, description, startTime, endTime, guestEmail } = req.body;

    try {
      const meeting = await createGoogleMeeting({
        title,
        description,
        startTime,
        endTime,
        guestEmail
      });
      res.json(meeting);
    } catch (error: any) {
      console.error("Meeting creation error:", error);
      res.status(500).json({ error: error.message || "Failed to create Google Meeting" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    process.stdout.write(`\n🚀 CRM Master Piece Engine Running\n`);
    process.stdout.write(`📍 Local: http://localhost:${PORT}\n`);
    process.stdout.write(`🤖 AI Status: ${process.env.VITE_GEMINI_API ? 'Active' : 'Missing Key'}\n`);
    process.stdout.write(`📢 Telegram: ${process.env.TELEGRAM_BOT_TOKEN ? 'Connected' : 'Missing Token'}\n\n`);
  });
}

// 🛡️ Ironclad Global Error Catchers
process.on('uncaughtException', (err) => {
  process.stderr.write(`\n🔴 CRITICAL ENGINE FAILURE (Uncaught Exception): ${err.stack}\n`);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  process.stderr.write(`\n🔴 CRITICAL ENGINE FAILURE (Unhandled Rejection): ${reason}\n`);
  process.exit(1);
});

process.stdout.write('🏗️ Booting Masterpiece Engine...\n');
startServer().then(() => {
  process.stdout.write('✨ Masterpiece Engine Acknowledged Startup Sequence\n');
}).catch(err => {
  process.stderr.write(`\n🔴 ENGINE FAILED TO START: ${err.message}\n`);
  process.exit(1);
});
