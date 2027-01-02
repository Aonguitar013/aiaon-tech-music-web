#!/usr/bin/env node
/**
 * 📊 AiAon Tech — Weekly CEO Brief Bot (C1)
 * ----------------------------------------------------------------------------
 * Runs every Sunday 19:00 ICT (0 12 * * 0 UTC) via GitHub Actions + manual dispatch.
 *
 * Aggregates from Supabase (with 100% graceful fallback if any table/env is missing):
 *   1. 7-Day Social Followers Delta (`public.social_followers_daily`: FB, IG, LINE OA, YouTube, Web)
 *   2. 7-Day New Web Signups & Active Exam Arenas (Supabase Auth / `profiles` / 11 `*_profiles`)
 *   3. 7-Day & Q1 Paid Orders / Revenue (`public.used_slip_refs`) vs Q1 Base Target (126,300 THB)
 *   4. 4 Sunday Executive KPIs (`00_AIAON_RESEARCH_MASTER_BRAIN_2570.md`) + Actionable Monday Reminder
 *      (including Payday Window Radar: 14–16 & 23–27 if within 3 days)
 *
 * Usage:
 *   node scripts/weekly-ceo-brief.mjs
 *   node scripts/weekly-ceo-brief.mjs --dry-run
 */

import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

dns.setDefaultResultOrder("ipv4first");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CALENDAR_JSON_PATH = path.join(__dirname, "data", "content-launch-calendar.json");

// ── Config (strictly from env — zero hardcoded secrets) ─────────────────────
const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "")
  .trim()
  .replace(/\/+$/, "");
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CEO_CHAT_ID || process.env.TELEGRAM_CHAT_ID || "").trim();
const SLIPOK_BRANCH_ID = (process.env.SLIPOK_BRANCH_ID || "").trim();
const SLIPOK_API_KEY = (process.env.SLIPOK_API_KEY || "").trim();

const DRY_RUN =
  process.argv.includes("--dry-run") ||
  process.env.DRY_RUN === "1" ||
  process.env.DRY_RUN === "true";

const Q1_BASE_TARGET_THB = 126300;
const MONTHLY_FIXED_COST_THB = 3740; // AI Subscriptions monthly baseline (01_AI_SUBSCRIPTION_TRACKER.csv)

const SOCIAL_PLATFORMS = [
  { key: "facebook", icon: "📘", label: "Facebook" },
  { key: "instagram", icon: "📸", label: "Instagram" },
  { key: "line_oa", icon: "💬", label: "LINE OA" },
  { key: "youtube", icon: "📺", label: "YouTube" },
  { key: "web_members", icon: "🌐", label: "Web Members" },
];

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

// ── Helpers ─────────────────────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function fmtNum(n) {
  return Math.round(Number(n || 0)).toLocaleString("en-US");
}

function fmtBaht(n) {
  return `${Math.round(Number(n || 0)).toLocaleString("en-US")}฿`;
}

function fmtDelta(delta) {
  if (delta === null || delta === undefined || Number.isNaN(delta)) return "N/A";
  const rounded = Math.round(Number(delta));
  if (rounded > 0) return `+${rounded.toLocaleString("en-US")}`;
  if (rounded < 0) return `${rounded.toLocaleString("en-US")}`;
  return "0";
}

function buildProgressBar(current, target, width = 10) {
  const safeTarget = target > 0 ? target : 1;
  const pct = Math.max(0, (Number(current || 0) / safeTarget) * 100);
  const filled = Math.min(width, Math.max(0, Math.round((pct / 100) * width)));
  const bar = "🟩".repeat(filled) + "⬜".repeat(width - filled);
  return { bar, pct: pct.toFixed(1) };
}

function getDateStrInTz(timeZone, offsetDays = 0) {
  const dt = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(dt); // YYYY-MM-DD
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
  return { year: map.year, month: map.month, day: map.day };
}

function formatThaiShortDate(offsetDays = 0) {
  const dt = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    day: "numeric",
    month: "short",
  }).format(dt);
}

function isMissingTableResponse(res) {
  return (
    res.status === 404 ||
    res.data?.code === "42P01" ||
    res.data?.code === "PGRST205" ||
    res.data?.code === "PGRST204"
  );
}

async function fetchJson(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, headers: res.headers, data };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      headers: new Headers(),
      data: { error: { message: err?.message || "Network error" } },
    };
  } finally {
    clearTimeout(timer);
  }
}

function getSupabaseHeaders() {
  return {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
  };
}

// ── 1. 7-Day Social Followers Delta (`public.social_followers_daily`) ───────
async function fetchSocialFollowers7d() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return { ok: false, reason: "ยังไม่ตั้งค่า SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY", platforms: [] };
  }

  const date21dAgo = getDateStrInTz("Asia/Bangkok", -21);
  const date7dAgo = getDateStrInTz("Asia/Bangkok", -7);

  const res = await fetchJson(
    `${SUPABASE_URL}/rest/v1/social_followers_daily?select=snapshot_date,platform,followers_count&snapshot_date=gte.${date21dAgo}&order=snapshot_date.desc&limit=500`,
    { headers: getSupabaseHeaders() }
  );

  if (!res.ok) {
    return {
      ok: false,
      reason: isMissingTableResponse(res)
        ? "ยังไม่พบตาราง social_followers_daily ใน Supabase"
        : `ดึงข้อมูล social_followers_daily ไม่สำเร็จ (HTTP ${res.status})`,
      platforms: [],
    };
  }

  const rows = Array.isArray(res.data) ? res.data : [];
  if (rows.length === 0) {
    return { ok: false, reason: "ยังไม่มี Snapshot ใน social_followers_daily", platforms: [] };
  }

  const platforms = [];
  let totalLatest = 0;
  let totalDelta7d = 0;
  let hasAnyDelta = false;
  let latestSnapshotDate = "";

  for (const p of SOCIAL_PLATFORMS) {
    const platRows = rows.filter((r) => r.platform === p.key);
    if (platRows.length === 0) {
      platforms.push({ ...p, count: null, delta7d: null, latestDate: null });
      continue;
    }

    const latest = platRows[0];
    const latestCount = Number(latest.followers_count || 0);
    if (!latestSnapshotDate || latest.snapshot_date > latestSnapshotDate) {
      latestSnapshotDate = latest.snapshot_date;
    }

    const priorRows = platRows.filter((r) => r.snapshot_date < latest.snapshot_date);
    const baseline =
      priorRows.find((r) => r.snapshot_date <= date7dAgo) ||
      priorRows[priorRows.length - 1] ||
      null;

    const delta7d = baseline ? latestCount - Number(baseline.followers_count || 0) : null;

    totalLatest += latestCount;
    if (delta7d !== null) {
      totalDelta7d += delta7d;
      hasAnyDelta = true;
    }

    platforms.push({
      ...p,
      count: latestCount,
      delta7d,
      latestDate: latest.snapshot_date,
    });
  }

  return {
    ok: true,
    latestSnapshotDate,
    platforms,
    totalLatest,
    totalDelta7d: hasAnyDelta ? totalDelta7d : null,
  };
}

// ── 2. 7-Day New Web Signups & Active Exam Arenas ───────────────────────────
async function fetchWebSignupsAndArenas7d() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return {
      ok: false,
      reason: "ยังไม่ตั้งค่า SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY",
      newSignups7d: null,
      totalAuthUsers: null,
      activeArenas7d: null,
      topArenas: [],
    };
  }

  const sbHeaders = getSupabaseHeaders();
  const iso7d = new Date(Date.now() - 7 * 86400000).toISOString();

  // 2a. Count new signups via Supabase Auth Admin API (graceful fallback to `profiles`)
  let newSignups7d = null;
  let totalAuthUsers = null;
  let signupSource = "";

  const authPage1 = await fetchJson(
    `${SUPABASE_URL}/auth/v1/admin/users?page=1&per_page=200`,
    { headers: sbHeaders }
  );

  if (authPage1.ok && Array.isArray(authPage1.data?.users)) {
    const authTotalHeader = Number(authPage1.headers.get("x-total-count") || 0);
    const authTotalBody = Number(authPage1.data?.total || 0);
    totalAuthUsers = authTotalHeader || authTotalBody || authPage1.data.users.length;
    signupSource = "auth.users";

    let count = 0;
    const scanUsers = (users) => {
      for (const u of users) {
        if ((u?.created_at || "") >= iso7d) count++;
      }
    };
    scanUsers(authPage1.data.users);

    // Paginate up to 5 pages (1,000 users) if needed
    let page = 2;
    while (authPage1.data.users.length === 200 && page <= 5) {
      const nextRes = await fetchJson(
        `${SUPABASE_URL}/auth/v1/admin/users?page=${page}&per_page=200`,
        { headers: sbHeaders }
      );
      const nextUsers = Array.isArray(nextRes.data?.users) ? nextRes.data.users : [];
      if (!nextRes.ok || nextUsers.length === 0) break;
      scanUsers(nextUsers);
      if (nextUsers.length < 200) break;
      page++;
    }
    newSignups7d = count;
  } else {
    // Graceful fallback: query `public.profiles` with `created_at >= iso7d`
    const profRes = await fetchJson(
      `${SUPABASE_URL}/rest/v1/profiles?select=id&created_at=gte.${encodeURIComponent(iso7d)}`,
      { headers: { ...sbHeaders, Prefer: "count=exact", Range: "0-0" } }
    );
    if (profRes.ok) {
      const cr = profRes.headers.get("content-range") || "";
      const m = cr.match(/\/(\d+)$/);
      newSignups7d = m ? Number(m[1]) : 0;
      signupSource = "profiles";
    }
  }

  // 2b. Active profiles across 11 Exam Arenas in last 7 days (`updated_at >= iso7d`)
  const arenaStats = await Promise.all(
    EXAM_ARENAS.map(async (arena) => {
      const r = await fetchJson(
        `${SUPABASE_URL}/rest/v1/${arena.table}?select=user_id&updated_at=gte.${encodeURIComponent(iso7d)}`,
        { headers: { ...sbHeaders, Prefer: "count=exact", Range: "0-0" } }
      );
      if (!r.ok) return { label: arena.label, active7d: 0, ok: false };
      const cr = r.headers.get("content-range") || "";
      const m = cr.match(/\/(\d+)$/);
      return { label: arena.label, active7d: m ? Number(m[1]) : 0, ok: true };
    })
  );

  const okArenas = arenaStats.filter((a) => a.ok);
  const activeArenas7d = okArenas.length > 0
    ? okArenas.reduce((sum, a) => sum + a.active7d, 0)
    : null;
  const topArenas = okArenas
    .filter((a) => a.active7d > 0)
    .sort((a, b) => b.active7d - a.active7d)
    .slice(0, 3);

  return {
    ok: newSignups7d !== null || activeArenas7d !== null,
    signupSource,
    newSignups7d,
    totalAuthUsers,
    activeArenas7d,
    topArenas,
  };
}

// ── 3. 7-Day & Q1 Paid Orders / Revenue (`public.used_slip_refs`) ───────────
async function fetchOrdersAndRevenue() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return {
      ok: false,
      reason: "ยังไม่ตั้งค่า SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY",
      orders7d: 0,
      rev7d: 0,
      ordersPrev7d: 0,
      revPrev7d: 0,
      ordersQ1: 0,
      revQ1: 0,
      topProduct7d: null,
    };
  }

  const sbHeaders = getSupabaseHeaders();
  const todayBkk = getBangkokDateParts(0);
  const q1StartIso = `${todayBkk.year}-01-01T00:00:00+07:00`;
  const q1EndIso = `${todayBkk.year}-04-01T00:00:00+07:00`;
  const monthStartIso = `${todayBkk.year}-${String(todayBkk.month).padStart(2, "0")}-01T00:00:00+07:00`;
  const iso7d = new Date(Date.now() - 7 * 86400000).toISOString();
  const iso14d = new Date(Date.now() - 14 * 86400000).toISOString();

  const earliestTs = Math.min(
    new Date(iso14d).getTime(),
    new Date(q1StartIso).getTime(),
    new Date(monthStartIso).getTime()
  );
  const earliestIso = new Date(earliestTs).toISOString();

  const slipRes = await fetchJson(
    `${SUPABASE_URL}/rest/v1/used_slip_refs?select=amount,created_at,product_title,channel&created_at=gte.${encodeURIComponent(earliestIso)}&limit=5000`,
    { headers: sbHeaders }
  );

  if (!slipRes.ok) {
    return {
      ok: false,
      reason: isMissingTableResponse(slipRes)
        ? "ยังไม่พบตาราง used_slip_refs ใน Supabase"
        : `ดึงข้อมูล used_slip_refs ไม่สำเร็จ (HTTP ${slipRes.status})`,
      orders7d: 0,
      rev7d: 0,
      ordersPrev7d: 0,
      revPrev7d: 0,
      ordersMTD: 0,
      revMTD: 0,
      ordersQ1: 0,
      revQ1: 0,
      topProduct7d: null,
    };
  }

  const rows = Array.isArray(slipRes.data) ? slipRes.data : [];
  const t7d = new Date(iso7d).getTime();
  const t14d = new Date(iso14d).getTime();
  const tMonthStart = new Date(monthStartIso).getTime();
  const tQ1Start = new Date(q1StartIso).getTime();
  const tQ1End = new Date(q1EndIso).getTime();

  let orders7d = 0;
  let rev7d = 0;
  let ordersPrev7d = 0;
  let revPrev7d = 0;
  let ordersMTD = 0;
  let revMTD = 0;
  let ordersQ1 = 0;
  let revQ1 = 0;
  const productCounts7d = new Map();

  for (const row of rows) {
    const amt = Number(row?.amount) || 0;
    const ts = new Date(row?.created_at || 0).getTime();
    if (!Number.isFinite(ts)) continue;

    if (ts >= t7d) {
      orders7d++;
      rev7d += amt;
      const title = String(row?.product_title || "สินค้าดิจิทัล").trim();
      productCounts7d.set(title, (productCounts7d.get(title) || 0) + 1);
    } else if (ts >= t14d) {
      ordersPrev7d++;
      revPrev7d += amt;
    }

    if (ts >= tMonthStart) {
      ordersMTD++;
      revMTD += amt;
    }

    if (ts >= tQ1Start && ts < tQ1End) {
      ordersQ1++;
      revQ1 += amt;
    }
  }

  let topProduct7d = null;
  for (const [title, count] of productCounts7d.entries()) {
    if (!topProduct7d || count > topProduct7d.count) {
      topProduct7d = { title, count };
    }
  }

  return {
    ok: true,
    q1YearBE: todayBkk.year + 543,
    orders7d,
    rev7d,
    ordersPrev7d,
    revPrev7d,
    ordersMTD,
    revMTD,
    ordersQ1,
    revQ1,
    topProduct7d,
  };
}

// ── 3b. 7-Day Site Traffic & Conversion Funnel (`public.site_funnel_events`) ─
async function fetchTrafficFunnel7d() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return { ok: false };
  }
  const iso7d = new Date(Date.now() - 7 * 86400000).toISOString();
  const res = await fetchJson(
    `${SUPABASE_URL}/rest/v1/site_funnel_events?select=event_type,path,referrer_host&created_at=gte.${encodeURIComponent(iso7d)}&limit=10000`,
    { headers: getSupabaseHeaders() }
  );
  if (!res.ok || !Array.isArray(res.data)) {
    return { ok: false };
  }

  let views = 0;
  let ctaClicks = 0;
  const pageCounts = new Map();
  const refCounts = new Map();

  for (const ev of res.data) {
    if (ev?.event_type === "page_view") {
      views++;
      const p = String(ev?.path || "/");
      pageCounts.set(p, (pageCounts.get(p) || 0) + 1);
      if (ev?.referrer_host) {
        const host = String(ev.referrer_host);
        refCounts.set(host, (refCounts.get(host) || 0) + 1);
      }
    } else if (ev?.event_type === "line_cta" || ev?.event_type === "checkout_click") {
      ctaClicks++;
    }
  }

  const topPages = [...pageCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([p, c]) => ({ path: p, count: c }));

  const topRefs = [...refCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([h, c]) => ({ host: h, count: c }));

  return { ok: true, views, ctaClicks, topPages, topRefs };
}

// ── 3c. Content Queue Runway & SlipOK Quota Guard ───────────────────────────
function getContentRunway() {
  try {
    if (!fs.existsSync(CALENDAR_JSON_PATH)) return null;
    const cal = JSON.parse(fs.readFileSync(CALENDAR_JSON_PATH, "utf8"));
    const todayIso = getDateStrInTz("Asia/Bangkok", 0);
    const futurePosts = (cal.posts || [])
      .filter((p) => p.date >= todayIso)
      .sort((a, b) => a.date.localeCompare(b.date));
    if (futurePosts.length === 0) return { days: 0, count: 0 };
    const lastDate = futurePosts[futurePosts.length - 1].date;
    const days = Math.max(
      0,
      Math.round((new Date(`${lastDate}T00:00:00+07:00`).getTime() - new Date(`${todayIso}T00:00:00+07:00`).getTime()) / 86400000)
    );
    return { days, count: futurePosts.length };
  } catch {
    return null;
  }
}

async function fetchSlipOkQuota() {
  if (!SLIPOK_BRANCH_ID || !SLIPOK_API_KEY) return null;
  const r = await fetchJson(
    `https://api.slipok.com/api/line/apikey/${encodeURIComponent(SLIPOK_BRANCH_ID)}/quota`,
    { headers: { "x-authorization": SLIPOK_API_KEY } }
  );
  if (!r.ok || !r.data?.success) return null;
  return Number(r.data?.data?.quota ?? 0) + Number(r.data?.data?.specialQuota ?? 0);
}

// ── 4. Actionable Monday Reminder & Payday Window Radar (14–16 / 23–27) ────
function buildMondayReminder() {
  let paydayHit = null;

  for (let offset = 0; offset <= 3; offset++) {
    const d = getBangkokDateParts(offset);
    if (d.day >= 14 && d.day <= 16) {
      paydayHit = { window: "14–16 (เงินเดือนข้าราชการรอบ 1)", inDays: offset, dateLabel: `${d.day}/${d.month}` };
      break;
    }
    if (d.day >= 23 && d.day <= 27) {
      paydayHit = { window: "23–27 (เงินเดือนรอบ 2 + เอกชน)", inDays: offset, dateLabel: `${d.day}/${d.month}` };
      break;
    }
  }

  if (paydayHit) {
    const timingText =
      paydayHit.inDays === 0
        ? "อยู่ในหน้าต่างทองแล้ววันนี้!"
        : `อีก ${paydayHit.inDays} วันเข้าหน้าต่างทอง (${paydayHit.dateLabel})`;
    return [
      `🔥 <b>Payday Window Alert (${escapeHtml(paydayHit.window)})</b> — ${escapeHtml(timingText)}`,
      `• พรุ่งนี้จันทร์ 45 น.: ปล่อยคลิป 🔵 Discovery เสา A + เตรียมยิงโปร Bundle/Broadcast เฉพาะ Tag บน LINE OA <code>@deu6776s</code> (Exclude <code>mkt_optout</code> 100%)`,
    ];
  }

  return [
    `🎯 <b>โฟกัสเช้าวันจันทร์ (45 น. — Weekly Flywheel OS):</b>`,
    `• 🔵 <b>Discovery #1 (เสา A):</b> อัดคลิปสั้น 30–45 วิ โชว์ระบบ GAS ลดงานครู 2 ชม. → 5 น. (ใส่ชื่อกลุ่มใน 3 วิแรกดัน Shares Rate)`,
    `• ♻️ <b>Relaunch Pick:</b> เลือก 1 สินค้าเดิมเปลี่ยนพาดหัว/มุมเล่าแทนการเขียนโค้ดใหม่`,
  ];
}

// ── Telegram Delivery with 3x Retry ─────────────────────────────────────────
async function sendTelegramWithRetry(html) {
  if (DRY_RUN || !TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log(
      DRY_RUN
        ? "🧪 [DRY-RUN] Preview Weekly CEO Brief Telegram message:\n"
        : "ℹ️ ไม่พบ TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID — แสดงข้อความบน Console:\n"
    );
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
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        console.log(`✅ ส่งรายงาน Weekly CEO Brief เข้า Telegram สำเร็จ (รอบที่ ${attempt})`);
        return;
      }
      lastErr = `HTTP ${res.status}: ${body.description || "unknown"}`;
    } catch (err) {
      lastErr = err?.message || "network error";
    } finally {
      clearTimeout(timer);
    }
    await new Promise((r) => setTimeout(r, attempt * 2000));
  }
  throw new Error(`ส่ง Telegram ไม่สำเร็จหลังลอง 3 รอบ: ${lastErr}`);
}

// ── Main ────────────────────────────────────────────────────────────────────
async function main() {
  const todayBkk = getBangkokDateParts(0);
  const yearBE = todayBkk.year + 543;
  const weekRangeStr = `${formatThaiShortDate(-6)} – ${formatThaiShortDate(0)} ${yearBE}`;

  const [social, web, sales, funnel, slipOkQuota] = await Promise.all([
    fetchSocialFollowers7d(),
    fetchWebSignupsAndArenas7d(),
    fetchOrdersAndRevenue(),
    fetchTrafficFunnel7d(),
    fetchSlipOkQuota(),
  ]);
  const contentRunway = getContentRunway();

  const lines = [];
  lines.push(`📊 <b>AiAon Weekly CEO Brief (รอบสัปดาห์ ${escapeHtml(weekRangeStr)})</b>`);
  lines.push(`━━━━━━━━━━━━━━━━━━`);

  // Section 1: 7-Day Social Followers Delta
  lines.push(`<b>1) 📈 ผู้ติดตามรวม 5 ช่องทาง (7 วันล่าสุด)</b>`);
  if (social.ok) {
    for (const p of social.platforms) {
      if (p.count === null) {
        lines.push(`${p.icon} ${escapeHtml(p.label)}: <i>รอข้อมูล</i>`);
      } else {
        const deltaTag = p.delta7d !== null ? ` <i>(${fmtDelta(p.delta7d)})</i>` : "";
        lines.push(`${p.icon} ${escapeHtml(p.label)}: <b>${fmtNum(p.count)}</b>${deltaTag}`);
      }
    }
    const totalDeltaStr = social.totalDelta7d !== null ? ` (${fmtDelta(social.totalDelta7d)} / 7 วัน)` : "";
    lines.push(`🏆 <b>รวมทั้งหมด: ${fmtNum(social.totalLatest)}</b>${escapeHtml(totalDeltaStr)}`);
  } else {
    lines.push(`⚠️ <i>${escapeHtml(social.reason)}</i>`);
  }
  lines.push(``);

  // Section 2: 7-Day New Web Signups & Arena Active
  lines.push(`<b>2) 🌐 สมาชิกใหม่ &amp; สนามสอบ Active (7 วัน)</b>`);
  if (web.ok) {
    const signupText =
      web.newSignups7d !== null
        ? `<b>+${fmtNum(web.newSignups7d)} คน</b>${web.totalAuthUsers ? ` (สะสม ${fmtNum(web.totalAuthUsers)} คน)` : ""}`
        : `<i>รอข้อมูล Auth/Profiles</i>`;
    lines.push(`• สมัครสมาชิกเว็บใหม่ (7d): ${signupText}`);

    if (web.activeArenas7d !== null) {
      const topStr =
        web.topArenas.length > 0
          ? ` | ฮิตสุด: ${web.topArenas.map((a) => `${escapeHtml(a.label)} (${fmtNum(a.active7d)})`).join(", ")}`
          : "";
      lines.push(`• สนามสอบ Active (11 สนาม): <b>${fmtNum(web.activeArenas7d)} โปรไฟล์</b>${topStr}`);
    } else {
      lines.push(`• สนามสอบ Active: <i>ยังไม่มีข้อมูลสัปดาห์นี้</i>`);
    }
  } else {
    lines.push(`⚠️ <i>${escapeHtml(web.reason || "ยังไม่สามารถดึงข้อมูลสมาชิกเว็บได้")}</i>`);
  }
  if (funnel.ok) {
    lines.push(`• ทราฟฟิกเว็บ (7d): <b>${fmtNum(funnel.views)} วิว</b> → คลิกสั่งซื้อ/LINE <b>${fmtNum(funnel.ctaClicks)} ครั้ง</b>`);
    if (funnel.topPages.length > 0) {
      lines.push(`• หน้าฮิต 7d: ${funnel.topPages.map((p) => `<code>${escapeHtml(p.path)}</code> (${p.count})`).join(" · ")}`);
    }
    if (funnel.topRefs.length > 0) {
      lines.push(`• แหล่งที่มาหลัก: ${funnel.topRefs.map((r) => `${escapeHtml(r.host)} (${r.count})`).join(" · ")}`);
    }
  }
  if (contentRunway) {
    const rwIcon = contentRunway.days <= 3 ? "🚨" : "📅";
    lines.push(`${rwIcon} สต็อกคิวโพสต์ล่วงหน้า: <b>เหลือ ${contentRunway.days} วัน</b> (${contentRunway.count} คิว)`);
  }
  lines.push(``);

  // Section 3: 7-Day & Q1 Paid Orders / Revenue + Monthly Break-Even Meter
  lines.push(`<b>3) 💰 ยอดขาย SlipOK, จุดคุ้มทุนรายเดือน &amp; เป้า Q1 ${sales.q1YearBE || yearBE}</b>`);
  if (sales.ok) {
    const revDelta = sales.rev7d - sales.revPrev7d;
    const revDeltaStr = sales.ordersPrev7d > 0 || sales.revPrev7d > 0 ? ` (${fmtDelta(revDelta)}฿ vs สัปดาห์ก่อน)` : "";
    lines.push(`• 7 วันล่าสุด: <b>${fmtBaht(sales.rev7d)}</b> (${fmtNum(sales.orders7d)} ออเดอร์)${escapeHtml(revDeltaStr)}`);
    if (sales.topProduct7d) {
      lines.push(`• ขายดีสุด 7d: ${escapeHtml(sales.topProduct7d.title.slice(0, 48))} (${sales.topProduct7d.count} ออเดอร์)`);
    }
    // Monthly Break-Even vs Fixed Cost (3,740 THB)
    const netMTD = sales.revMTD - MONTHLY_FIXED_COST_THB;
    const { bar: beBar, pct: bePct } = buildProgressBar(sales.revMTD, MONTHLY_FIXED_COST_THB, 8);
    const beStatus =
      netMTD >= 0
        ? `🎉 กำไรสุทธิ <b>+${fmtBaht(netMTD)}</b>`
        : `อีก <b>${fmtBaht(Math.abs(netMTD))}</b> ถึงจุดคุ้มทุน`;
    lines.push(`• จุดคุ้มทุนเดือนนี้ (${fmtBaht(sales.revMTD)} / ${fmtBaht(MONTHLY_FIXED_COST_THB)}): ${beBar} ${bePct}% (${beStatus})`);

    const { bar, pct } = buildProgressBar(sales.revQ1, Q1_BASE_TARGET_THB, 10);
    const remaining = Math.max(0, Q1_BASE_TARGET_THB - sales.revQ1);
    lines.push(`• สะสม Q1: <b>${fmtBaht(sales.revQ1)} / ${fmtBaht(Q1_BASE_TARGET_THB)}</b> (${fmtNum(sales.ordersQ1)} ออเดอร์)`);
    lines.push(`${bar} <b>${pct}%</b> (อีก ${fmtBaht(remaining)})`);
  } else {
    const { bar, pct } = buildProgressBar(0, Q1_BASE_TARGET_THB, 10);
    lines.push(`⚠️ <i>${escapeHtml(sales.reason)}</i>`);
    lines.push(`• เป้า Base Q1: ${bar} ${pct}% (0฿ / ${fmtBaht(Q1_BASE_TARGET_THB)})`);
  }
  if (slipOkQuota !== null && slipOkQuota < 20) {
    lines.push(`🚨 <b>SlipOK เหลือน้อย: ${slipOkQuota} ครั้ง</b> — รีบเติมโควตาก่อนระบบตรวจสลิปสะดุด!`);
  }
  lines.push(``);

  // Section 4: 4 Sunday KPIs Scorecard (Master Brain 2570)
  const linePlatform = social.platforms.find((p) => p.key === "line_oa");
  const lineDelta7d = linePlatform?.delta7d ?? null;
  const ownedLeadsDelta =
    lineDelta7d !== null || web.newSignups7d !== null
      ? (lineDelta7d || 0) + (web.newSignups7d || 0)
      : null;

  lines.push(`<b>4) 🎯 เช็กลิสต์ 4 KPI วันอาทิตย์ (2 นาทีจบ)</b>`);
  lines.push(`1. <b>Sends/Shares Rate ≥ 1–2%:</b> เช็ก Insights FB/IG/TT (ถ้าต่ำ → ใส่ชื่อกลุ่มใน 3 วิแรก)`);
  lines.push(
    `2. <b>Free Tool / Arena Active:</b> ${
      web.activeArenas7d !== null ? `<b>${fmtNum(web.activeArenas7d)} คน/7d</b>` : "<i>รอข้อมูล</i>"
    } (/arenas &amp; Exam Lock)`
  );
  lines.push(
    `3. <b>New Owned Leads (เป้า +30–50/wk):</b> ${
      ownedLeadsDelta !== null ? `<b>${fmtDelta(ownedLeadsDelta)} คน</b> (LINE OA + Web)` : "<i>รอข้อมูล</i>"
    }`
  );
  lines.push(
    `4. <b>SlipOK Paid Orders (เป้า Q1 126,300฿):</b> ${
      sales.ok ? `<b>${fmtNum(sales.orders7d)} ออเดอร์ (${fmtBaht(sales.rev7d)})</b>` : "<i>รอข้อมูล</i>"
    }`
  );
  lines.push(`━━━━━━━━━━━━━━━━━━`);

  // Section 5: Actionable Monday Reminder + Payday Window
  for (const rLine of buildMondayReminder()) {
    lines.push(rLine);
  }

  const html = lines.join("\n");
  await sendTelegramWithRetry(html);
}

main().catch((err) => {
  console.error("❌ Fatal Error:", err);
  process.exit(1);
});
