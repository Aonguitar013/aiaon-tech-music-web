#!/usr/bin/env node
/**
 * 🏬 AiAon Tech — 05:00 AM Mall Opening Healthcheck (4-Layer Inspector)
 * ---------------------------------------------------------------------
 * Layer 1: Uptime, Latency & SSL (All Storefront Pages + 11 Exam Arenas + SongCraft + Brand Kit)
 * Layer 2: Backend & Integrations (LINE OA Webhook & Bot API, Supabase DB, Social Webhooks, Render Poller)
 * Layer 3: Real Browser Menu & Modal Audit (Playwright Desktop 1440px + Mobile 390px)
 * Layer 4: Executive Morning Report -> Telegram (@AiAonhub_bot) + Screenshot on Failure
 *
 * Environment Variables (Zero Hardcoded Secrets):
 *   SITE_URL                   (default: https://www.aiaon.tech)
 *   TELEGRAM_BOT_TOKEN         (optional locally; required in GitHub Actions for Telegram alert)
 *   TELEGRAM_CHAT_ID           (optional locally; required in GitHub Actions for Telegram alert)
 *   LINE_CHANNEL_ACCESS_TOKEN  (optional; enables live LINE Messaging API /v2/bot/info check)
 *   SKIP_BROWSER               (set "1" to run Layers 1, 2, 4 only)
 *   GITHUB_SERVER_URL / GITHUB_REPOSITORY / GITHUB_RUN_ID (auto-provided by GitHub Actions)
 */

import fs from "node:fs";
import path from "node:path";
import tls from "node:tls";
import { performance } from "node:perf_hooks";

const SITE_URL = (process.env.SITE_URL || "https://www.aiaon.tech").replace(/\/+$/, "");
const SONGCRAFT_URL = "https://songcraft.aiaon.tech";
const RENDER_POLLER_URL = "https://aiaon-tech-music-web.onrender.com";

const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || "").trim();
const LINE_CHANNEL_ACCESS_TOKEN = (process.env.LINE_CHANNEL_ACCESS_TOKEN || "").trim();
const SKIP_BROWSER = process.env.SKIP_BROWSER === "1";

const ARTIFACT_DIR = path.resolve(process.cwd(), "healthcheck-artifacts");
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

const REQUEST_TIMEOUT_MS = 15000;
const SLOW_THRESHOLD_MS = 4000;

/** Layer 1: Storefront & 11 Exam Arenas */
const LAYER1_PAGES = [
  // Core Storefront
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

  // 11 Exam Arenas
  { name: "สนาม KruRank (ครูผู้ช่วย)", url: `${SITE_URL}/KruRank` },
  { name: "สนาม TGATPro (TCAS)", url: `${SITE_URL}/TGATPro` },
  { name: "สนาม KuruPro (คุรุสภา)", url: `${SITE_URL}/KuruPro` },
  { name: "สนาม DirectorPro (ผู้บริหาร)", url: `${SITE_URL}/DirectorPro` },
  { name: "สนาม ICPro (ก.ล.ต. P1)", url: `${SITE_URL}/ICPro` },
  { name: "สนาม OmsinPro (ออมสิน)", url: `${SITE_URL}/OmsinPro` },
  { name: "สนาม GorPorPro (ก.พ.)", url: `${SITE_URL}/GorPorPro` },
  { name: "สนาม SobTongtin (ท้องถิ่น)", url: `${SITE_URL}/SobTongtin` },
  { name: "สนาม PolicePro (ตำรวจ)", url: `${SITE_URL}/PolicePro` },
  { name: "สนาม M1Pro (เข้า ม.1)", url: `${SITE_URL}/M1Pro` },
  { name: "สนาม M4Pro (เข้า ม.4)", url: `${SITE_URL}/M4Pro` },

  // Companion App & Static Asset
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
        "User-Agent": "AiAon-Mall-Inspector/1.0 (+https://www.aiaon.tech)",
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

  // Run HTTP checks in small concurrent batches (6 at a time) for speed & politeness
  const batchSize = 6;
  for (let i = 0; i < LAYER1_PAGES.length; i += batchSize) {
    const batch = LAYER1_PAGES.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (target) => {
        const { res, ms, error } = await fetchWithTimeout(target.url, {
          method: target.method || "GET",
        });
        if (error || !res) {
          record("layer1_uptime", {
            name: target.name,
            url: target.url,
            status: "fail",
            ms,
            detail: error || "No response",
          });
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
          record("layer1_uptime", {
            name: target.name,
            url: target.url,
            status: "fail",
            httpStatus: res.status,
            ms,
            detail: `HTTP ${res.status}`,
          });
        }
      })
    );
  }

  // SSL Expiry Checks
  const sslHosts = [new URL(SITE_URL).hostname, new URL(SONGCRAFT_URL).hostname];
  for (const host of sslHosts) {
    const sslRes = await checkSslExpiry(host);
    record("layer1_ssl", { name: `SSL ${host}`, ...sslRes });
  }
}

async function runLayer2() {
  console.log("\n=== ชั้นที่ 2: แคชเชียร์ & การเชื่อมต่อทั้งระบบ (LINE OA, Supabase, Webhooks, Poller) ===");

  // 2.1 LINE OA Webhook Endpoint on Vercel
  {
    const url = `${SITE_URL}/api/line-webhook`;
    const { res, ms, error } = await fetchWithTimeout(url);
    if (error || !res) {
      record("layer2_integrations", { name: "LINE OA Webhook (เว็บ)", status: "fail", ms, detail: error || "No response" });
    } else {
      const json = await res.json().catch(() => null);
      const ok = res.status === 200 && json?.status === "ok";
      record("layer2_integrations", {
        name: "LINE OA Webhook (เว็บ)",
        status: ok ? "pass" : "fail",
        ms,
        detail: ok ? `HTTP 200 • ${json.service || "ok"}` : `HTTP ${res.status} • response ไม่ถูกต้อง`,
      });
    }
  }

  // 2.2 LINE Messaging API Live Bot Info (/v2/bot/info)
  if (LINE_CHANNEL_ACCESS_TOKEN) {
    const { res, ms, error } = await fetchWithTimeout("https://api.line.me/v2/bot/info", {
      headers: { Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}` },
    });
    if (error || !res) {
      record("layer2_integrations", { name: "LINE OA Bot API (@deu6776s)", status: "fail", ms, detail: error || "No response" });
    } else {
      const json = await res.json().catch(() => null);
      const ok = res.status === 200 && Boolean(json?.userId);
      record("layer2_integrations", {
        name: "LINE OA Bot API (@deu6776s)",
        status: ok ? "pass" : "fail",
        ms,
        detail: ok
          ? `ออนไลน์ • ${json.displayName || "Bot"} (${json.basicId || "@deu6776s"})`
          : `HTTP ${res.status} • Token อาจหมดอายุหรือถูกยกเลิก (${json?.message || "unknown"})`,
      });
    }
  } else {
    record("layer2_integrations", {
      name: "LINE OA Bot API (@deu6776s)",
      status: "warn",
      detail: "ข้ามการตรวจ Token สด (ยังไม่ได้ตั้ง Secret LINE_CHANNEL_ACCESS_TOKEN)",
    });
  }

  // 2.3 Supabase DB Connectivity via Live Read-Only Leaderboard APIs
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
        detail: ok ? `HTTP 200 • เชื่อมต่อ Supabase ปกติ` : `HTTP ${res.status} • ${json?.error || "Invalid JSON"}`,
      });
    }
  }

  // 2.4 Social Webhooks (YouTube, TikTok, Facebook, Instagram)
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

  // 2.5 Render 24/7 Omnichannel Poller (with 1 cold-start wakeup retry)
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
  console.log("\n=== ชั้นที่ 3: เดินกดเมนูจริง & ทดสอบปุ่ม LINE Modal (Playwright) ===");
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
    // Local fallback: use installed Microsoft Edge or Google Chrome if bundled Chromium isn't downloaded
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

    // Direct link check: สติกเกอร์ 3D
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

    // 3.3 Key Storefront Pages Render & Runtime Error Check
    const keyRoutes = ["/digital-vault", "/arenas", "/edu", "/line-stickers", "/KruRank"];
    const badRoutes = [];
    for (const route of keyRoutes) {
      const routeErrors = [];
      const onErr = (e) => routeErrors.push(e.message);
      page.on("pageerror", onErr);
      try {
        const r = await page.goto(`${SITE_URL}${route}`, { waitUntil: "domcontentloaded", timeout: 25000 });
        await page.waitForTimeout(1200);
        const info = await page.evaluate(() => ({
          len: (document.body?.innerText || "").trim().length,
          has404: /404\s*[-–|]\s*This page could not be found/i.test(document.body?.innerText || ""),
        }));
        if (!r || r.status() >= 400 || info.has404 || info.len < 80 || routeErrors.length > 0) {
          await snap(page, `fail-route-${route.replace(/\W+/g, "")}.png`);
          badRoutes.push(`${route} (HTTP ${r?.status() || "?"}, err=${routeErrors.length})`);
        }
      } catch (err) {
        await snap(page, `fail-route-${route.replace(/\W+/g, "")}.png`);
        badRoutes.push(`${route} (${err.message.split("\n")[0]})`);
      } finally {
        page.off("pageerror", onErr);
      }
    }

    record("layer3_browser", {
      name: `เดินตรวจหน้าหลัก 5 โซน (${keyRoutes.join(", ")})`,
      status: badRoutes.length === 0 ? "pass" : "fail",
      detail: badRoutes.length === 0 ? "เปิดครบทุกโซน ไม่มีหน้าขาว/404/Runtime Error" : `พบปัญหา: ${badRoutes.join(" | ")}`,
    });

    // 3.4 LINE OA Link Audit (@deu6776s) + Desktop Fallback Modal Test (on /ai-caretaker)
    try {
      await page.goto(`${SITE_URL}/ai-caretaker`, { waitUntil: "domcontentloaded", timeout: 25000 });
      await page.waitForTimeout(1200);

      const lineAudit = await page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('a[href*="line.me"], a[href*="lin.ee"]'));
        const hrefs = links.map((a) => a.getAttribute("href") || "");
        const bad = hrefs.filter((h) => /@aiaon|R\/share/i.test(h));
        const valid = hrefs.filter((h) => h.includes("@deu6776s") || h.includes("lin.ee/poMESoP"));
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
          detail: "ไม่พบลิงก์ LINE OA บนหน้า /ai-caretaker",
        });
      } else {
        record("layer3_browser", {
          name: "ตรวจลิงก์ LINE OA (@deu6776s)",
          status: "pass",
          detail: `ลิงก์ LINE ชี้ไป @deu6776s ถูกต้องทั้งหมด (${lineAudit.validCount} จุดบน /ai-caretaker)`,
        });
      }

      // Click first visible LINE link on Desktop to verify Desktop LINE Fallback Modal opens
      const lineLink = page.locator('a[href*="@deu6776s"], a[href*="lin.ee/poMESoP"]').first();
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
            detail: "กดปุ่ม LINE แล้วไม่พบ Dialog Modal (อาจเปลี่ยนพฤติกรรมหรือเปิดแท็บใหม่)",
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

      // Try opening mobile menu drawer
      const menuBtn = mPage.locator('[data-slot="sheet-trigger"], button[aria-label*="เปิดเมนูหลัก"], button[aria-label*="Open main menu"], button:has(svg)').last();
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
    header = `🟡 <b>ห้าง aiaon.tech เปิดขายได้ (มีจุดเฝ้าระวัง ${warned.length} จุด)</b>`;
  } else {
    header = `🔴 <b>แจ้งเตือนด่วน! พบจุดพัง ${failed.length} จุด ในห้าง aiaon.tech</b>`;
  }

  const lines = [
    header,
    `🗓️ ตรวจรอบ: ${escapeHtml(thaiNow)} น.`,
    `📊 สรุปผล: <b>ผ่าน ${passed}/${all.length}</b> | เตือน ${warned.length} | พัง ${failed.length}`,
    `⚡ ความเร็วเฉลี่ย: ${avgMs} ms | 🔒 ${escapeHtml(sslMain?.detail || "SSL ปกติ")}`,
  ];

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

  if (failed.length === 0 && warned.length === 0) {
    lines.push("");
    lines.push("✅ ครบ 4 ชั้น: หน้าเว็บ+11 สนามสอบ, LINE OA & Supabase, กดเมนูจริง Desktop+มือถือ ปกติทุกจุดครับ!");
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

  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: summary.telegramHtml,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error(`❌ ส่ง Telegram ไม่สำเร็จ (HTTP ${res.status}): ${errText}`);
  } else {
    console.log("✅ ส่งรายงานสรุปเข้า Telegram สำเร็จ!");
  }

  // Send up to 3 failure screenshots if any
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
  fs.writeFileSync(reportPath, JSON.stringify({ ...results, summary: { total: summary.all.length, passed: summary.passed, warned: summary.warned.length, failed: summary.failed.length, avgMs: summary.avgMs } }, null, 2), "utf8");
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
