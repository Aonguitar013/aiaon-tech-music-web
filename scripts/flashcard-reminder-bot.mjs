#!/usr/bin/env node
/**
 * 🧠 AiAon Flashcard Reminder Bot (Mon / Wed / Fri 08:15 ICT)
 * Rotates 1 concise, high-value reminder card from scripts/data/flashcard-reminders.json
 * and sends it to Kru Aon's Telegram (@AiAonhub_bot) so key shortcuts & workflows stay top of mind.
 *
 * Zero Hardcoded Secrets: reads TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID from env.
 */

import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

dns.setDefaultResultOrder("ipv4first");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_PATH = path.join(__dirname, "data", "flashcard-reminders.json");

const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || "").trim();
const IS_DRY_RUN = process.argv.includes("--dry-run");

const deck = JSON.parse(fs.readFileSync(DECK_PATH, "utf-8"));
if (!Array.isArray(deck) || deck.length === 0) {
  console.error("❌ flashcard-reminders.json is empty!");
  process.exit(1);
}

// Deterministic rotation index (every Mon/Wed/Fri picks the next card cleanly!)
function pickCardIndex() {
  const envIdx = (process.env.CARD_INDEX || "").trim();
  if (envIdx !== "" && !Number.isNaN(Number(envIdx))) {
    const n = Math.max(0, Number(envIdx) - 1);
    return n % deck.length;
  }
  // Count days since 2026-12-28 (Monday) in Asia/Bangkok
  const nowBangkok = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
  );
  const epoch = new Date("2026-12-28T00:00:00");
  const diffDays = Math.max(0, Math.floor((nowBangkok - epoch) / 86400000));
  // Mon/Wed/Fri cadence (~3 triggers per week) -> map day step cleanly
  const weekNum = Math.floor(diffDays / 7);
  const dow = nowBangkok.getDay(); // 1=Mon, 3=Wed, 5=Fri
  const slotInWeek = dow <= 1 ? 0 : dow <= 3 ? 1 : 2;
  const triggerCount = weekNum * 3 + slotInWeek;
  return triggerCount % deck.length;
}

const idx = pickCardIndex();
const card = deck[idx];

const thaiNow = new Date().toLocaleString("th-TH", {
  timeZone: "Asia/Bangkok",
  dateStyle: "medium",
  timeStyle: "short",
});

const lines = [
  `🧠 <b>การ์ดกันลืมครูอ้น (ใบที่ ${idx + 1}/${deck.length})</b>`,
  `🏷️ ${card.category}  |  🗓️ ${thaiNow} น.`,
  ``,
  `<b>${card.title}</b>`,
  ``,
  card.body,
];

if (card.actionUrl) {
  lines.push(``);
  lines.push(`🔗 <a href="${card.actionUrl}">${card.actionLabel || card.actionUrl}</a>`);
}

lines.push(``);
lines.push(`💡 <i>อยากเพิ่มการ์ดกันลืมใหม่? บอก AI ว่า "เพิ่มการ์ดกันลืมเรื่อง..." ได้เลยครับ</i>`);

const messageHtml = lines.join("\n");

async function sendTelegramWithRetry(html) {
  if (IS_DRY_RUN || !TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log("ℹ️ Dry-run / Local preview mode:\n");
    console.log(html.replace(/<[^>]+>/g, ""));
    return;
  }

  let lastErr = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(
        `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: html,
            parse_mode: "HTML",
            disable_web_page_preview: true,
          }),
          signal: controller.signal,
        }
      );
      clearTimeout(timer);
      if (res.ok) {
        console.log(`✅ ส่งการ์ดกันลืม [${card.id}] เข้า Telegram สำเร็จ! (รอบที่ ${attempt})`);
        return;
      }
      lastErr = `HTTP ${res.status}: ${await res.text()}`;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err?.message || String(err);
    }
    console.warn(`⚠️ Attempt ${attempt} failed: ${lastErr}`);
    if (attempt < 3) await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
  console.error(`❌ ส่ง Telegram ไม่สำเร็จหลังลอง 3 รอบ: ${lastErr}`);
  process.exit(1);
}

await sendTelegramWithRetry(messageHtml);
