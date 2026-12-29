#!/usr/bin/env node
/**
 * 📊 AiAon Tech — Weekly CEO Sales, Top Arenas & 3-Bucket Finance Guard (Sun 19:00 ICT)
 * -------------------------------------------------------------------------------------
 * Sends a clean weekly executive brief to a dedicated Telegram Group/Channel
 * (uses TELEGRAM_CEO_CHAT_ID if configured, otherwise falls back to TELEGRAM_CHAT_ID):
 *   1. 7-Day Revenue & Paid Orders vs Previous 7 Days (from Supabase `used_slip_refs`)
 *   2. Top 3 Hottest Exam Arenas in Last 7 Days (from all 11 `*_profiles` tables)
 *   3. 3-Bucket Finance & Renewal Guard:
 *      - Bucket 1 (Must-Pay Core): Domain `aiaon.tech` (Jan 18) + SlipOK live quota
 *      - Bucket 2 (Free Infra Watch): Vercel / Supabase / GitHub / Render / LINE OA
 *      - Bucket 3 (AI Bills Radar): Upcoming SCB *2971 bills in the next 7 days + Cost Audit
 */

import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CEO_CHAT_ID || process.env.TELEGRAM_CHAT_ID || "").trim();
const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const SLIPOK_BRANCH_ID = (process.env.SLIPOK_BRANCH_ID || "").trim();
const SLIPOK_API_KEY = (process.env.SLIPOK_API_KEY || "").trim();

const EXAM_ARENAS = [
  { label: "KruRank", table: "krurank_profiles" },
  { label: "TGATPro", table: "tgatpro_profiles" },
  { label: "KuruPro", table: "kurupro_profiles" },
  { label: "DirectorPro", table: "directorpro_profiles" },
  { label: "ICPro", table: "icpro_profiles" },
  { label: "OmsinPro", table: "omsinpro_profiles" },
  { label: "GorPorPro", table: "gorporpro_profiles" },
  { label: "SobTongtin", table: "sobtongtin_profiles" },
  { label: "PolicePro", table: "policepro_profiles" },
  { label: "M1Pro", table: "m1pro_profiles" },
  { label: "M4Pro", table: "m4pro_profiles" },
];

/** Monthly AI & Annual Domain Bills (from 00_ROUTINES_AND_BILLS.md — SCB *2971) */
const MONTHLY_BILLS = [
  { day: 1, name: "Gemini Advanced / Google One", amount: 750, bucket: "AI หลัก" },
  { day: 5, name: "Cursor Pro", amount: 720, bucket: "ทบทวนซ้ำซ้อน" },
  { day: 12, name: "Suno AI Pro", amount: 360, bucket: "พักได้ถ้าไม่ได้ทำเพลง" },
  { day: 15, name: "ChatGPT Plus / Team", amount: 720, bucket: "สติกเกอร์/ภาพ" },
  { day: 20, name: "Claude Pro / Team", amount: 720, bucket: "ทบทวนซ้ำซ้อน" },
  { day: 28, name: "Google Colab Pro", amount: 390, bucket: "พิจารณาตัด (มี RTX 5060)" },
];

const ANNUAL_BILLS = [
  { month: 1, day: 18, name: "ต่ออายุโดเมน aiaon.tech (สำคัญสูงสุด!)", amount: 960 },
];

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function fetchJson(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, headers: res.headers, data };
  } catch {
    return { ok: false, status: 0, headers: new Headers(), data: null };
  } finally {
    clearTimeout(timer);
  }
}

function getBangkokDate(offsetDays = 0) {
  const now = new Date(Date.now() + offsetDays * 86400000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, Number(p.value)]));
  return { year: map.year, month: map.month, day: map.day };
}

function getUpcomingBillsNext7Days() {
  const upcoming = [];
  const seen = new Set();
  for (let d = 0; d <= 7; d++) {
    const dt = getBangkokDate(d);
    for (const b of MONTHLY_BILLS) {
      if (b.day === dt.day) {
        const key = `m-${b.name}`;
        if (!seen.has(key)) {
          seen.add(key);
          upcoming.push({ ...b, inDays: d, dateLabel: `วันที่ ${dt.day}/${dt.month}` });
        }
      }
    }
    for (const a of ANNUAL_BILLS) {
      if (a.month === dt.month && a.day === dt.day) {
        const key = `a-${a.name}`;
        if (!seen.has(key)) {
          seen.add(key);
          upcoming.push({ ...a, bucket: "ห้างหลัก", inDays: d, dateLabel: `วันที่ ${dt.day}/${dt.month}` });
        }
      }
    }
  }
  return upcoming;
}

function daysUntilDomainRenewal() {
  const today = getBangkokDate(0);
  let targetYear = today.year;
  if (today.month > 1 || (today.month === 1 && today.day > 18)) {
    targetYear += 1;
  }
  const todayUtc = Date.UTC(today.year, today.month - 1, today.day);
  const targetUtc = Date.UTC(targetYear, 0, 18);
  return Math.round((targetUtc - todayUtc) / 86400000);
}

async function getSlipOkQuota() {
  if (!SLIPOK_BRANCH_ID || !SLIPOK_API_KEY) return null;
  const r = await fetchJson(
    `https://api.slipok.com/api/line/apikey/${encodeURIComponent(SLIPOK_BRANCH_ID)}/quota`,
    { headers: { "x-authorization": SLIPOK_API_KEY } }
  );
  if (!r.ok || !r.data?.success) return null;
  return Number(r.data?.data?.quota ?? 0) + Number(r.data?.data?.specialQuota ?? 0);
}

async function getWeeklySupabaseStats() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return null;
  const sbHeaders = {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
  };
  const now = Date.now();
  const iso7d = new Date(now - 7 * 86400000).toISOString();
  const iso14d = new Date(now - 14 * 86400000).toISOString();

  // Paid slips in last 14 days (split into this week vs last week)
  const slipRes = await fetchJson(
    `${SUPABASE_URL}/rest/v1/used_slip_refs?select=amount,created_at&created_at=gte.${encodeURIComponent(iso14d)}`,
    { headers: sbHeaders }
  );

  let thisWeekOrders = 0;
  let thisWeekRev = 0;
  let prevWeekOrders = 0;
  let prevWeekRev = 0;
  if (slipRes.ok && Array.isArray(slipRes.data)) {
    for (const row of slipRes.data) {
      const amt = Number(row?.amount) || 0;
      if ((row?.created_at || "") >= iso7d) {
        thisWeekOrders++;
        thisWeekRev += amt;
      } else {
        prevWeekOrders++;
        prevWeekRev += amt;
      }
    }
  }

  // New exam users per arena in last 7 days
  const arenaStats = await Promise.all(
    EXAM_ARENAS.map(async (arena) => {
      const r = await fetchJson(
        `${SUPABASE_URL}/rest/v1/${arena.table}?select=user_id&created_at=gte.${encodeURIComponent(iso7d)}`,
        { headers: { ...sbHeaders, Prefer: "count=exact", Range: "0-0" } }
      );
      if (!r.ok) return { label: arena.label, count: 0 };
      const cr = r.headers.get("content-range") || "";
      const m = cr.match(/\/(\d+)$/);
      return { label: arena.label, count: m ? Number(m[1]) : 0 };
    })
  );

  const totalNewUsers = arenaStats.reduce((s, a) => s + a.count, 0);
  const topArenas = arenaStats
    .filter((a) => a.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return { thisWeekOrders, thisWeekRev, prevWeekOrders, prevWeekRev, totalNewUsers, topArenas };
}

async function sendTelegramWithRetry(html) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log("ℹ️ ไม่พบ TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID — แสดงข้อความบน Console:\n");
    console.log(html.replace(/<[^>]+>/g, ""));
    return;
  }

  let lastErr = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: html,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        console.log(`✅ ส่งรายงาน CEO & บัญชี 3 กองเข้า Telegram สำเร็จ! (รอบที่ ${attempt})`);
        return;
      }
      lastErr = `HTTP ${res.status}: ${await res.text().catch(() => "")}`;
    } catch (err) {
      clearTimeout(timer);
      lastErr = String(err?.message || err);
    }
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw new Error(`ส่ง Telegram ไม่สำเร็จหลังลองครบ 3 รอบ: ${lastErr}`);
}

async function main() {
  const [stats, slipOkQuota] = await Promise.all([getWeeklySupabaseStats(), getSlipOkQuota()]);
  const upcoming = getUpcomingBillsNext7Days();
  const domainDays = daysUntilDomainRenewal();
  const totalMonthlyAi = MONTHLY_BILLS.reduce((s, b) => s + b.amount, 0);

  const thaiNow = new Date().toLocaleString("th-TH", {
    timeZone: "Asia/Bangkok",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const lines = [
    `📊 <b>รายงานผู้บริหาร & บัญชี 3 กอง (aiaon.tech)</b>`,
    `🗓️ รอบประจำสัปดาห์: ${escapeHtml(thaiNow)} น.`,
  ];

  if (stats) {
    let diffText = "";
    if (stats.prevWeekRev > 0) {
      const pct = Math.round(((stats.thisWeekRev - stats.prevWeekRev) / stats.prevWeekRev) * 100);
      diffText = ` (${pct >= 0 ? "+" : ""}${pct}% เทียบสัปดาห์ก่อน)`;
    } else if (stats.thisWeekRev > 0) {
      diffText = " (เริ่มมียอดเข้าใหม่!)";
    }
    lines.push("");
    lines.push("<b>💰 ยอดขาย & เรดาร์ตลาด (7 วันล่าสุด):</b>");
    lines.push(`• สลิปผ่านอัตโนมัติ: <b>${stats.thisWeekOrders} ออเดอร์</b> (${stats.thisWeekRev.toLocaleString("th-TH")}฿)${diffText}`);
    lines.push(`• ผู้เข้าซ้อมใหม่ 11 สนาม: <b>+${stats.totalNewUsers} คน</b>`);
    if (stats.topArenas.length > 0) {
      lines.push(`• 🔥 สนามฮิตสุด: ${stats.topArenas.map((a) => `${a.label} (+${a.count})`).join(" | ")}`);
    }
  }

  lines.push("");
  lines.push("<b>🔴 กองที่ 1 — ต้องจ่ายจริงเพื่อให้ห้างไม่ดับ:</b>");
  lines.push(`• โดเมน <code>aiaon.tech</code> (~960฿/ปี): อีก <b>${domainDays} วัน</b> ครบกำหนด (18 ม.ค.)`);
  lines.push(
    `• เครดิต SlipOK: ${slipOkQuota !== null ? `<b>เหลือ ${slipOkQuota} ครั้ง</b>${slipOkQuota < 20 ? " ⚠️ ใกล้หมด รีบเติม!" : " (ปกติ)"}` : "เช็กในใบรายงานตี 5"}`
  );

  lines.push("");
  lines.push("<b>🟡 กองที่ 2 — โครงสร้างห้างฟรี 0฿ (ยังไม่ต้องจ่ายวันนี้):</b>");
  lines.push("• Vercel / GitHub / Supabase / Render (1 ตัวฟรี 750 ชม.) / LINE OA / Telegram → <b>ใช้ฟรีต่อได้ยาวๆ</b>");

  lines.push("");
  lines.push(`<b>✂️ กองที่ 3 — เรดาร์บิล AI (SCB *2971 • รวม ~${totalMonthlyAi.toLocaleString("th-TH")}฿/ด.):</b>`);
  if (upcoming.length > 0) {
    lines.push("<b>⏰ บิลที่จะตัดใน 7 วันข้างหน้า:</b>");
    for (const u of upcoming) {
      const when = u.inDays === 0 ? "วันนี้!" : `อีก ${u.inDays} วัน (${u.dateLabel})`;
      lines.push(`• ${escapeHtml(u.name)}: <b>${u.amount.toLocaleString("th-TH")}฿</b> — ${when} [${escapeHtml(u.bucket)}]`);
    }
  } else {
    lines.push("• 7 วันข้างหน้ายังไม่มีบิลตัดบัตรครับ ✅");
  }
  lines.push("• 💡 <i>ทบทวนลดต้นทุน: Colab Pro (390฿) + AI Coding ซ้ำซ้อน 3 ตัว (เลือกเก็บ 1–2 ตัวที่ใช้ทุกวัน ประหยัด 1,100–1,800฿/ด.)</i>");

  await sendTelegramWithRetry(lines.join("\n"));
}

main().catch((err) => {
  console.error("💥 Error:", err.message);
  process.exit(1);
});
