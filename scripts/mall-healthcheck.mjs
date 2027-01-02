#!/usr/bin/env node
/**
 * 🏬 AiAon Tech — 05:00 AM Mall Opening Healthcheck V2.0 (4-Layer Inspector + CEO Digest)
 * --------------------------------------------------------------------------------------
 * Layer 1: Uptime, Latency & SSL (32 Storefront Pages + 11 Exam Arenas + SongCraft + Brand Kit)
 * Layer 2: Revenue & Integrations
 *          - LINE OA Webhook & Bot API (/v2/bot/info) + LINE Login OAuth (/api/auth/line/start)
 *          - SlipOK Quota API (0-credit free check + low-quota alert < 20)
 *          - Gemini AI Key Check (0-token free models check)
 *          - 11 Exam Arenas Questions APIs + Shortnote Delivery Status API
 *          - Supabase DB Health + 24h CEO Digest (Paid Slips + New Users per Arena)
 *          - 4 Social Webhooks (YT/TT/FB/IG) + Render 24/7 Poller + Y.W. Exam GAS Webhook
 * Layer 3: Real Browser Menu, Storefront Shelf & LINE Modal Audit (Playwright Desktop + Mobile)
 * Layer 4: Single Executive Morning Report -> Telegram (@AiAonhub_bot) + Failure Screenshots
 *
 * Environment Variables (Zero Hardcoded Secrets — injected via GitHub Repository Secrets):
 *   SITE_URL                   (default: https://www.aiaon.tech)
 *   TELEGRAM_BOT_TOKEN         (Telegram @AiAonhub_bot token)
 *   TELEGRAM_CHAT_ID           (Kru Aon Telegram chat ID)
 *   LINE_CHANNEL_ACCESS_TOKEN  (LINE OA @deu6776s channel access token)
 *   SLIPOK_BRANCH_ID           (SlipOK branch ID for free quota check)
 *   SLIPOK_API_KEY             (SlipOK API key for free quota check)
 *   GEMINI_API_KEY             (Gemini API key for 0-token models check)
 *   SUPABASE_URL               (Supabase project URL for 24h CEO Digest)
 *   SUPABASE_SERVICE_ROLE_KEY  (Supabase service role key for read-only 24h CEO Digest)
 *   EXAM_GAS_WEBHOOK_URL       (Optional: Y.W. Classroom Google Apps Script webhook URL)
 *   SKIP_BROWSER               (set "1" to skip Layer 3 Playwright)
 */

import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import tls from "node:tls";
import { performance } from "node:perf_hooks";

// Prefer IPv4 first on GitHub Actions / Node 22 runners to avoid IPv6 ETIMEDOUT to api.telegram.org
dns.setDefaultResultOrder("ipv4first");

const SITE_URL = (process.env.SITE_URL || "https://www.aiaon.tech").replace(/\/+$/, "");
const SONGCRAFT_URL = "https://songcraft.aiaon.tech";
const RENDER_POLLER_URL = "https://aiaon-tech-music-web.onrender.com";

const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || "").trim();
const LINE_CHANNEL_ACCESS_TOKEN = (process.env.LINE_CHANNEL_ACCESS_TOKEN || "").trim();
const SLIPOK_BRANCH_ID = (process.env.SLIPOK_BRANCH_ID || "").trim();
const SLIPOK_API_KEY = (process.env.SLIPOK_API_KEY || "").trim();
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || "").trim();
const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const EXAM_GAS_WEBHOOK_URL = (process.env.EXAM_GAS_WEBHOOK_URL || "").trim();
const GOOGLE_SHEET_CHAT_WEBHOOK_URL = (
  process.env.GOOGLE_SHEET_CHAT_WEBHOOK_URL ||
  "https://script.google.com/macros/s/AKfycbyPRw7GjvTv24XFfCsX73QMvPh4e9AFxxc6bfZZubdck7d1MIILECDHMudDAkhE7bj4TQ/exec"
).trim();
const SKIP_BROWSER = process.env.SKIP_BROWSER === "1";

const ARTIFACT_DIR = path.resolve(process.cwd(), "healthcheck-artifacts");
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

const REQUEST_TIMEOUT_MS = 15000;
const SLOW_THRESHOLD_MS = 4000;
const SLIPOK_LOW_QUOTA_THRESHOLD = 20;

const EXAM_ARENAS = [
  { slug: "krurank", label: "KruRank", path: "/KruRank", table: "krurank_profiles" },
  { slug: "tgatpro", label: "TGATPro", path: "/TGATPro", table: "tgatpro_profiles" },
  { slug: "kurupro", label: "KuruPro", path: "/KuruPro", table: "kurupro_profiles" },
  { slug: "directorpro", label: "DirectorPro", path: "/DirectorPro", table: "directorpro_profiles" },
  { slug: "icpro", label: "ICPro", path: "/ICPro", table: "icpro_profiles" },
  { slug: "omsinpro", label: "OmsinPro", path: "/OmsinPro", table: "omsinpro_profiles" },
  { slug: "gorporpro", label: "GorPorPro", path: "/GorPorPro", table: "gorporpro_profiles" },
  { slug: "sobtongtin", label: "SobTongtin", path: "/SobTongtin", table: "sobtongtin_profiles" },
  { slug: "policepro", label: "PolicePro", path: "/PolicePro", table: "policepro_profiles" },
  { slug: "m1pro", label: "M1Pro", path: "/M1Pro", table: "m1pro_profiles" },
  { slug: "m4pro", label: "M4Pro", path: "/M4Pro", table: "m4pro_profiles" },
];

/** Layer 1: Storefront & 11 Exam Arenas */
const LAYER1_PAGES = [
  { name: "หน้าแรก (Home)", url: `${SITE_URL}/` },
  { name: "Digital Vault (20 ระบบ)", url: `${SITE_URL}/digital-vault` },
  { name: "Bundles (แพ็กเกจเหมา)", url: `${SITE_URL}/bundles` },
  { name: "E-Books ครู AI", url: `${SITE_URL}/ebooks` },
  { name: "AI Teacher Playbook", url: `${SITE_URL}/playbook` },
  { name: "ศูนย์รวม 11 สนามสอบ", url: `${SITE_URL}/arenas` },
  { name: "Teacher Prep", url: `${SITE_URL}/teacher-prep` },
  { name: "Edu-Verse สื่อเด็กเล็ก", url: `${SITE_URL}/edu` },
  { name: "สมุดคัดลายมือ TR01", url: `${SITE_URL}/edu/tr01` },
  { name: "สมุดระบายสี CB01", url: `${SITE_URL}/edu/cb01` },
  { name: "สติกเกอร์ 3D", url: `${SITE_URL}/line-stickers` },
  { name: "ห้องเรียนดนตรี ญ.ว.", url: `${SITE_URL}/class` },
  { name: "ร้านเพลง & BGM", url: `${SITE_URL}/music-store` },
  { name: "Student Vault", url: `${SITE_URL}/student-vault` },
  { name: "AI Caretaker 24 ชม.", url: `${SITE_URL}/ai-caretaker` },
  { name: "รับทำระบบ (Services)", url: `${SITE_URL}/services` },
  { name: "เกี่ยวกับครูอ้น", url: `${SITE_URL}/about` },
  { name: "นโยบาย & เงื่อนไข", url: `${SITE_URL}/terms` },
  { name: "หน้าเข้าสู่ระบบ", url: `${SITE_URL}/login` },
  ...EXAM_ARENAS.map((a) => ({ name: `สนาม ${a.label}`, url: `${SITE_URL}${a.path}` })),
  { name: "SongCraft Studio", url: SONGCRAFT_URL },
  { name: "Brand Kit V2.0 (.zip)", url: `${SITE_URL}/brand/AiAon_Brand_Kit_v2.0.zip`, method: "HEAD" },
];

const results = {
  startedAt: new Date().toISOString(),
  siteUrl: SITE_URL,
  layers: {
    layer1_uptime: [],
    layer1_ssl: [],
    layer2_integrations: [],
    layer3_browser: [],
  },
  highlights: {
    slipOkText: null,
    lineText: null,
    geminiText: null,
    arenasApiSummary: null,
    ceoDigest: null,
  },
  screenshots: [],
};

function record(layerKey, item) {
  results.layers[layerKey].push(item);
  const icon = item.status === "pass" ? "✅" : item.status === "warn" ? "⚠️" : "❌";
  const msText = typeof item.ms === "number" ? ` (${item.ms}ms)` : "";
  console.log(`${icon} [${layerKey}] ${item.name}: ${item.detail}${msText}`);
}

async function fetchWithTimeout(url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const t0 = performance.now();
  try {
    const res = await fetch(url, {
      redirect: "follow",
      ...options,
      headers: {
        "User-Agent": "AiAon-Mall-Inspector/2.0 (+https://www.aiaon.tech)",
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    const ms = Math.round(performance.now() - t0);
    return { res, ms, error: null };
  } catch (err) {
    const ms = Math.round(performance.now() - t0);
    return { res: null, ms, error: err?.name === "AbortError" ? `Timeout > ${timeoutMs}ms` : String(err?.message || err) };
  } finally {
    clearTimeout(timer);
  }
}

function checkSslExpiry(hostname) {
  return new Promise((resolve) => {
    const socket = tls.connect(
      { host: hostname, port: 443, servername: hostname, timeout: 8000 },
      () => {
        try {
          const cert = socket.getPeerCertificate();
          socket.end();
          if (!cert || !cert.valid_to) {
            resolve({ status: "fail", detail: "ไม่สามารถอ่านใบรับรอง SSL ได้" });
            return;
          }
          const expiresAt = new Date(cert.valid_to);
          const daysLeft = Math.floor((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          if (daysLeft <= 0) {
            resolve({ status: "fail", detail: `SSL หมดอายุแล้ว (${cert.valid_to})`, daysLeft });
          } else if (daysLeft < 14) {
            resolve({ status: "warn", detail: `SSL เหลือ ${daysLeft} วัน (หมดอายุ ${cert.valid_to})`, daysLeft });
          } else {
            resolve({ status: "pass", detail: `SSL ปกติ เหลือ ${daysLeft} วัน`, daysLeft });
          }
        } catch (err) {
          resolve({ status: "fail", detail: `SSL parse error: ${String(err)}` });
        }
      }
    );
    socket.on("error", (err) => resolve({ status: "fail", detail: `SSL error: ${err.message}` }));
    socket.on("timeout", () => {
      socket.destroy();
      resolve({ status: "fail", detail: "SSL connection timeout" });
    });
  });
}

async function runLayer1() {
  console.log("\n=== ชั้นที่ 1: ไฟติดทุกโซน (Uptime, Latency & SSL) ===");
  const batchSize = 6;
  for (let i = 0; i < LAYER1_PAGES.length; i += batchSize) {
    const batch = LAYER1_PAGES.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (target) => {
        const { res, ms, error } = await fetchWithTimeout(target.url, {
          method: target.method || "GET",
        });
        if (error || !res) {
          record("layer1_uptime", { name: target.name, url: target.url, status: "fail", ms, detail: error || "No response" });
          return;
        }
        if (res.status >= 200 && res.status < 300) {
          const isSlow = ms > SLOW_THRESHOLD_MS;
          record("layer1_uptime", {
            name: target.name,
            url: target.url,
            status: isSlow ? "warn" : "pass",
            httpStatus: res.status,
            ms,
            detail: isSlow ? `HTTP ${res.status} (โหลดช้า > ${SLOW_THRESHOLD_MS}ms)` : `HTTP ${res.status}`,
          });
        } else {
          record("layer1_uptime", { name: target.name, url: target.url, status: "fail", httpStatus: res.status, ms, detail: `HTTP ${res.status}` });
        }
      })
    );
  }

  const sslHosts = [new URL(SITE_URL).hostname, new URL(SONGCRAFT_URL).hostname];
  for (const host of sslHosts) {
    const sslRes = await checkSslExpiry(host);
    record("layer1_ssl", { name: `SSL ${host}`, ...sslRes });
  }
}

async function runLayer2() {
  console.log("\n=== ชั้นที่ 2: เครื่องจักรทำเงิน & การเชื่อมต่อทั้งระบบ ===");

  // 2.1 SlipOK Quota Check (FREE — 0 credits used)
  if (SLIPOK_BRANCH_ID && SLIPOK_API_KEY) {
    const { res, ms, error } = await fetchWithTimeout(
      `https://api.slipok.com/api/line/apikey/${encodeURIComponent(SLIPOK_BRANCH_ID)}/quota`,
      { headers: { "x-authorization": SLIPOK_API_KEY } }
    );
    if (error || !res) {
      results.highlights.slipOkText = "ติดต่อไม่ได้";
      record("layer2_integrations", { name: "SlipOK ตรวจสลิป & โควต้า", status: "fail", ms, detail: error || "No response" });
    } else {
      const json = await res.json().catch(() => null);
      const q = Number(json?.data?.quota ?? 0);
      const sq = Number(json?.data?.specialQuota ?? 0);
      const totalQuota = q + sq;
      if (res.status === 200 && json?.success) {
        if (totalQuota <= 0) {
          results.highlights.slipOkText = "โควต้าหมด (0 ครั้ง!)";
          record("layer2_integrations", { name: "SlipOK ตรวจสลิป & โควต้า", status: "fail", ms, detail: "โควต้า SlipOK หมดแล้ว (0 ครั้ง) — รีบเติมด่วน!" });
        } else if (totalQuota < SLIPOK_LOW_QUOTA_THRESHOLD) {
          results.highlights.slipOkText = `เหลือน้อย (${totalQuota} ครั้ง)`;
          record("layer2_integrations", { name: "SlipOK ตรวจสลิป & โควต้า", status: "warn", ms, detail: `โควต้าเหลือน้อย ${totalQuota} ครั้ง (ปกติ ${q} + พิเศษ ${sq}) — ควรเติมเพิ่ม` });
        } else {
          results.highlights.slipOkText = `ปกติ (เหลือ ${totalQuota} ครั้ง)`;
          record("layer2_integrations", { name: "SlipOK ตรวจสลิป & โควต้า", status: "pass", ms, detail: `ออนไลน์ปกติ • โควต้าเหลือ ${totalQuota} ครั้ง (ปกติ ${q} + พิเศษ ${sq})` });
        }
      } else {
        results.highlights.slipOkText = `ผิดปกติ (HTTP ${res.status})`;
        record("layer2_integrations", { name: "SlipOK ตรวจสลิป & โควต้า", status: "fail", ms, detail: `HTTP ${res.status} • ${json?.message || "Invalid key/branch"}` });
      }
    }
  } else {
    results.highlights.slipOkText = "รอตั้ง Secret SLIPOK";
    record("layer2_integrations", { name: "SlipOK ตรวจสลิป & โควต้า", status: "warn", detail: "ข้ามการตรวจโควต้า (ยังไม่ได้ตั้ง Secret SLIPOK_BRANCH_ID / SLIPOK_API_KEY)" });
  }

  // 2.2 Gemini AI Key Check (FREE — 0 tokens)
  if (GEMINI_API_KEY) {
    const { res, ms, error } = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key=${encodeURIComponent(GEMINI_API_KEY)}`
    );
    if (error || !res) {
      results.highlights.geminiText = "ติดต่อไม่ได้";
      record("layer2_integrations", { name: "Gemini AI Key (Sales Brain & ติวเตอร์)", status: "fail", ms, detail: error || "No response" });
    } else if (res.status === 200) {
      results.highlights.geminiText = "ปกติพร้อมตอบแชท & ติว";
      record("layer2_integrations", { name: "Gemini AI Key (Sales Brain & ติวเตอร์)", status: "pass", ms, detail: "HTTP 200 • API Key ใช้งานได้ปกติ" });
    } else {
      const json = await res.json().catch(() => null);
      results.highlights.geminiText = `คีย์มีปัญหา (HTTP ${res.status})`;
      record("layer2_integrations", { name: "Gemini AI Key (Sales Brain & ติวเตอร์)", status: "fail", ms, detail: `HTTP ${res.status} • ${json?.error?.message || "Key invalid/quota"}` });
    }
  } else {
    results.highlights.geminiText = "รอตั้ง Secret GEMINI_API_KEY";
    record("layer2_integrations", { name: "Gemini AI Key (Sales Brain & ติวเตอร์)", status: "warn", detail: "ข้ามการตรวจคีย์สด (ยังไม่ได้ตั้ง Secret GEMINI_API_KEY)" });
  }

  // 2.3 LINE OA Webhook + LINE Messaging API + LINE Login OAuth
  let lineWebhookOk = false;
  {
    const { res, ms, error } = await fetchWithTimeout(`${SITE_URL}/api/line-webhook`);
    if (error || !res) {
      record("layer2_integrations", { name: "LINE OA Webhook (เว็บ)", status: "fail", ms, detail: error || "No response" });
    } else {
      const json = await res.json().catch(() => null);
      lineWebhookOk = res.status === 200 && json?.status === "ok";
      record("layer2_integrations", {
        name: "LINE OA Webhook (เว็บ)",
        status: lineWebhookOk ? "pass" : "fail",
        ms,
        detail: lineWebhookOk ? `HTTP 200 • ${json.service || "ok"}` : `HTTP ${res.status} • response ไม่ถูกต้อง`,
      });
    }
  }

  let lineBotApiOk = null;
  if (LINE_CHANNEL_ACCESS_TOKEN) {
    const { res, ms, error } = await fetchWithTimeout("https://api.line.me/v2/bot/info", {
      headers: { Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}` },
    });
    if (error || !res) {
      lineBotApiOk = false;
      record("layer2_integrations", { name: "LINE OA Bot API (@deu6776s)", status: "fail", ms, detail: error || "No response" });
    } else {
      const json = await res.json().catch(() => null);
      lineBotApiOk = res.status === 200 && Boolean(json?.userId);
      record("layer2_integrations", {
        name: "LINE OA Bot API (@deu6776s)",
        status: lineBotApiOk ? "pass" : "fail",
        ms,
        detail: lineBotApiOk
          ? `ออนไลน์ • ${json.displayName || "Bot"} (${json.basicId || "@deu6776s"})`
          : `HTTP ${res.status} • Token อาจหมดอายุ (${json?.message || "unknown"})`,
      });
    }
  } else {
    record("layer2_integrations", {
      name: "LINE OA Bot API (@deu6776s)",
      status: "warn",
      detail: "ข้ามการตรวจ Token สด (ยังไม่ได้ตั้ง Secret LINE_CHANNEL_ACCESS_TOKEN)",
    });
  }

  // LINE Login OAuth (/api/auth/line/start -> 302 to access.line.me)
  let lineLoginOk = false;
  {
    const { res, ms, error } = await fetchWithTimeout(`${SITE_URL}/api/auth/line/start?next=/KruRank`, {
      redirect: "manual",
    });
    if (error || !res) {
      record("layer2_integrations", { name: "LINE Login OAuth", status: "fail", ms, detail: error || "No response" });
    } else {
      const loc = res.headers.get("location") || "";
      lineLoginOk = (res.status === 302 || res.status === 307) && loc.startsWith("https://access.line.me/oauth2/");
      record("layer2_integrations", {
        name: "LINE Login OAuth",
        status: lineLoginOk ? "pass" : "fail",
        ms,
        detail: lineLoginOk
          ? `HTTP ${res.status} • เด้งไป access.line.me ปกติ`
          : `HTTP ${res.status} • Redirect ผิดปกติ (${loc.slice(0, 80) || "ไม่มี Location"})`,
      });
    }
  }
  results.highlights.lineText =
    lineWebhookOk && lineLoginOk && lineBotApiOk !== false
      ? "Webhook + Login ปกติ" + (lineBotApiOk === true ? " + Bot ออนไลน์" : "")
      : "พบจุดผิดปกติ — ดูรายละเอียดด้านล่าง";

  // 2.4 All 11 Exam Arenas Questions APIs + Shortnote Delivery Status API
  {
    const arenaFailures = [];
    const batchSize = 6;
    for (let i = 0; i < EXAM_ARENAS.length; i += batchSize) {
      const batch = EXAM_ARENAS.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (arena) => {
          const { res, error } = await fetchWithTimeout(`${SITE_URL}/api/${arena.slug}/questions?countsOnly=1`);
          if (error || !res || res.status !== 200) {
            arenaFailures.push(`${arena.label} (${error || `HTTP ${res?.status}`})`);
            return;
          }
          const json = await res.json().catch(() => null);
          if (!json || json.ok === false) {
            arenaFailures.push(`${arena.label} (invalid JSON)`);
          }
        })
      );
    }
    const okCount = EXAM_ARENAS.length - arenaFailures.length;
    results.highlights.arenasApiSummary = `${okCount}/${EXAM_ARENAS.length} สนามโหลดข้อสอบปกติ`;
    record("layer2_integrations", {
      name: "คลังข้อสอบ API ครบ 11 สนาม",
      status: arenaFailures.length === 0 ? "pass" : "fail",
      detail: arenaFailures.length === 0 ? `ผ่านครบทั้ง ${EXAM_ARENAS.length}/${EXAM_ARENAS.length} สนาม` : `ติดปัญหา: ${arenaFailures.join(", ")}`,
    });
  }

  // Shortnote Delivery Status API
  {
    const shortnoteChecks = ["krurank", "gorporpro"];
    const snFails = [];
    for (const slug of shortnoteChecks) {
      const { res, error } = await fetchWithTimeout(`${SITE_URL}/api/arenas/shortnote/status?slug=${slug}`);
      if (error || !res || res.status !== 200) {
        snFails.push(`${slug} (${error || `HTTP ${res?.status}`})`);
      }
    }
    record("layer2_integrations", {
      name: "ระบบส่งมอบชีตสรุปลายมือ (Shortnote API)",
      status: snFails.length === 0 ? "pass" : "fail",
      detail: snFails.length === 0 ? "HTTP 200 • พร้อมตรวจสอบสิทธิ์ & ส่งมอบ PDF" : `ติดปัญหา: ${snFails.join(", ")}`,
    });
  }

  // 2.5 Supabase DB Connectivity via Live Read-Only Leaderboard APIs
  for (const dbCheck of [
    { name: "Supabase DB (KruRank API)", url: `${SITE_URL}/api/krurank/leaderboard` },
    { name: "Supabase DB (GorPorPro API)", url: `${SITE_URL}/api/gorporpro/leaderboard` },
  ]) {
    const { res, ms, error } = await fetchWithTimeout(dbCheck.url);
    if (error || !res) {
      record("layer2_integrations", { name: dbCheck.name, status: "fail", ms, detail: error || "No response" });
    } else {
      const json = await res.json().catch(() => null);
      const ok = res.status === 200 && json !== null && !json.error;
      record("layer2_integrations", {
        name: dbCheck.name,
        status: ok ? "pass" : "fail",
        ms,
        detail: ok ? "HTTP 200 • เชื่อมต่อ Supabase ปกติ" : `HTTP ${res.status} • ${json?.error || "Invalid JSON"}`,
      });
    }
  }

  // 2.6 Morning CEO Digest (24h Paid Slips + New Exam Users from Supabase)
  if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const sinceIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const sbHeaders = {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      };

      // Paid slips in last 24h + Month-to-Date (Bangkok timezone)
      let paidOrders = 0;
      let paidRevenue = 0;
      let mtdOrders = 0;
      let mtdRevenue = 0;
      const bkkParts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Bangkok",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(new Date());
      const bkkMap = Object.fromEntries(bkkParts.map((p) => [p.type, p.value]));
      const monthStartIso = `${bkkMap.year}-${bkkMap.month}-01T00:00:00+07:00`;
      const earliestSlipIso = new Date(sinceIso).getTime() < new Date(monthStartIso).getTime() ? sinceIso : monthStartIso;
      const sinceMs = new Date(sinceIso).getTime();
      const monthStartMs = new Date(monthStartIso).getTime();

      const slipRes = await fetchWithTimeout(
        `${SUPABASE_URL}/rest/v1/used_slip_refs?select=amount,created_at&created_at=gte.${encodeURIComponent(earliestSlipIso)}&limit=5000`,
        { headers: sbHeaders }
      );
      if (slipRes.res?.ok) {
        const rows = await slipRes.res.json().catch(() => []);
        if (Array.isArray(rows)) {
          for (const r of rows) {
            const amt = Number(r?.amount) || 0;
            const ts = new Date(r?.created_at || 0).getTime();
            if (!Number.isFinite(ts)) continue;
            if (ts >= sinceMs) {
              paidOrders++;
              paidRevenue += amt;
            }
            if (ts >= monthStartMs) {
              mtdOrders++;
              mtdRevenue += amt;
            }
          }
        }
      }

      // 24h Site Traffic & Funnel (`public.site_funnel_events` — graceful fallback if table not yet created)
      let pageViews24h = null;
      let ctaClicks24h = null;
      let topPage24h = null;
      const evRes = await fetchWithTimeout(
        `${SUPABASE_URL}/rest/v1/site_funnel_events?select=event_type,path&created_at=gte.${encodeURIComponent(sinceIso)}&limit=5000`,
        { headers: sbHeaders }
      );
      if (evRes.res?.ok) {
        const evRows = await evRes.res.json().catch(() => []);
        if (Array.isArray(evRows)) {
          pageViews24h = 0;
          ctaClicks24h = 0;
          const pathCounts = new Map();
          for (const ev of evRows) {
            if (ev?.event_type === "page_view") {
              pageViews24h++;
              const p = String(ev?.path || "/");
              pathCounts.set(p, (pathCounts.get(p) || 0) + 1);
            } else if (ev?.event_type === "line_cta" || ev?.event_type === "checkout_click") {
              ctaClicks24h++;
            }
          }
          let bestPath = null;
          let bestCount = 0;
          for (const [p, c] of pathCounts.entries()) {
            if (c > bestCount) {
              bestPath = p;
              bestCount = c;
            }
          }
          if (bestPath) topPage24h = `${bestPath} (${bestCount})`;
        }
      }

      // 24h LINE OA Leads & Escalated Chats (from GAS Cloud Lead Tracker — graceful fallback)
      let lineChats24h = null;
      let escalatedChats = 0;
      if (GOOGLE_SHEET_CHAT_WEBHOOK_URL) {
        const sep = GOOGLE_SHEET_CHAT_WEBHOOK_URL.includes("?") ? "&" : "?";
        const leadRes = await fetchWithTimeout(
          `${GOOGLE_SHEET_CHAT_WEBHOOK_URL}${sep}action=export_leads`,
          {},
          8000
        );
        if (leadRes.res?.ok) {
          const leadJson = await leadRes.res.json().catch(() => null);
          if (Array.isArray(leadJson?.leads)) {
            lineChats24h = 0;
            for (const lead of leadJson.leads) {
              const lastTs = new Date(lead?.lastSeenAt || 0).getTime();
              if (Number.isFinite(lastTs) && lastTs >= sinceMs) {
                lineChats24h++;
              }
              if (lead?.isEscalated === true && lead?.status !== "paid") {
                escalatedChats++;
              }
            }
          }
        }
      }

      // New users per arena in last 24h (using Content-Range exact count)
      const arenaCounts = await Promise.all(
        EXAM_ARENAS.map(async (arena) => {
          const r = await fetchWithTimeout(
            `${SUPABASE_URL}/rest/v1/${arena.table}?select=user_id&created_at=gte.${encodeURIComponent(sinceIso)}`,
            { headers: { ...sbHeaders, Prefer: "count=exact", Range: "0-0" } }
          );
          if (!r.res || !r.res.ok) return { label: arena.label, count: 0 };
          const cr = r.res.headers.get("content-range") || "";
          const totalMatch = cr.match(/\/(\d+)$/);
          return { label: arena.label, count: totalMatch ? Number(totalMatch[1]) : 0 };
        })
      );

      const totalNewUsers = arenaCounts.reduce((s, a) => s + a.count, 0);
      const topArena = [...arenaCounts].sort((a, b) => b.count - a.count)[0];
      results.highlights.ceoDigest = {
        paidOrders,
        paidRevenue,
        mtdOrders,
        mtdRevenue,
        pageViews24h,
        ctaClicks24h,
        topPage24h,
        lineChats24h,
        escalatedChats,
        totalNewUsers,
        topArena: topArena && topArena.count > 0 ? `${topArena.label} (+${topArena.count})` : null,
      };
      record("layer2_integrations", {
        name: "สรุปยอด CEO 24 ชม. (Supabase)",
        status: "pass",
        detail: `สลิปผ่าน ${paidOrders} ออเดอร์ (${paidRevenue.toLocaleString("th-TH")}฿) | สะสมเดือนนี้ ${mtdRevenue.toLocaleString("th-TH")}฿ | ผู้ซ้อมใหม่ +${totalNewUsers} คน`,
      });
    } catch (err) {
      record("layer2_integrations", { name: "สรุปยอด CEO 24 ชม. (Supabase)", status: "warn", detail: `อ่านยอดไม่สำเร็จ: ${err.message}` });
    }
  } else {
    record("layer2_integrations", {
      name: "สรุปยอด CEO 24 ชม. (Supabase)",
      status: "warn",
      detail: "ข้ามสรุปยอดเมื่อวาน (ยังไม่ได้ตั้ง Secret SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)",
    });
  }

  // 2.7 Social Webhooks (YouTube, TikTok, Facebook, Instagram)
  for (const wh of [
    { name: "YouTube Webhook", url: `${SITE_URL}/api/youtube-webhook`, expectStatus: [200] },
    { name: "TikTok Webhook", url: `${SITE_URL}/api/tiktok-webhook`, expectStatus: [200] },
    { name: "Facebook Webhook", url: `${SITE_URL}/api/facebook-webhook`, expectStatus: [200, 403] },
    { name: "Instagram Webhook", url: `${SITE_URL}/api/instagram-webhook`, expectStatus: [200, 403] },
  ]) {
    const { res, ms, error } = await fetchWithTimeout(wh.url);
    if (error || !res) {
      record("layer2_integrations", { name: wh.name, status: "fail", ms, detail: error || "No response" });
    } else {
      const ok = wh.expectStatus.includes(res.status);
      record("layer2_integrations", {
        name: wh.name,
        status: ok ? "pass" : "fail",
        ms,
        detail: ok ? `HTTP ${res.status} (พร้อมรับสัญญาณ)` : `HTTP ${res.status} (ผิดปกติ)`,
      });
    }
  }

  // 2.8 Y.W. Classroom Exam GAS Webhook (Optional Secret)
  if (EXAM_GAS_WEBHOOK_URL) {
    const { res, ms, error } = await fetchWithTimeout(EXAM_GAS_WEBHOOK_URL, {}, 20000);
    if (error || !res) {
      record("layer2_integrations", { name: "ระบบสอบ ญ.ว. (GAS Webhook)", status: "fail", ms, detail: error || "No response" });
    } else if (res.status >= 200 && res.status < 400) {
      record("layer2_integrations", { name: "ระบบสอบ ญ.ว. (GAS Webhook)", status: "pass", ms, detail: `HTTP ${res.status} • พร้อมรับคะแนนสอบนักเรียน ญ.ว.` });
    } else {
      record("layer2_integrations", { name: "ระบบสอบ ญ.ว. (GAS Webhook)", status: "fail", ms, detail: `HTTP ${res.status} • เช็กสิทธิ์ Deploy Apps Script` });
    }
  }

  // 2.9 Render 24/7 Omnichannel Poller (with 1 cold-start wakeup retry)
  {
    let attempt = await fetchWithTimeout(RENDER_POLLER_URL, {}, 25000);
    if (attempt.error || !attempt.res || attempt.res.status >= 500) {
      console.log("⏳ Render Poller กำลังตื่น/ตอบช้า — ลองยิงปลุกซ้ำอีกครั้ง...");
      await new Promise((r) => setTimeout(r, 4000));
      attempt = await fetchWithTimeout(RENDER_POLLER_URL, {}, 25000);
    }
    if (attempt.error || !attempt.res) {
      record("layer2_integrations", {
        name: "Render 24/7 Poller (FB/IG/YT)",
        status: "warn",
        ms: attempt.ms,
        detail: `ไม่ตอบสนอง (${attempt.error || "No response"}) — เช็ก Render Dashboard`,
      });
    } else if (attempt.res.status >= 200 && attempt.res.status < 400) {
      record("layer2_integrations", {
        name: "Render 24/7 Poller (FB/IG/YT)",
        status: "pass",
        ms: attempt.ms,
        detail: `HTTP ${attempt.res.status} (ตื่นพร้อมทำงาน)`,
      });
    } else {
      record("layer2_integrations", {
        name: "Render 24/7 Poller (FB/IG/YT)",
        status: "warn",
        ms: attempt.ms,
        detail: `HTTP ${attempt.res.status} (Render Free/Sleep หรือ Service Error)`,
      });
    }
  }
}

async function runLayer3() {
  console.log("\n=== ชั้นที่ 3: เดินกดเมนูจริง ตรวจสินค้าบนเชลฟ์ & ทดสอบปุ่ม LINE Modal (Playwright) ===");
  if (SKIP_BROWSER) {
    record("layer3_browser", { name: "Playwright Browser Audit", status: "warn", detail: "ข้ามตามค่า SKIP_BROWSER=1" });
    return;
  }

  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    record("layer3_browser", {
      name: "Playwright Browser Audit",
      status: "fail",
      detail: "ไม่พบแพ็กเกจ playwright — รัน: npm install --no-save playwright && npx playwright install chromium",
    });
    return;
  }

  let browser;
  try {
    browser = await playwright.chromium.launch({ headless: true });
  } catch (primaryErr) {
    for (const channel of ["msedge", "chrome"]) {
      try {
        browser = await playwright.chromium.launch({ headless: true, channel });
        console.log(`ℹ️ ใช้เบราว์เซอร์เครื่อง (${channel}) สำหรับรันทดสอบ Layer 3`);
        break;
      } catch {
        // try next channel
      }
    }
    if (!browser) throw primaryErr;
  }

  async function snap(page, filename) {
    const outPath = path.join(ARTIFACT_DIR, filename);
    try {
      await page.screenshot({ path: outPath, fullPage: false });
      results.screenshots.push(outPath);
      return outPath;
    } catch {
      return null;
    }
  }

  try {
    // --- 3.1 Desktop Walkthrough (1440x900) ---
    const desktopCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await desktopCtx.newPage();

    const fatalErrors = [];
    page.on("pageerror", (err) => fatalErrors.push(err.message));

    const t0 = performance.now();
    const homeRes = await page.goto(SITE_URL, { waitUntil: "domcontentloaded", timeout: 25000 });
    await page.waitForTimeout(1500);
    const homeMs = Math.round(performance.now() - t0);
    const bodyTextLen = await page.evaluate(() => (document.body?.innerText || "").trim().length);

    if (!homeRes || homeRes.status() >= 400 || bodyTextLen < 100) {
      await snap(page, "fail-desktop-home.png");
      record("layer3_browser", {
        name: "หน้าแรก Desktop (1440px)",
        status: "fail",
        ms: homeMs,
        detail: `โหลดไม่สมบูรณ์ (HTTP ${homeRes?.status() || "?"}, text=${bodyTextLen})`,
      });
    } else {
      record("layer3_browser", {
        name: "หน้าแรก Desktop (1440px)",
        status: "pass",
        ms: homeMs,
        detail: `เรนเดอร์ปกติ (ข้อความ ${bodyTextLen} ตัวอักษร)`,
      });
    }

    // 3.2 Click & Verify Desktop Mega Menu Pillars
    const megaMenus = [
      { label: "ระบบงานครู", expectText: "Digital Vault" },
      { label: "สนามซ้อมสอบ", expectText: "KruRank" },
      { label: "สื่อเด็กเล็ก", expectText: "Edu-Verse" },
      { label: "เพิ่มเติม", expectText: "ห้องเรียนดนตรี" },
    ];

    let menuPassed = 0;
    const menuFailures = [];
    for (const m of megaMenus) {
      try {
        const trigger = page.locator("header nav button, header nav a").filter({ hasText: m.label }).first();
        await trigger.waitFor({ state: "visible", timeout: 5000 });
        await trigger.click();
        await page.waitForTimeout(350);
        const dropdownVisible = await page.getByText(m.expectText, { exact: false }).first().isVisible();
        if (dropdownVisible) {
          menuPassed++;
        } else {
          menuFailures.push(`${m.label} (ไม่พบ "${m.expectText}")`);
        }
        await page.keyboard.press("Escape");
        await page.waitForTimeout(150);
      } catch (err) {
        menuFailures.push(`${m.label} (${err.message.split("\n")[0]})`);
      }
    }

    let directLinkOk = false;
    try {
      const stickerNav = page.locator('header a[href="/line-stickers"]').first();
      directLinkOk = await stickerNav.isVisible();
    } catch {
      directLinkOk = false;
    }

    if (menuFailures.length === 0 && directLinkOk) {
      record("layer3_browser", {
        name: "Navbar Mega Menu (5 หมวดหลัก)",
        status: "pass",
        detail: `กดเปิด Dropdown ครบ ${menuPassed}/${megaMenus.length} + ปุ่มสติกเกอร์ 3D ปกติ`,
      });
    } else {
      await snap(page, "fail-desktop-navbar.png");
      record("layer3_browser", {
        name: "Navbar Mega Menu (5 หมวดหลัก)",
        status: "fail",
        detail: `ติดปัญหา: ${menuFailures.join(", ")}${directLinkOk ? "" : " | ไม่พบปุ่มสติกเกอร์ 3D"}`,
      });
    }

    // 3.3 Storefront Shelf & Price Integrity Check (5 Main Product Zones)
    const shelfRoutes = [
      { route: "/digital-vault", label: "Digital Vault" },
      { route: "/bundles", label: "Bundles" },
      { route: "/ebooks", label: "E-Books" },
      { route: "/edu", label: "Edu-Verse" },
      { route: "/line-stickers", label: "สติกเกอร์ 3D" },
      { route: "/KruRank", label: "KruRank" },
    ];
    const badShelves = [];
    for (const s of shelfRoutes) {
      const routeErrors = [];
      const onErr = (e) => routeErrors.push(e.message);
      page.on("pageerror", onErr);
      try {
        const r = await page.goto(`${SITE_URL}${s.route}`, { waitUntil: "domcontentloaded", timeout: 25000 });
        await page.waitForTimeout(1100);
        const info = await page.evaluate(() => {
          const txt = (document.body?.innerText || "").trim();
          return {
            len: txt.length,
            has404: /404\s*[-–|]\s*This page could not be found/i.test(txt),
            hasBrokenPrice: /\bNaN\s*฿|undefined\s*฿|\bNaN\s*บาท/i.test(txt),
          };
        });
        if (!r || r.status() >= 400 || info.has404 || info.len < 80 || info.hasBrokenPrice || routeErrors.length > 0) {
          await snap(page, `fail-shelf-${s.route.replace(/\W+/g, "")}.png`);
          badShelves.push(`${s.label} (${info.hasBrokenPrice ? "ราคา NaN/undefined" : `HTTP ${r?.status() || "?"}, err=${routeErrors.length}`})`);
        }
      } catch (err) {
        await snap(page, `fail-shelf-${s.route.replace(/\W+/g, "")}.png`);
        badShelves.push(`${s.label} (${err.message.split("\n")[0]})`);
      } finally {
        page.off("pageerror", onErr);
      }
    }

    record("layer3_browser", {
      name: `ตรวจเชลฟ์สินค้า & ราคาครบ ${shelfRoutes.length} โซนหลัก`,
      status: badShelves.length === 0 ? "pass" : "fail",
      detail: badShelves.length === 0 ? "สินค้าโหลดครบ ราคาไม่พัง ไม่มีหน้าขาว/Runtime Error" : `พบปัญหา: ${badShelves.join(" | ")}`,
    });

    // 3.4 LINE OA Link Audit (@deu6776s) + Desktop Fallback Modal Test
    try {
      await page.goto(`${SITE_URL}/about`, { waitUntil: "domcontentloaded", timeout: 25000 });
      await page.waitForTimeout(1200);

      const lineAudit = await page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('a[href*="line.me"], a[href*="lin.ee"]'));
        const hrefs = links.map((a) => a.getAttribute("href") || "");
        const bad = hrefs.filter((h) => /@aiaon|R\/share/i.test(h));
        const valid = hrefs.filter(
          (h) => h.includes("@deu6776s") || h.toLowerCase().includes("%40deu6776s") || h.includes("lin.ee/poMESoP")
        );
        return { total: hrefs.length, validCount: valid.length, bad };
      });

      if (lineAudit.bad.length > 0) {
        record("layer3_browser", {
          name: "ตรวจลิงก์ LINE OA (@deu6776s)",
          status: "fail",
          detail: `พบลิงก์เก่าตกค้าง ${lineAudit.bad.length} จุด: ${lineAudit.bad[0]}`,
        });
      } else if (lineAudit.validCount === 0) {
        record("layer3_browser", {
          name: "ตรวจลิงก์ LINE OA (@deu6776s)",
          status: "warn",
          detail: "ไม่พบลิงก์ LINE OA บนหน้า /about",
        });
      } else {
        record("layer3_browser", {
          name: "ตรวจลิงก์ LINE OA (@deu6776s)",
          status: "pass",
          detail: `ลิงก์ LINE ชี้ไป @deu6776s ถูกต้องทั้งหมด (${lineAudit.validCount} จุดบน /about)`,
        });
      }

      const lineLink = page.locator('a[href*="@deu6776s"], a[href*="%40deu6776s"], a[href*="lin.ee/poMESoP"]').first();
      if ((await lineLink.count()) > 0 && (await lineLink.isVisible())) {
        await lineLink.click();
        await page.waitForTimeout(700);
        const modalVisible = await page.evaluate(() => {
          const text = document.body?.innerText || "";
          return /@deu6776s|สแกน\s*QR|คัดลอกข้อความ|LINE/i.test(text) && Boolean(document.querySelector('[role="dialog"], canvas, svg'));
        });
        if (modalVisible) {
          record("layer3_browser", {
            name: "ทดสอบปุ่มสั่งซื้อ LINE (Desktop Modal)",
            status: "pass",
            detail: "กดแล้วเปิด Desktop LINE Modal พร้อม QR/ปุ่มคัดลอกปกติ",
          });
        } else {
          await snap(page, "fail-line-modal.png");
          record("layer3_browser", {
            name: "ทดสอบปุ่มสั่งซื้อ LINE (Desktop Modal)",
            status: "warn",
            detail: "กดปุ่ม LINE แล้วไม่พบ Dialog Modal",
          });
        }
      }
    } catch (err) {
      await snap(page, "fail-line-audit.png");
      record("layer3_browser", {
        name: "ตรวจปุ่ม LINE OA & Modal",
        status: "warn",
        detail: `ไม่สามารถทดสอบคลิกได้: ${err.message.split("\n")[0]}`,
      });
    }

    await desktopCtx.close();

    // --- 3.5 Mobile Viewport Audit (390x844 iPhone) ---
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const mPage = await mobileCtx.newPage();
    try {
      await mPage.goto(SITE_URL, { waitUntil: "domcontentloaded", timeout: 25000 });
      await mPage.waitForTimeout(1200);
      const overflow = await mPage.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth,
      }));
      const hasOverflow = overflow.scrollW > overflow.clientW + 4;

      const menuBtn = mPage.locator('[data-slot="sheet-trigger"], button[aria-label*="เปิดเมนูหลัก"], button[aria-label*="Open main menu"]').first();
      let drawerOk = false;
      if ((await menuBtn.count()) > 0 && (await menuBtn.isVisible())) {
        await menuBtn.click();
        await mPage.waitForTimeout(450);
        drawerOk = await mPage.getByText("AiAon Universe", { exact: false }).first().isVisible().catch(() => false);
      }

      if (hasOverflow) {
        await snap(mPage, "fail-mobile-overflow.png");
        record("layer3_browser", {
          name: "หน้ามือถือ iPhone (390px)",
          status: "warn",
          detail: `หน้าจอล้นขอบแนวนอน (${overflow.scrollW}px > ${overflow.clientW}px) | เมนูมือถือ=${drawerOk ? "เปิดได้" : "ไม่พบ"}`,
        });
      } else {
        record("layer3_browser", {
          name: "หน้ามือถือ iPhone (390px)",
          status: "pass",
          detail: `ไม่ล้นขอบ (${overflow.scrollW}/${overflow.clientW}px) | เมนูมือถือ=${drawerOk ? "เปิดได้ปกติ" : "ตรวจไม่พบปุ่ม"}`,
        });
      }
    } catch (err) {
      await snap(mPage, "fail-mobile.png");
      record("layer3_browser", {
        name: "หน้ามือถือ iPhone (390px)",
        status: "fail",
        detail: `โหลดมือถือล้มเหลว: ${err.message.split("\n")[0]}`,
      });
    }
    await mobileCtx.close();

    if (fatalErrors.length > 0) {
      record("layer3_browser", {
        name: "Runtime JS Errors หน้าแรก",
        status: "warn",
        detail: `พบ uncaught error ${fatalErrors.length} รายการ: ${fatalErrors[0].slice(0, 120)}`,
      });
    }
  } finally {
    await browser.close();
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildSummary() {
  const all = [
    ...results.layers.layer1_uptime,
    ...results.layers.layer1_ssl,
    ...results.layers.layer2_integrations,
    ...results.layers.layer3_browser,
  ];
  const passed = all.filter((x) => x.status === "pass").length;
  const warned = all.filter((x) => x.status === "warn");
  const failed = all.filter((x) => x.status === "fail");

  const latencies = results.layers.layer1_uptime.map((x) => x.ms).filter((n) => typeof n === "number");
  const avgMs = latencies.length ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0;

  const sslMain = results.layers.layer1_ssl[0];
  const thaiNow = new Date().toLocaleString("th-TH", {
    timeZone: "Asia/Bangkok",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const runUrl =
    process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : null;

  let header;
  if (failed.length === 0 && warned.length === 0) {
    header = `🟢 <b>ห้าง aiaon.tech พร้อมเปิดขาย 100%!</b>`;
  } else if (failed.length === 0) {
    header = `🟡 <b>ห้าง aiaon.tech เปิดขายได้ (จุดเฝ้าระวัง ${warned.length} จุด)</b>`;
  } else {
    header = `🔴 <b>แจ้งเตือนด่วน! พบจุดพัง ${failed.length} จุด ในห้าง aiaon.tech</b>`;
  }

  const lines = [
    header,
    `🗓️ ตรวจรอบ: ${escapeHtml(thaiNow)} น.`,
    `📊 สุขภาพระบบ: <b>ผ่าน ${passed}/${all.length}</b> | เตือน ${warned.length} | พัง ${failed.length}`,
    `⚡ ความเร็วเฉลี่ย: ${avgMs} ms | 🔒 ${escapeHtml(sslMain?.detail || "SSL ปกติ")}`,
    "",
    "<b>💳 เครื่องจักรทำเงิน:</b>",
    `• SlipOK: ${escapeHtml(results.highlights.slipOkText || "-")}`,
    `• LINE OA & Login: ${escapeHtml(results.highlights.lineText || "-")}`,
    `• Gemini AI: ${escapeHtml(results.highlights.geminiText || "-")}`,
    `• คลังข้อสอบ 11 สนาม: ${escapeHtml(results.highlights.arenasApiSummary || "-")}`,
  ];

  if (results.highlights.ceoDigest) {
    const d = results.highlights.ceoDigest;
    lines.push("");
    lines.push("<b>📈 สรุปยอด &amp; ทราฟฟิกเมื่อวาน (24 ชม.):</b>");
    lines.push(
      `• สลิปผ่านอัตโนมัติ: <b>${d.paidOrders} ออเดอร์</b> (${d.paidRevenue.toLocaleString("th-TH")}฿) | สะสมเดือนนี้: <b>${(d.mtdRevenue || 0).toLocaleString("th-TH")}฿</b> (${d.mtdOrders || 0} ออเดอร์)`
    );
    lines.push(
      `• ผู้เข้าซ้อมใหม่: <b>+${d.totalNewUsers} คน</b>${d.topArena ? ` (ฮิตสุด: ${escapeHtml(d.topArena)})` : ""}`
    );
    if (d.pageViews24h !== null) {
      lines.push(
        `• คนเข้าเว็บ (24 ชม.): <b>${d.pageViews24h.toLocaleString("th-TH")} วิว</b> | คลิกสั่งซื้อ/LINE: <b>${(d.ctaClicks24h || 0).toLocaleString("th-TH")} ครั้ง</b>${d.topPage24h ? ` | ฮิตสุด: <code>${escapeHtml(d.topPage24h)}</code>` : ""}`
      );
    }
    if (d.lineChats24h !== null) {
      const escTag = d.escalatedChats > 0 ? ` | 🚨 รอครูอ้นช่วย: <b>${d.escalatedChats} เคส</b>` : " | ✅ บอทปิดจบทุกเคส";
      lines.push(`• แชท LINE OA (24 ชม.): <b>${d.lineChats24h} คน</b>${escTag}`);
    }
  }

  if (failed.length > 0) {
    lines.push("");
    lines.push("<b>❌ รายการที่พัง (ต้องรีบดู):</b>");
    for (const f of failed.slice(0, 12)) {
      lines.push(`• <b>${escapeHtml(f.name)}</b>: ${escapeHtml(f.detail)}`);
    }
  }

  if (warned.length > 0) {
    lines.push("");
    lines.push("<b>⚠️ รายการเฝ้าระวัง:</b>");
    for (const w of warned.slice(0, 8)) {
      lines.push(`• <b>${escapeHtml(w.name)}</b>: ${escapeHtml(w.detail)}`);
    }
  }

  if (runUrl) {
    lines.push("");
    lines.push(`🔗 <a href="${runUrl}">ดูรายงานเต็ม & ภาพแคปบน GitHub Actions</a>`);
  }

  return {
    all,
    passed,
    warned,
    failed,
    avgMs,
    telegramHtml: lines.join("\n"),
  };
}

async function sendTelegramReport(summary) {
  console.log("\n=== ชั้นที่ 4: ส่งรายงานผู้จัดการห้างเข้า Telegram ===");
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log("ℹ️ ไม่พบ TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID — แสดงรายงานบน Console แทน:\n");
    console.log(summary.telegramHtml.replace(/<[^>]+>/g, ""));
    return;
  }

  let sent = false;
  let lastErr = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { res, error } = await fetchWithTimeout(
        `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: summary.telegramHtml,
            parse_mode: "HTML",
            disable_web_page_preview: true,
          }),
        },
        20000
      );
      if (error || !res) {
        lastErr = error || "No response";
      } else if (!res.ok) {
        const errText = await res.text().catch(() => "");
        lastErr = `HTTP ${res.status}: ${errText}`;
      } else {
        sent = true;
        console.log(`✅ ส่งรายงานสรุปเข้า Telegram สำเร็จ! (รอบที่ ${attempt})`);
        break;
      }
    } catch (err) {
      lastErr = String(err?.message || err);
    }
    if (attempt < 3) {
      console.log(`⏳ ส่ง Telegram รอบที่ ${attempt} ไม่สำเร็จ (${lastErr}) — ลองใหม่ใน 3 วินาที...`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  if (!sent) {
    console.error(`❌ ส่ง Telegram ไม่สำเร็จหลังลองครบ 3 รอบ: ${lastErr}`);
  }

  for (const imgPath of results.screenshots.slice(0, 3)) {
    try {
      const form = new FormData();
      form.append("chat_id", TELEGRAM_CHAT_ID);
      form.append("caption", `📸 ภาพแคปจุดตรวจพบปัญหา: ${path.basename(imgPath)}`);
      const bytes = fs.readFileSync(imgPath);
      form.append("photo", new Blob([bytes], { type: "image/png" }), path.basename(imgPath));
      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`, {
        method: "POST",
        body: form,
      });
    } catch (err) {
      console.error(`⚠️ ส่งรูป ${path.basename(imgPath)} ไม่สำเร็จ:`, err.message);
    }
  }
}

async function main() {
  const totalStart = performance.now();
  await runLayer1();
  await runLayer2();
  await runLayer3();

  results.finishedAt = new Date().toISOString();
  results.durationSec = Math.round((performance.now() - totalStart) / 1000);

  const summary = buildSummary();
  const reportPath = path.join(ARTIFACT_DIR, "mall-healthcheck-report.json");
  fs.writeFileSync(
    reportPath,
    JSON.stringify(
      {
        ...results,
        summary: {
          total: summary.all.length,
          passed: summary.passed,
          warned: summary.warned.length,
          failed: summary.failed.length,
          avgMs: summary.avgMs,
        },
      },
      null,
      2
    ),
    "utf8"
  );
  console.log(`\n📝 บันทึกรายงาน JSON ที่: ${reportPath} (ใช้เวลาทั้งหมด ${results.durationSec} วินาที)`);

  await sendTelegramReport(summary);

  if (summary.failed.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("💥 Healthcheck fatal error:", err);
  process.exit(1);
});
