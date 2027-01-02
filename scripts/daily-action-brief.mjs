#!/usr/bin/env node
/**
 * ☀️ AiAon Tech — 08:00 AM Daily Action Brief Bot ("โพยเตรียมตัวประจำวัน")
 * ----------------------------------------------------------------------------
 * Runs every day at 08:00 Asia/Bangkok (0 1 * * * UTC) via GitHub Actions.
 * Gives Kru Aon a 30-second morning briefing across 3 hands-off dimensions:
 *   1. Content & Marketing Runway: Today's scheduled posts + remaining queue days
 *   2. Customer & Queue Radar:
 *      - Live Sticker Brief Rolling Queue (from Telegram pinned message)
 *      - Live LINE OA 24h Chats, Escalated Cases waiting for Kru Aon, Top 3 Asked Topics
 *   3. Financial / Payday Quick Guard:
 *      - Upcoming monthly/annual bills due today or tomorrow
 *      - Payday Broadcast window alert (14–16 & 23–27)
 *
 * Usage:
 *   node scripts/daily-action-brief.mjs
 *   node scripts/daily-action-brief.mjs --dry-run
 */

import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

dns.setDefaultResultOrder("ipv4first");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CALENDAR_JSON_PATH = path.join(__dirname, "data", "content-launch-calendar.json");

const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CEO_CHAT_ID || process.env.TELEGRAM_CHAT_ID || "").trim();
const STICKER_QUEUE_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || TELEGRAM_CHAT_ID).trim();

const GOOGLE_SHEET_CHAT_WEBHOOK_URL = (
  process.env.GOOGLE_SHEET_CHAT_WEBHOOK_URL ||
  "https://script.google.com/macros/s/AKfycbyPRw7GjvTv24XFfCsX73QMvPh4e9AFxxc6bfZZubdck7d1MIILECDHMudDAkhE7bj4TQ/exec"
).trim();

const CONTENT_CALENDAR_SHEET_CSV_URL = (process.env.CONTENT_CALENDAR_SHEET_CSV_URL || "").trim();

const DRY_RUN =
  process.argv.includes("--dry-run") ||
  process.env.DRY_RUN === "1" ||
  process.env.DRY_RUN === "true";

const MONTHLY_BILLS = [
  { day: 1, name: "Gemini Advanced / Google One", amount: 750 },
  { day: 5, name: "Cursor Pro", amount: 720 },
  { day: 12, name: "Suno AI Pro", amount: 360 },
  { day: 15, name: "ChatGPT Plus / Team", amount: 720 },
  { day: 20, name: "Claude Pro / Team", amount: 720 },
  { day: 28, name: "Google Colab Pro", amount: 390 },
];

const ANNUAL_BILLS = [
  { month: 1, day: 18, name: "ต่ออายุโดเมน aiaon.tech (สำคัญสูงสุด!)", amount: 960 },
];

const WEEKDAY_FLYWHEEL = [
  "อาทิตย์: อ่าน Weekly CEO Brief 19:00 + เติมคิวโพสต์ล่วงหน้า 1 สัปดาห์",
  "จันทร์: 🔵 Discovery เสา A (คลิปสั้นโชว์ระบบครู/GAS)",
  "อังคาร: 🎯 ปล่อยโพสต์/รีโพสต์สนามสอบฮิต + เช็กคิวงาน /ai-services",
  "พุธ: 📚 ปล่อย Authority Carousel ให้ความรู้ฟรี (ดึง Save/Share)",
  "พฤหัสบดี: 🐾 Edu-Verse / สื่อเด็กเล็ก หรือรีวิวผลลัพธ์ลูกค้าจริง",
  "ศุกร์: 🎁 แจกของฟรี / Lead Magnet ดึงคนเข้า LINE OA @deu6776s",
  "เสาร์: 🛠️ โฟกัสปิดงานค้าง 1 ชิ้น หรือตั้งเวลาโพสต์สัปดาห์หน้า",
];

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function getBangkokDateParts(offsetDays = 0) {
  const dt = new Date(Date.now() + offsetDays * 86400000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(dt);
  const map = Object.fromEntries(parts.map((p) => [p.type, Number(p.value)]));
  const iso = `${map.year}-${String(map.month).padStart(2, "0")}-${String(map.day).padStart(2, "0")}`;
  const weekdayIdx = new Date(`${iso}T12:00:00+07:00`).getDay();
  return { ...map, iso, weekdayIdx };
}

function formatThaiDate(offsetDays = 0) {
  const dt = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return { ok: res.ok, status: res.status, res };
  } catch (err) {
    return { ok: false, status: 0, res: null, error: err?.message || "Network error" };
  } finally {
    clearTimeout(timer);
  }
}

// ── 1. Load Content Calendar (JSON + optional live Google Sheet CSV) ────────
async function loadContentCalendar() {
  let calendar = { evergreenStreams: [], posts: [] };
  try {
    if (fs.existsSync(CALENDAR_JSON_PATH)) {
      calendar = JSON.parse(fs.readFileSync(CALENDAR_JSON_PATH, "utf8"));
    }
  } catch (err) {
    console.error("⚠️ อ่าน content-launch-calendar.json ไม่สำเร็จ:", err.message);
  }

  if (CONTENT_CALENDAR_SHEET_CSV_URL) {
    const { ok, res } = await fetchWithTimeout(CONTENT_CALENDAR_SHEET_CSV_URL, {}, 8000);
    if (ok && res) {
      const csvText = await res.text().catch(() => "");
      const lines = csvText.split(/\r?\n/).filter(Boolean);
      const livePosts = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.replace(/^"|"$/g, "").trim());
        const dateCol = cols.find((c) => /^\d{4}-\d{2}-\d{2}$/.test(c));
        if (dateCol) {
          livePosts.push({
            date: dateCol,
            time: cols[1] || "19:30",
            code: cols[2] || `POST-${i}`,
            title: cols[3] || "โพสต์จาก Google Sheet",
            platforms: cols[4] ? cols[4].split(/[\/|+]/).map((s) => s.trim()) : ["FB", "IG"],
            folder: "Google Sheet 03_LAUNCH_CALENDAR",
          });
        }
      }
      if (livePosts.length > 0) {
        calendar.posts = livePosts;
      }
    }
  }

  return calendar;
}

// ── 2. Fetch Live Sticker Brief Rolling Queue from Telegram Pinned Message ──
async function fetchStickerQueue() {
  if (!TELEGRAM_BOT_TOKEN || !STICKER_QUEUE_CHAT_ID) {
    return { ok: false, orders: [] };
  }
  const { ok, res } = await fetchWithTimeout(
    `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getChat?chat_id=${encodeURIComponent(STICKER_QUEUE_CHAT_ID)}`,
    {},
    10000
  );
  if (!ok || !res) return { ok: false, orders: [] };
  const data = await res.json().catch(() => null);
  const pinned = data?.result?.pinned_message;
  const pinnedText = String(pinned?.text || pinned?.caption || "");

  try {
    const queueMatch = pinnedText.match(/\[\[STICKER_QUEUE_JSON:(\[[\s\S]*\])\]\]/);
    if (queueMatch) {
      const parsed = JSON.parse(queueMatch[1]);
      if (Array.isArray(parsed)) return { ok: true, orders: parsed };
    }
    const singleMatch = pinnedText.match(/\[\[STICKER_ORDER_JSON:(\{[\s\S]*\})\]\]/);
    if (singleMatch) {
      const parsed = JSON.parse(singleMatch[1]);
      if (parsed?.orderId) return { ok: true, orders: [parsed] };
    }
  } catch {
    // Ignore malformed pinned JSON
  }
  return { ok: true, orders: [] };
}

// ── 3. Fetch Live LINE OA Leads, 24h Chats, Escalations & Top 3 Topics ──────
async function fetchLineLeadsSummary() {
  if (!GOOGLE_SHEET_CHAT_WEBHOOK_URL) {
    return { ok: false, reason: "ยังไม่ตั้งค่า GOOGLE_SHEET_CHAT_WEBHOOK_URL" };
  }
  const sep = GOOGLE_SHEET_CHAT_WEBHOOK_URL.includes("?") ? "&" : "?";
  const { ok, res } = await fetchWithTimeout(
    `${GOOGLE_SHEET_CHAT_WEBHOOK_URL}${sep}action=export_leads`,
    {},
    10000
  );
  if (!ok || !res) return { ok: false, reason: "เชื่อมต่อ Cloud Lead Tracker ไม่สำเร็จ" };
  const data = await res.json().catch(() => null);
  if (!Array.isArray(data?.leads)) {
    return { ok: false, reason: "ยังไม่มีข้อมูลแชทค้าง (พร้อมรับสัญญาณเมื่อมีลูกค้าทัก)" };
  }

  const now = Date.now();
  const since24h = now - 24 * 3600 * 1000;
  const since7d = now - 7 * 86400 * 1000;

  let chats24h = 0;
  let quotedUnpaid = 0;
  const escalatedList = [];
  const topicCounts7d = new Map();

  for (const lead of data.leads) {
    const lastTs = new Date(lead?.lastSeenAt || 0).getTime();
    if (Number.isFinite(lastTs) && lastTs >= since24h) {
      chats24h++;
    }
    if (lead?.status === "quoted") {
      quotedUnpaid++;
    }
    if (lead?.isEscalated === true && lead?.status !== "paid") {
      escalatedList.push({
        name: String(lead?.displayName || "ลูกค้า LINE").slice(0, 28),
        item: String(lead?.lastItem || "สอบถามทั่วไป").slice(0, 36),
      });
    }
    if (Number.isFinite(lastTs) && lastTs >= since7d && lead?.lastItem) {
      const topic = String(lead.lastItem).trim().slice(0, 40);
      if (topic) {
        topicCounts7d.set(topic, (topicCounts7d.get(topic) || 0) + 1);
      }
    }
  }

  const topTopics = [...topicCounts7d.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([topic, count]) => ({ topic, count }));

  return {
    ok: true,
    totalLeads: data.leads.length,
    chats24h,
    quotedUnpaid,
    escalatedList: escalatedList.slice(0, 5),
    escalatedCount: escalatedList.length,
    topTopics,
  };
}

// ── 4. Quick Guard (Bills Due Today/Tomorrow + Payday Radar) ────────────────
function buildQuickGuard() {
  const alerts = [];
  const today = getBangkokDateParts(0);
  const tomorrow = getBangkokDateParts(1);

  for (const [label, dt] of [
    ["วันนี้", today],
    ["พรุ่งนี้", tomorrow],
  ]) {
    for (const b of MONTHLY_BILLS) {
      if (b.day === dt.day) {
        alerts.push(`💳 บิลตัดบัตร${label}: <b>${escapeHtml(b.name)}</b> (${b.amount.toLocaleString("en-US")}฿)`);
      }
    }
    for (const a of ANNUAL_BILLS) {
      if (a.month === dt.month && a.day === dt.day) {
        alerts.push(`🚨 <b>บิลรายปี${label}: ${escapeHtml(a.name)}</b> (${a.amount.toLocaleString("en-US")}฿)`);
      }
    }
  }

  // Domain renewal countdown if <= 20 days
  let targetYear = today.year;
  if (today.month > 1 || (today.month === 1 && today.day > 18)) targetYear += 1;
  const domainDays = Math.round(
    (Date.UTC(targetYear, 0, 18) - Date.UTC(today.year, today.month - 1, today.day)) / 86400000
  );
  if (domainDays > 1 && domainDays <= 20) {
    alerts.push(`🌐 ต่ออายุโดเมน <code>aiaon.tech</code> ในอีก <b>${domainDays} วัน</b> (18 ม.ค. · 960฿)`);
  }

  // Payday Window check
  if ((today.day >= 14 && today.day <= 16) || (today.day >= 23 && today.day <= 27)) {
    alerts.push(`🔥 <b>วันนี้อยู่ในหน้าต่างทองเงินเดือนออก!</b> เหมาะยิง Broadcast LINE OA <code>@deu6776s</code>`);
  } else if (today.day === 13 || today.day === 22) {
    alerts.push(`📣 <b>พรุ่งนี้เข้าหน้าต่างเงินเดือนออก!</b> เตรียมตั้งเวลา Broadcast LINE OA วันนี้`);
  }

  return alerts;
}

// ── Telegram Sender with 3x Retry ───────────────────────────────────────────
async function sendTelegramWithRetry(html) {
  if (DRY_RUN || !TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log(
      DRY_RUN
        ? "🧪 [DRY-RUN] Preview 08:00 Daily Action Brief:\n"
        : "ℹ️ ไม่พบ TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID — แสดงข้อความบน Console:\n"
    );
    console.log(html.replace(/<[^>]+>/g, ""));
    return;
  }

  let lastErr = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    const { ok, status, res, error } = await fetchWithTimeout(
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
      },
      20000
    );
    if (ok && res) {
      const body = await res.json().catch(() => ({}));
      if (body.ok) {
        console.log(`✅ ส่งโพยเตรียมตัว 08:00 น. เข้า Telegram สำเร็จ (รอบที่ ${attempt})`);
        return;
      }
      lastErr = body.description || "unknown";
    } else {
      lastErr = error || `HTTP ${status}`;
    }
    if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 2000));
  }
  throw new Error(`ส่ง Telegram ไม่สำเร็จหลังลอง 3 รอบ: ${lastErr}`);
}

async function main() {
  const today = getBangkokDateParts(0);
  const tomorrow = getBangkokDateParts(1);
  const thaiDate = formatThaiDate(0);

  const [calendar, stickerQueue, lineLeads] = await Promise.all([
    loadContentCalendar(),
    fetchStickerQueue(),
    fetchLineLeadsSummary(),
  ]);

  const posts = Array.isArray(calendar.posts) ? calendar.posts : [];
  const todayPosts = posts.filter((p) => p.date === today.iso);
  const tomorrowPosts = posts.filter((p) => p.date === tomorrow.iso);
  const futurePosts = posts.filter((p) => p.date >= today.iso).sort((a, b) => a.date.localeCompare(b.date));

  let runwayDays = 0;
  if (futurePosts.length > 0) {
    const lastDate = futurePosts[futurePosts.length - 1].date;
    runwayDays = Math.max(
      0,
      Math.round((new Date(`${lastDate}T00:00:00+07:00`).getTime() - new Date(`${today.iso}T00:00:00+07:00`).getTime()) / 86400000)
    );
  }

  const activeEvergreen = (calendar.evergreenStreams || []).filter(
    (s) => today.iso >= s.startDate && today.iso <= s.endDate
  );

  const lines = [];
  lines.push(`☀️ <b>โพยเตรียมตัวธุรกิจ AiAon — 08:00 น.</b>`);
  lines.push(`🗓️ ${escapeHtml(thaiDate)}`);
  lines.push(`━━━━━━━━━━━━━━━━━━`);

  // 1. Content & Runway
  lines.push(`<b>1) 📣 คิวโพสต์วันนี้ &amp; สต็อกคอนเทนต์</b>`);
  if (todayPosts.length > 0) {
    for (const p of todayPosts) {
      const plat = Array.isArray(p.platforms) ? p.platforms.join("/") : "Social";
      lines.push(`• ⏰ <b>${escapeHtml(p.time)} น.</b> [<code>${escapeHtml(p.code)}</code>] ${escapeHtml(p.title)} (${escapeHtml(plat)})`);
    }
  } else {
    lines.push(`• วันนี้ไม่มีคิวโพสต์แคมเปญเฉพาะ — ${escapeHtml(WEEKDAY_FLYWHEEL[today.weekdayIdx])}`);
  }
  if (tomorrowPosts.length > 0) {
    lines.push(`• <i>พรุ่งนี้มีคิว: ${tomorrowPosts.map((p) => `${escapeHtml(p.code)} (${escapeHtml(p.time)} น.)`).join(", ")}</i>`);
  }
  for (const eg of activeEvergreen) {
    lines.push(`• 📌 Evergreen กำลังวิ่ง: ${escapeHtml(eg.name)} (${escapeHtml(eg.cadence)})`);
  }
  const runwayIcon = runwayDays <= 3 ? "🚨" : "✅";
  lines.push(
    `${runwayIcon} สต็อกคิวโพสต์ล่วงหน้า: <b>เหลือ ${runwayDays} วัน</b> (${futurePosts.length} คิว)${runwayDays <= 3 ? " — ควรเติมคิวเพิ่ม!" : ""}`
  );
  lines.push(``);

  // 2. Customer & Queue Radar
  lines.push(`<b>2) 💬 คิวลูกค้า &amp; เสียงจากแชท LINE OA</b>`);
  if (stickerQueue.ok) {
    if (stickerQueue.orders.length > 0) {
      const names = stickerQueue.orders
        .slice(0, 3)
        .map((o) => escapeHtml(o.teacherName || o.orderId || "ลูกค้า"))
        .join(", ");
      lines.push(`• 🎨 คิวบรีฟสติกเกอร์รอผลิต: <b>${stickerQueue.orders.length} คิว</b> (${names})`);
    } else {
      lines.push(`• 🎨 คิวบรีฟสติกเกอร์: <b>0 คิวค้าง</b> ✅`);
    }
  }
  if (lineLeads.ok) {
    lines.push(`• 💬 คนทัก LINE OA (24 ชม.): <b>${lineLeads.chats24h} คน</b> | รอโอน (Quoted): <b>${lineLeads.quotedUnpaid} คน</b>`);
    if (lineLeads.escalatedCount > 0) {
      lines.push(`• 🚨 <b>เคสที่บอทส่งต่อรออ้นตอบ: ${lineLeads.escalatedCount} เคส</b>`);
      for (const esc of lineLeads.escalatedList) {
        lines.push(`   ↳ ${escapeHtml(esc.name)}: ${escapeHtml(esc.item)}`);
      }
    } else {
      lines.push(`• ✅ เคสค้างรออ้นตอบใน LINE OA: <b>0 เคส</b> (บอทรับจบหมด)`);
    }
    if (lineLeads.topTopics.length > 0) {
      const topStr = lineLeads.topTopics.map((t) => `${escapeHtml(t.topic)} (${t.count})`).join(" · ");
      lines.push(`• 🔥 ถามบ่อยสุด (7 วัน): ${topStr}`);
    }
  } else {
    lines.push(`• ℹ️ LINE Lead Radar: <i>${escapeHtml(lineLeads.reason)}</i>`);
  }

  // 3. Quick Guard (only if there are actionable alerts)
  const alerts = buildQuickGuard();
  if (alerts.length > 0) {
    lines.push(``);
    lines.push(`<b>3) 🔔 แจ้งเตือนการเงิน &amp; รอบขาย</b>`);
    for (const a of alerts) {
      lines.push(`• ${a}`);
    }
  }

  lines.push(`━━━━━━━━━━━━━━━━━━`);
  lines.push(`💡 <i>โหมดเจ้าของ: เคลียร์เฉพาะจุดที่มี 🚨 ส่วนที่เหลือปล่อยระบบรันเองได้เลยครับ!</i>`);

  await sendTelegramWithRetry(lines.join("\n"));
}

main().catch((err) => {
  console.error("❌ Fatal Error:", err);
  process.exit(1);
});
