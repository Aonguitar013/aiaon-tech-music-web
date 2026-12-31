#!/usr/bin/env node
/**
 * 📈 AiAon Tech — Multi-Platform Followers Tracker (Phase 1)
 * ----------------------------------------------------------------------------
 * Auto-fetches follower counts from 5 core platforms (0 THB/month):
 *   1. Facebook Page        (Meta Graph API v21.0)
 *   2. Instagram Business   (Meta Graph API v21.0)
 *   3. LINE OA (@deu6776s)  (LINE Messaging API Insight)
 *   4. YouTube Channel      (YouTube Data API v3)
 *   5. Web Members          (Supabase aiaon.tech 11 Exam Arenas / Auth)
 *
 * Persists daily snapshots to Supabase `social_followers_daily` (if table exists)
 * to compute day-over-day (+1d) and week-over-week (+7d) growth deltas,
 * and delivers a concise executive summary to Telegram (@AiAonhub_bot).
 */

import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

// ── Config (strictly from env — zero hardcoded secrets) ─────────────────────
const GRAPH_API_VERSION = "v21.0";

const FB_PAGE_ID = (process.env.FB_PAGE_ID || "1083641784827447").trim();
const IG_BUSINESS_ID = (process.env.IG_BUSINESS_ACCOUNT_ID || "17841425761151400").trim();
const FB_PAGE_ACCESS_TOKEN = (process.env.FB_PAGE_ACCESS_TOKEN || "").trim();
const IG_ACCESS_TOKEN = (process.env.IG_ACCESS_TOKEN || FB_PAGE_ACCESS_TOKEN).trim();

const LINE_CHANNEL_ACCESS_TOKEN = (process.env.LINE_CHANNEL_ACCESS_TOKEN || "").trim();

const YOUTUBE_CHANNEL_ID = (process.env.YOUTUBE_CHANNEL_ID || "UCGodApXmVP-_BicC4xHhc-Q").trim();
const YOUTUBE_API_KEY = (process.env.YOUTUBE_API_KEY || "").trim();

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "")
  .trim()
  .replace(/\/+$/, "");
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CEO_CHAT_ID || process.env.TELEGRAM_CHAT_ID || "").trim();
const DRY_RUN = process.env.DRY_RUN === "1" || process.env.DRY_RUN === "true";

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
  return Number(n || 0).toLocaleString("en-US");
}

function fmtDelta(delta) {
  if (delta === null || delta === undefined || Number.isNaN(delta)) return "";
  if (delta > 0) return `+${fmtNum(delta)}`;
  if (delta < 0) return `${fmtNum(delta)}`;
  return "0";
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

// ── 1. Facebook Page ────────────────────────────────────────────────────────
async function fetchFacebook() {
  if (!FB_PAGE_ACCESS_TOKEN) {
    return { platform: "facebook", icon: "📘", title: "Facebook Page", ok: false, reason: "ยังไม่ตั้ง Secret FB_PAGE_ACCESS_TOKEN" };
  }
  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${encodeURIComponent(FB_PAGE_ID)}?fields=name,followers_count,fan_count&access_token=${encodeURIComponent(FB_PAGE_ACCESS_TOKEN)}`;
  const r = await fetchJson(url);
  if (!r.ok || r.data?.error) {
    const msg = r.data?.error?.message || `HTTP ${r.status}`;
    return { platform: "facebook", icon: "📘", title: "Facebook Page", ok: false, reason: msg.slice(0, 90) };
  }
  const followers = Number(r.data?.followers_count ?? r.data?.fan_count ?? 0);
  const fanCount = Number(r.data?.fan_count ?? 0);
  const label = r.data?.name || "Facebook Page";
  return {
    platform: "facebook",
    icon: "📘",
    title: "Facebook",
    accountLabel: label,
    ok: true,
    count: followers,
    extra: { fan_count: fanCount, page_id: FB_PAGE_ID },
    subNote: fanCount && fanCount !== followers ? `ถูกใจ ${fmtNum(fanCount)}` : "",
  };
}

// ── 2. Instagram Business ───────────────────────────────────────────────────
async function fetchInstagram() {
  if (!IG_ACCESS_TOKEN) {
    return { platform: "instagram", icon: "📸", title: "Instagram", ok: false, reason: "ยังไม่ตั้ง Secret FB_PAGE_ACCESS_TOKEN / IG_ACCESS_TOKEN" };
  }
  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${encodeURIComponent(IG_BUSINESS_ID)}?fields=username,followers_count,media_count&access_token=${encodeURIComponent(IG_ACCESS_TOKEN)}`;
  const r = await fetchJson(url);
  if (!r.ok || r.data?.error) {
    const msg = r.data?.error?.message || `HTTP ${r.status}`;
    return { platform: "instagram", icon: "📸", title: "Instagram", ok: false, reason: msg.slice(0, 90) };
  }
  const followers = Number(r.data?.followers_count ?? 0);
  const mediaCount = Number(r.data?.media_count ?? 0);
  const username = r.data?.username ? `@${r.data.username}` : "Instagram";
  return {
    platform: "instagram",
    icon: "📸",
    title: "Instagram",
    accountLabel: username,
    ok: true,
    count: followers,
    extra: { media_count: mediaCount, ig_business_id: IG_BUSINESS_ID },
    subNote: mediaCount ? `${fmtNum(mediaCount)} โพสต์` : "",
  };
}

// ── 3. LINE OA (@deu6776s) ──────────────────────────────────────────────────
async function fetchLineOA() {
  if (!LINE_CHANNEL_ACCESS_TOKEN) {
    return { platform: "line_oa", icon: "💬", title: "LINE OA", ok: false, reason: "ยังไม่ตั้ง Secret LINE_CHANNEL_ACCESS_TOKEN" };
  }
  // LINE Insight API uses JST (UTC+9) and usually finalizes data for yesterday or 2 days ago
  let lastStatus = "";
  for (const offset of [-1, -2, -3]) {
    const ymd = getDateStrInTz("Asia/Tokyo", offset).replace(/-/g, "");
    const r = await fetchJson(
      `https://api.line.me/v2/bot/insight/followers?date=${ymd}`,
      { headers: { Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}` } }
    );
    if (r.ok && r.data?.status === "ready") {
      const followers = Number(r.data.followers ?? 0);
      const targeted = Number(r.data.targetedReaches ?? 0);
      const blocks = Number(r.data.blocks ?? 0);
      return {
        platform: "line_oa",
        icon: "💬",
        title: "LINE OA",
        accountLabel: "@deu6776s",
        ok: true,
        count: followers,
        extra: { targeted_reaches: targeted, blocks, insight_date: ymd },
        subNote: `ส่งถึง ${fmtNum(targeted)} | บล็อก ${fmtNum(blocks)}`,
      };
    }
    lastStatus = r.data?.status || r.data?.message || `HTTP ${r.status}`;
  }
  return {
    platform: "line_oa",
    icon: "💬",
    title: "LINE OA",
    ok: false,
    reason: `Insight ยังไม่พร้อม (${String(lastStatus).slice(0, 60)})`,
  };
}

// ── 4. YouTube Channel ──────────────────────────────────────────────────────
async function fetchYouTube() {
  if (!YOUTUBE_API_KEY) {
    return { platform: "youtube", icon: "📺", title: "YouTube", ok: false, reason: "ยังไม่ตั้ง Secret YOUTUBE_API_KEY" };
  }
  const url = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${encodeURIComponent(YOUTUBE_CHANNEL_ID)}&key=${encodeURIComponent(YOUTUBE_API_KEY)}`;
  const r = await fetchJson(url);
  if (!r.ok || r.data?.error) {
    const msg = r.data?.error?.message || `HTTP ${r.status}`;
    return { platform: "youtube", icon: "📺", title: "YouTube", ok: false, reason: msg.slice(0, 90) };
  }
  const item = Array.isArray(r.data?.items) ? r.data.items[0] : null;
  if (!item) {
    return { platform: "youtube", icon: "📺", title: "YouTube", ok: false, reason: `ไม่พบช่อง ${YOUTUBE_CHANNEL_ID}` };
  }
  const stats = item.statistics || {};
  const subs = Number(stats.subscriberCount ?? 0);
  const views = Number(stats.viewCount ?? 0);
  const videos = Number(stats.videoCount ?? 0);
  const title = item.snippet?.title || "YouTube";
  return {
    platform: "youtube",
    icon: "📺",
    title: "YouTube",
    accountLabel: title,
    ok: true,
    count: subs,
    extra: { view_count: views, video_count: videos, channel_id: YOUTUBE_CHANNEL_ID },
    subNote: `${fmtNum(videos)} คลิป | ${fmtNum(views)} วิว`,
  };
}

// ── 5. Web Members (aiaon.tech Supabase) ────────────────────────────────────
async function fetchWebMembers() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return { platform: "web_members", icon: "🌐", title: "สมาชิกเว็บ aiaon.tech", ok: false, reason: "ยังไม่ตั้ง Secret SUPABASE_URL / SERVICE_ROLE_KEY" };
  }
  const sbHeaders = {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
  };

  // Count profiles across all 11 exam arenas + unique auth users
  const [arenaCounts, authRes] = await Promise.all([
    Promise.all(
      EXAM_ARENAS.map(async (arena) => {
        const r = await fetchJson(
          `${SUPABASE_URL}/rest/v1/${arena.table}?select=user_id`,
          { headers: { ...sbHeaders, Prefer: "count=exact", Range: "0-0" } }
        );
        if (!r.ok) return { label: arena.label, count: 0 };
        const cr = r.headers.get("content-range") || "";
        const m = cr.match(/\/(\d+)$/);
        return { label: arena.label, count: m ? Number(m[1]) : 0 };
      })
    ),
    fetchJson(`${SUPABASE_URL}/auth/v1/admin/users?page=1&per_page=1`, { headers: sbHeaders }),
  ]);

  const totalArenaProfiles = arenaCounts.reduce((sum, a) => sum + a.count, 0);
  const authTotalHeader = Number(authRes.headers.get("x-total-count") || 0);
  const authTotalBody = Number(authRes.data?.total || 0);
  const uniqueAuthUsers = authTotalHeader || authTotalBody || 0;

  // Prefer unique auth users as primary member count; fall back to total arena profiles
  const primaryCount = uniqueAuthUsers > 0 ? uniqueAuthUsers : totalArenaProfiles;
  const subNote =
    uniqueAuthUsers > 0
      ? `โปรไฟล์รวม 11 สนาม ${fmtNum(totalArenaProfiles)}`
      : `รวมจาก 11 สนามสอบ`;

  return {
    platform: "web_members",
    icon: "🌐",
    title: "สมาชิกเว็บ",
    accountLabel: "aiaon.tech",
    ok: true,
    count: primaryCount,
    extra: {
      unique_auth_users: uniqueAuthUsers,
      total_arena_profiles: totalArenaProfiles,
      arenas: Object.fromEntries(arenaCounts.filter((a) => a.count > 0).map((a) => [a.label, a.count])),
    },
    subNote,
  };
}

// ── Supabase Snapshot Persistence & Delta Lookup ────────────────────────────
async function syncSupabaseSnapshots(todayDate, results) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return { saved: false, tableMissing: false, deltas: {} };
  }
  const sbHeaders = {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
  };

  // Fetch recent 14 days of history to compute +1d and +7d deltas
  const date14dAgo = getDateStrInTz("Asia/Bangkok", -14);
  const histRes = await fetchJson(
    `${SUPABASE_URL}/rest/v1/social_followers_daily?select=snapshot_date,platform,followers_count&snapshot_date=gte.${date14dAgo}&order=snapshot_date.desc`,
    { headers: sbHeaders }
  );

  if (!histRes.ok) {
    const isMissing = histRes.status === 404 || histRes.data?.code === "42P01" || histRes.data?.code === "PGRST205";
    return { saved: false, tableMissing: isMissing, deltas: {} };
  }

  const rows = Array.isArray(histRes.data) ? histRes.data : [];
  const date7dAgo = getDateStrInTz("Asia/Bangkok", -7);
  const deltas = {};

  for (const r of results) {
    if (!r.ok) continue;
    const platRows = rows.filter((x) => x.platform === r.platform && x.snapshot_date < todayDate);
    const prevRow = platRows[0] || null; // most recent prior snapshot
    const weekRow = platRows.find((x) => x.snapshot_date <= date7dAgo) || platRows[platRows.length - 1] || null;
    deltas[r.platform] = {
      d1: prevRow ? r.count - Number(prevRow.followers_count) : null,
      d7: weekRow && weekRow !== prevRow ? r.count - Number(weekRow.followers_count) : null,
    };
  }

  // Upsert today's snapshots (idempotent on snapshot_date + platform)
  const payload = results
    .filter((r) => r.ok)
    .map((r) => ({
      snapshot_date: todayDate,
      platform: r.platform,
      account_label: r.accountLabel || r.title,
      followers_count: r.count,
      extra_metrics: r.extra || {},
      updated_at: new Date().toISOString(),
    }));

  if (payload.length === 0) {
    return { saved: false, tableMissing: false, deltas };
  }

  const upsertRes = await fetchJson(
    `${SUPABASE_URL}/rest/v1/social_followers_daily?on_conflict=snapshot_date,platform`,
    {
      method: "POST",
      headers: { ...sbHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(payload),
    }
  );

  return { saved: upsertRes.ok, tableMissing: false, deltas };
}

// ── Telegram Delivery with 3x Retry ─────────────────────────────────────────
async function sendTelegramWithRetry(html) {
  if (DRY_RUN || !TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log(DRY_RUN ? "🧪 [DRY_RUN=1] Preview Telegram message:\n" : "ℹ️ ไม่พบ TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID — แสดงข้อความบน Console:\n");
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
        console.log(`✅ ส่งรายงาน AiAon Follower Radar เข้า Telegram สำเร็จ (รอบที่ ${attempt})`);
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
  const todayDate = getDateStrInTz("Asia/Bangkok", 0);
  const nowStr = new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());

  const results = await Promise.all([
    fetchFacebook(),
    fetchInstagram(),
    fetchLineOA(),
    fetchYouTube(),
    fetchWebMembers(),
  ]);

  const dbSync = await syncSupabaseSnapshots(todayDate, results);

  const okList = results.filter((r) => r.ok);
  const failList = results.filter((r) => !r.ok);
  const grandTotal = okList.reduce((sum, r) => sum + r.count, 0);

  let totalD1 = 0;
  let hasAnyD1 = false;
  for (const r of okList) {
    const d1 = dbSync.deltas[r.platform]?.d1;
    if (d1 !== null && d1 !== undefined) {
      totalD1 += d1;
      hasAnyD1 = true;
    }
  }

  const lines = [];
  lines.push(`📈 <b>AiAon Follower Radar — เฟส 1</b>`);
  lines.push(`🕒 ${escapeHtml(nowStr)} (ICT)`);
  lines.push(`━━━━━━━━━━━━━━━━━━`);

  for (const r of results) {
    if (r.ok) {
      const d = dbSync.deltas[r.platform] || {};
      const deltaTags = [];
      if (d.d1 !== null && d.d1 !== undefined) deltaTags.push(`1d: ${fmtDelta(d.d1)}`);
      if (d.d7 !== null && d.d7 !== undefined) deltaTags.push(`7d: ${fmtDelta(d.d7)}`);
      const deltaStr = deltaTags.length > 0 ? ` <i>(${deltaTags.join(" | ")})</i>` : "";
      const labelStr = r.accountLabel ? ` [${escapeHtml(r.accountLabel)}]` : "";
      lines.push(`${r.icon} <b>${escapeHtml(r.title)}</b>${labelStr}: <b>${fmtNum(r.count)}</b>${deltaStr}`);
      if (r.subNote) {
        lines.push(`    └ ${escapeHtml(r.subNote)}`);
      }
    } else {
      lines.push(`${r.icon} <b>${escapeHtml(r.title)}</b>: ⚠️ ${escapeHtml(r.reason)}`);
    }
  }

  lines.push(`━━━━━━━━━━━━━━━━━━`);
  const totalDeltaStr = hasAnyD1 ? ` (${fmtDelta(totalD1)} จากรอบก่อน)` : "";
  lines.push(`🏆 <b>รวมทั้งหมด (${okList.length}/5 ช่อง): ${fmtNum(grandTotal)}</b>${escapeHtml(totalDeltaStr)}`);

  if (dbSync.saved) {
    lines.push(`💾 บันทึกสถิติลง Supabase (<code>social_followers_daily</code>) แล้ว`);
  } else if (dbSync.tableMissing) {
    lines.push(`ℹ️ <i>ยังไม่ได้สร้างตาราง social_followers_daily ใน Supabase (รันไฟล์ SQL migration 1 ครั้งเพื่อเริ่มเก็บกราฟย้อนหลัง)</i>`);
  }

  if (failList.length > 0) {
    lines.push(`🔧 <i>ช่องที่ขึ้น ⚠️ ให้ตรวจสอบ Secret / API Key บน GitHub Actions</i>`);
  }

  const html = lines.join("\n");
  await sendTelegramWithRetry(html);
}

main().catch((err) => {
  console.error("❌ Fatal Error:", err);
  process.exit(1);
});
