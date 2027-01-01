#!/usr/bin/env node
/**
 * 💸 AiAon Tech — Payday Smart-Broadcast Engine (Track C2)
 * ----------------------------------------------------------------------------
 * Automated Telegram Broadcast Assistant for Civil Servant Payday Windows:
 *   • Mid-Month Window (14–16): Pre-Alert on Day 13, D-Day Playbook on Day 14
 *   • End-Month Window (23–27): Pre-Alert on Day 22, D-Day Playbook on Day 23
 *
 * Runs at 08:00 ICT (01:00 UTC) on days 13, 14, 22, 23 via GitHub Actions
 * (0 1 13,14,22,23 * *) — 0 THB cost, zero external dependencies (Node 20+).
 *
 * Usage:
 *   node scripts/payday-smart-broadcast.mjs
 *   node scripts/payday-smart-broadcast.mjs --dry-run --cycle=mid_pre
 *   node scripts/payday-smart-broadcast.mjs --dry-run --cycle=end_dday
 *   node scripts/payday-smart-broadcast.mjs --force --cycle=mid
 *
 * Env Vars:
 *   TELEGRAM_BOT_TOKEN      (required for live send)
 *   TELEGRAM_CEO_CHAT_ID    (preferred) or TELEGRAM_CHAT_ID
 *   DRY_RUN                 ("1" | "true")
 *   FORCE_SEND              ("1" | "true")
 *   FORCE_CYCLE / CYCLE     ("auto" | "mid_pre" | "mid_dday" | "end_pre" | "end_dday" | "mid" | "end")
 */

import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

// ── Config (strictly from env — zero hardcoded secrets) ─────────────────────
const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const TELEGRAM_CHAT_ID = (
  process.env.TELEGRAM_CEO_CHAT_ID ||
  process.env.TELEGRAM_CHAT_ID ||
  ""
).trim();

const ARGS = process.argv.slice(2);

function getArgValue(prefix) {
  const found = ARGS.find((a) => a.startsWith(`${prefix}=`));
  return found ? found.slice(prefix.length + 1).trim() : "";
}

const DRY_RUN =
  ARGS.includes("--dry-run") ||
  process.env.DRY_RUN === "1" ||
  process.env.DRY_RUN === "true";

const FORCE_SEND =
  ARGS.includes("--force") ||
  process.env.FORCE_SEND === "1" ||
  process.env.FORCE_SEND === "true";

const RAW_CYCLE_INPUT = (
  getArgValue("--cycle") ||
  process.env.FORCE_CYCLE ||
  process.env.CYCLE ||
  "auto"
)
  .trim()
  .toLowerCase();

const LINE_OA_ID = "@deu6776s";
const LINE_MANAGER_URL = "https://manager.line.biz/";
const LINE_BROADCAST_QUOTA_MONTHLY = 15000;
const LINE_REPLY_API_QUOTA_FEB_2570 = 25000;
const Q1_BASE_TARGET_THB = 126300;
const GOLDEN_SEND_WINDOW = "19:30–21:00 น.";

// ── 10 Standard LINE OA Chat Tags (Master Brain 2570 — <= 20 chars) ─────────
// Maps directly to AiAon Research #5 (LINE OA 2570)
const CHAT_TAGS_CATALOG = [
  { tag: "seg_wpa", group: "ครูประจำการ / ว.PA / ค.ศ.2–4", mid: "INCLUDE", end: "INCLUDE" },
  { tag: "seg_exam", group: "สนามสอบ (ก.พ./นสต./ครูผู้ช่วย/ShortNote)", mid: "INCLUDE", end: "OPTIONAL" },
  { tag: "seg_gas", group: "ระบบโรงเรียน Google Sheets/GAS & B2B", mid: "INCLUDE", end: "INCLUDE" },
  { tag: "seg_parent", group: "ผู้ปกครอง Edu-Verse แก๊ง 6 แมว", mid: "OPTIONAL", end: "INCLUDE" },
  { tag: "lead_free", group: "รับของฟรี (Exam Lock / Preview PDF)", mid: "INCLUDE", end: "OPTIONAL" },
  { tag: "buy_tripwire", group: "เคยซื้อสินค้าราคาเริ่มต้น (Upsell)", mid: "INCLUDE", end: "INCLUDE" },
  { tag: "buy_bundle", group: "เคยซื้อชุดเหมา Bundle", mid: "OPTIONAL", end: "INCLUDE" },
  { tag: "vip_repeat", group: "ลูกค้า VIP ซื้อซ้ำ / AI-Care", mid: "OPTIONAL", end: "INCLUDE" },
  { tag: "mkt_optin", group: "ยืนยันรับข่าวสาร/โปรโมชัน", mid: "INCLUDE", end: "INCLUDE" },
  { tag: "mkt_optout", group: "แจ้งงดรับโปรโมชัน (ห้ามยิงเด็ดขาด!)", mid: "EXCLUDE", end: "EXCLUDE" },
];

// ── Date & Formatting Helpers (Asia/Bangkok UTC+7) ──────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getBangkokDateInfo(offsetDays = 0) {
  const dt = new Date(Date.now() + offsetDays * 86400000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(dt);
  const map = Object.fromEntries(parts.map((p) => [p.type, Number(p.value)]));
  const thaiDate = new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
  const thaiMonth = new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    month: "long",
  }).format(dt);
  return {
    year: map.year,
    yearBE: map.year + 543,
    month: map.month,
    day: map.day,
    thaiDate,
    thaiMonth,
  };
}

function resolveCycle(dayOfMonth) {
  if (RAW_CYCLE_INPUT && RAW_CYCLE_INPUT !== "auto") {
    if (RAW_CYCLE_INPUT === "mid") return "mid_dday";
    if (RAW_CYCLE_INPUT === "end") return "end_dday";
    if (["mid_pre", "mid_dday", "end_pre", "end_dday"].includes(RAW_CYCLE_INPUT)) {
      return RAW_CYCLE_INPUT;
    }
    throw new Error(
      `Invalid cycle "${RAW_CYCLE_INPUT}". Use auto | mid_pre | mid_dday | end_pre | end_dday | mid | end`
    );
  }

  // Automatic Thai calendar schedule
  if (dayOfMonth === 13) return "mid_pre";
  if (dayOfMonth === 14) return "mid_dday";
  if (dayOfMonth === 22) return "end_pre";
  if (dayOfMonth === 23) return "end_dday";

  if (FORCE_SEND) {
    return dayOfMonth <= 16 ? "mid_dday" : "end_dday";
  }

  return null;
}

// ── Cycle Playbook Content ──────────────────────────────────────────────────
function getCycleConfig(cycleKey, dateInfo) {
  const isMid = cycleKey.startsWith("mid");
  const isPre = cycleKey.endsWith("pre");

  if (isMid) {
    return {
      cycleKey,
      isMid: true,
      isPre,
      badge: isPre ? "⏰ PRE-ALERT (ล่วงหน้า 24 ชม.)" : "🚀 D-DAY พร้อมยิงบรอดแคสต์!",
      title: isPre
        ? "เตรียมยิงรอบกลางเดือน (14–16 เงินเดือนข้าราชการรอบ 1)"
        : "ยิงบรอดแคสต์รอบกลางเดือน (14–16 เงินเดือนข้าราชการรอบ 1)",
      windowLabel: `14–16 ${dateInfo.thaiMonth} ${dateInfo.yearBE}`,
      focusLabel: "แพ็กครู / ว.PA / สนามสอบ (ก.พ.・นสต.・ครูผู้ช่วย) / ShortNote สรุปลายมือ",
      actionTiming: isPre
        ? `ตั้งเวลา Schedule ล่วงหน้าไว้พรุ่งนี้ 14 ${dateInfo.thaiMonth} เวลา ${GOLDEN_SEND_WINDOW}`
        : `กดยิงจริงวันนี้ เวลา ${GOLDEN_SEND_WINDOW} (ช่วงครู/คนทำงานพักผ่อนหลังเลิกงาน)`,
      creativeTip:
        "ใช้ Rich Message 1 ภาพเดี่ยว 1040×1040 (+64% CTR) + วางสินค้าเริ่มต้นราคาต่ำสุดไว้บับเบิลล่างสุด (First-View +15%)",
      captions: [
        {
          label: "1) เวอร์ชันสั้นเปิดอ่านสูง (High Open Rate — แพ็กครู/ว.PA)",
          targetTags: "seg_wpa, seg_gas, lead_free",
          text: [
            "📌 งาน ว.PA + เช็คชื่อ-ตัดเกรดเทอมนี้ ไม่ต้องนั่งทำทั้งคืนแล้วครับ",
            "",
            "ครูอ้นรวมชุดพร้อมใช้บน Google Sheets + คู่มือ AI ทำ ว.PA แบบก๊อปวางจบใน 3 นาที (จ่ายขาด ไม่มีรายเดือน)",
            "",
            "✅ ระบบห้องสอบกันโกง Exam Lock (ทดลองฟรี)",
            "✅ คู่มือ AI ทำ ว.PA + 24 คำสั่งก๊อปวาง",
            "✅ เว็บพอร์ตนำเสนอ ว.PA ไม่ต้องเขียนโค้ด",
            "",
            "ดูตัวอย่างจริง + ราคาพิเศษรอบกลางเดือน (14–16):",
            "👉 https://www.aiaon.tech/systems",
            "",
            "โอนแล้วส่งสลิปในแชตนี้ ระบบ SlipOK ส่งไฟล์ให้ทันทีใน 3 วินาทีครับ ⚡",
          ].join("\n"),
        },
        {
          label: "2) เวอร์ชัน Soft-Sell คุม Block Rate ต่ำ (สนามสอบ + ShortNote)",
          targetTags: "seg_exam, lead_free, buy_tripwire",
          text: [
            "📚 แจ้งเตือนจุดเปลี่ยนกฎหมายสอบปี 2570 ที่หลายคนยังจำผิดครับ",
            "",
            "1. โทษปรับ พ.ร.บ.การศึกษาภาคบังคับ = ค่าปรับเป็นพินัย (ไม่ใช่โทษอาญา)",
            "2. คุรุสภา ยกเลิกสอบวิชาเอกแล้ว เหลือเฉพาะวิชาครู",
            "3. กฎหมายท้องถิ่น 4 ฉบับใหม่ ลดอายุสมัครนายก อปท. เหลือ 25 ปี",
            "",
            "ใครกำลังเตรียมสอบ ก.พ. / ครูผู้ช่วย / นสต. / คุรุสภา แวะลองทำข้อสอบจำลองฟรีได้เลยครับ (มีเฉลยชี้จุดหลอก 4 มิติ):",
            "👉 https://www.aiaon.tech/arenas",
            "",
            "ส่วนใครอยากได้ชีต ShortNote สรุปลายมืออ่านโค้งสุดท้าย ดูตัวอย่างฟรี 3–5 หน้าในเว็บได้เลยครับ",
            "(หากไม่สะดวกให้แจ้งเตือนข่าวสาร พิมพ์คำว่า งดรับโปรโมชัน ได้เลยครับ 🙏)",
          ].join("\n"),
        },
        {
          label: "3) เวอร์ชันเร่งตัดสินใจ Tripwire → Upsell (คนเคยรับของฟรี)",
          targetTags: "lead_free, buy_tripwire, mkt_optin",
          text: [
            "🎁 ขอบคุณที่ลองใช้ของฟรีจากครูอ้นครับ",
            "",
            "รอบกลางเดือนนี้ (14–16) ครูอ้นจัดชุดประหยัดให้เฉพาะเพื่อนใน LINE OA:",
            "• 100 คำสั่ง AI ลดงานครูใน 5 นาที — 199฿",
            "• คัมภีร์ ShortNote ก.พ. / นสต. / ครูผู้ช่วย — ส่งไฟล์ทันทีใน 3 วิ",
            "",
            "พิมพ์ชื่อเรื่องที่สนใจ (เช่น อีบุ๊กวPA, สรุปกพ, สมุดคะแนน) หรือดูทั้งหมดที่:",
            "👉 https://www.aiaon.tech",
          ].join("\n"),
        },
      ],
    };
  }

  // End-Month Window (23–27)
  return {
    cycleKey,
    isMid: false,
    isPre,
    badge: isPre ? "⏰ PRE-ALERT (ล่วงหน้า 24 ชม.)" : "🚀 D-DAY พร้อมยิงบรอดแคสต์!",
    title: isPre
      ? "เตรียมยิงรอบปลายเดือน (23–27 เงินเดือนรอบ 2 + เอกชน)"
      : "ยิงบรอดแคสต์รอบปลายเดือน (23–27 เงินเดือนรอบ 2 + เอกชน)",
    windowLabel: `23–27 ${dateInfo.thaiMonth} ${dateInfo.yearBE}`,
    focusLabel: "Bundle คุ้มสุด / VIP / B2B โรงเรียนเบิกงบ <5,000฿ / AI แอดมิน LINE OA / Edu-Verse 6 แมว",
    actionTiming: isPre
      ? `ตั้งเวลา Schedule ล่วงหน้าไว้พรุ่งนี้ 23 ${dateInfo.thaiMonth} เวลา ${GOLDEN_SEND_WINDOW}`
      : `กดยิงจริงวันนี้ เวลา ${GOLDEN_SEND_WINDOW} (ช่วงเงินเดือนออก กำลังซื้อสูงสุดของเดือน)`,
    creativeTip:
      "ใช้ Rich Message 1 ภาพเดี่ยว 1040×1040 โชว์ราคาเหมา Bundle/B2B ชัดเจน + แนบลิงก์หน้าใบเสนอราคา B2B อัตโนมัติ",
    captions: [
      {
        label: "1) เวอร์ชันสั้นเปิดอ่านสูง (Bundle ครูประจำชั้น / เหมาคลัง / VIP)",
        targetTags: "seg_wpa, seg_gas, buy_tripwire, buy_bundle, vip_repeat",
        text: [
          "🔥 รอบเงินเดือนออก (23–27) — จัดชุดเหมาครั้งเดียว ใช้ได้ทุกเทอมครับ!",
          "",
          "ไม่ต้องซื้อแยกทีละชิ้น ครูอ้นมัดรวมตัวท็อปลดงานโรงเรียน 2 ชม. เหลือ 5 นาที:",
          "✅ แพ็กเหมาครูประจำชั้น All-in-One (เช็คชื่อ + ระเบียบ + ห้องเรียนสีขาว)",
          "✅ Boxset คู่มือครูยุค AI ครบ 5 เล่ม (เฉลี่ย 118฿/เล่ม)",
          "✅ VIP เว็บพอร์ต ว.PA + คู่มือจับมือทำ",
          "",
          "จ่ายขาดไม่มีรายเดือน ข้อมูลอยู่ใน Google Drive ของครูเอง 100%",
          "ดูแพ็กเหมาทั้งหมด + รับไฟล์อัตโนมัติใน 3 วินาที:",
          "👉 https://www.aiaon.tech/systems",
        ].join("\n"),
      },
      {
        label: "2) เวอร์ชัน Soft-Sell คุม Block Rate ต่ำ (B2B โรงเรียน <5,000฿ + AI OS)",
        targetTags: "seg_gas, seg_wpa, vip_repeat",
        text: [
          "🏫 แชร์ทริกจัดซื้อระบบโรงเรียนแบบเบิกง่าย ไม่ติด e-GP ครับ",
          "",
          "ตามเกณฑ์ กค 0405.4/ว 322 งบไม่เกิน 5,000฿ สามารถจัดซื้อวิธีเฉพาะเจาะจงได้ทันทีโดยไม่ต้องลงระบบ e-GP (ระบุเป็น ชุดสื่อดิจิทัลและวัสดุการศึกษา)",
          "",
          "ครูอ้นทำหน้าสร้างใบเสนอราคา + สเปกเอกสารเบิกงบอัตโนมัติไว้ให้เรียบร้อยครับ:",
          "• แพ็ก B2B-START (2,900฿) / B2B-PRO (4,900฿) — จองรถ แจ้งซ่อม เช็คชื่อ ห้องเรียนสีขาว",
          "• บริการติดตั้ง AI แอดมิน LINE OA ตอบแชต-ตรวจสลิป 24 ชม. (AI-Care เริ่ม 990฿/ด.)",
          "",
          "กดทดลองออกใบเสนอราคาฟรีได้เลยที่นี่ครับ:",
          "👉 https://www.aiaon.tech/systems",
          "(หากไม่สะดวกให้แจ้งเตือนข่าวสาร พิมพ์คำว่า งดรับโปรโมชัน ได้เลยครับ 🙏)",
        ].join("\n"),
      },
      {
        label: "3) เวอร์ชันผู้ปกครอง (Edu-Verse แก๊ง 6 แมว ไร้จอ 3–6 ขวบ)",
        targetTags: "seg_parent, buy_tripwire",
        text: [
          "🐱 บ้านไหนอยากลดจอมือถือลูกช่วงเย็น วันละ 15 นาทีแบบไม่ทะเลาะกันครับ?",
          "",
          "ชุดกิจกรรมไร้จอ \"แก๊ง 6 แมว\" (3–6 ขวบ) ใช้เพลง + นิทาน 2 ภาษานำอารมณ์ก่อนทำใบงานฝึกสมอง EF:",
          "✅ ปริ้น A4 ได้ หรือเปิดบน iPad ใช้นิ้วลาก + สแกน QR ฟังเพลงได้เลย",
          "✅ ชุดเตรียมพร้อมเข้า ป.1 (+เสียงจำลองสอบ 20 ข้อ) หรือ Boxset ครบ 6 ชุด",
          "",
          "ลองดูตัวอย่างฟรีกับลูกก่อนตัดสินใจได้ที่นี่ครับ:",
          "👉 https://www.aiaon.tech/edu",
        ].join("\n"),
      },
    ],
  };
}

// ── Build Telegram HTML Messages (2 Clean Messages for 1-Tap Copy) ──────────
function buildMessages(config, dateInfo) {
  const modeCol = config.isMid ? "mid" : "end";
  const includeTags = CHAT_TAGS_CATALOG.filter((t) => t[modeCol] === "INCLUDE");
  const optionalTags = CHAT_TAGS_CATALOG.filter((t) => t[modeCol] === "OPTIONAL");
  const excludeTags = CHAT_TAGS_CATALOG.filter((t) => t[modeCol] === "EXCLUDE");

  // Message 1: Executive Brief + Quota Checklist + 10 Chat Tags Table + 1-Click Link
  const m1 = [];
  m1.push(`💸 <b>AiAon Payday Smart-Broadcast Engine</b>`);
  m1.push(`${escapeHtml(config.badge)}`);
  m1.push(`📅 <b>${escapeHtml(dateInfo.thaiDate)}</b> | หน้าต่างทอง: <b>${escapeHtml(config.windowLabel)}</b>`);
  m1.push(`━━━━━━━━━━━━━━━━━━`);
  m1.push(`🎯 <b>รอบนี้:</b> ${escapeHtml(config.title)}`);
  m1.push(`🔥 <b>โฟกัสสินค้า:</b> ${escapeHtml(config.focusLabel)}`);
  m1.push(`⏰ <b>เวลายิงทองคำ:</b> ${escapeHtml(config.actionTiming)}`);
  m1.push(`💰 <b>เป้า Q1 Base:</b> ${Q1_BASE_TARGET_THB.toLocaleString("en-US")}฿ (ยิงเฉพาะ 2 หน้าต่างทอง 14–16 &amp; 23–27)`);
  m1.push(``);

  m1.push(`<b>🛡️ เช็กลิสต์คุมโควตา LINE OA (<code>${escapeHtml(LINE_OA_ID)}</code>)</b>`);
  m1.push(`• ⛔ <b>Exclude Tag:</b> <code>mkt_optout</code> <b>ทุกครั้ง 100%</b> (กันโดนบล็อก + ผิด PDPA)`);
  m1.push(`• 📊 <b>เพดาน Broadcast:</b> คุมไม่เกิน <b>${LINE_BROADCAST_QUOTA_MONTHLY.toLocaleString("en-US")} msg/เดือน</b> (แพ็ก Basic 1,280฿/ด. ซื้อผ่านเว็บ ห้ามผ่าน iOS)`);
  m1.push(`• 🤖 <b>กฎ Reply API (เริ่ม 1 ก.พ. 2570):</b> จำกัด <b>${LINE_REPLY_API_QUOTA_FEB_2570.toLocaleString("en-US")} msg/เดือน</b> → คำถามซ้ำให้ไปที่ 4 Auto-Response ฟรี (<code>รับของขวัญV2</code>, <code>EXAMLOCK</code>, <code>งดรับโปรโมชัน</code>, <code>เมนู</code>)`);
  m1.push(`• 🖼️ <b>Creative Tip:</b> ${escapeHtml(config.creativeTip)}`);
  m1.push(``);

  m1.push(`<b>🏷️ ตาราง 10 Chat Tags แนะนำสำหรับรอบนี้</b>`);
  m1.push(`✅ <b>เลือกยิง (INCLUDE — ${includeTags.length} แท็ก):</b>`);
  for (const t of includeTags) {
    m1.push(`  • <code>${escapeHtml(t.tag)}</code> — ${escapeHtml(t.group)}`);
  }
  m1.push(`🟡 <b>เสริมตามงบโควตา (OPTIONAL — ${optionalTags.length} แท็ก):</b>`);
  for (const t of optionalTags) {
    m1.push(`  • <code>${escapeHtml(t.tag)}</code> — ${escapeHtml(t.group)}`);
  }
  m1.push(`⛔ <b>ห้ามยิงเด็ดขาด (EXCLUDE — ${excludeTags.length} แท็ก):</b>`);
  for (const t of excludeTags) {
    m1.push(`  • <code>${escapeHtml(t.tag)}</code> — ${escapeHtml(t.group)}`);
  }
  m1.push(`━━━━━━━━━━━━━━━━━━`);
  m1.push(`🔗 <b>เปิด LINE OA Manager 1 คลิก:</b> <a href="${LINE_MANAGER_URL}">manager.line.biz</a>`);
  m1.push(`<i>(โพย 3 แคปชันพร้อมกด Copy อยู่ในข้อความถัดไป 👇)</i>`);

  // Message 2: 3 Copy-Ready Broadcast Captions (<pre> enables 1-tap copy in Telegram)
  const m2 = [];
  m2.push(`📋 <b>โพย 3 แคปชันพร้อม Copy — ${escapeHtml(config.windowLabel)}</b>`);
  m2.push(`⏰ <b>แนะนำยิงเวลา:</b> ${escapeHtml(GOLDEN_SEND_WINDOW)} | ⛔ <b>อย่าลืม Exclude <code>mkt_optout</code></b>`);
  m2.push(`<i>(แตะที่กล่องข้อความเพื่อ Copy ไปวางใน manager.line.biz ได้ทันที)</i>`);
  m2.push(``);

  for (const cap of config.captions) {
    m2.push(`<b>${escapeHtml(cap.label)}</b>`);
    m2.push(`🏷️ แท็กแนะนำ: <code>${escapeHtml(cap.targetTags)}</code>`);
    m2.push(`<pre>${escapeHtml(cap.text)}</pre>`);
    m2.push(``);
  }

  m2.push(`🚀 <b>เปิดหน้ายิง Broadcast:</b> <a href="${LINE_MANAGER_URL}">${LINE_MANAGER_URL}</a>`);

  return [m1.join("\n"), m2.join("\n")];
}

// ── Telegram Delivery with 3x Retry ─────────────────────────────────────────
async function sendTelegramChunk(html, idx, total) {
  if (DRY_RUN || !TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    const label = DRY_RUN
      ? `🧪 [DRY-RUN] Preview Telegram Message (${idx}/${total}) [len=${html.length}]:`
      : `ℹ️ Missing TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID — Console Preview (${idx}/${total}):`;
    console.log(`\n${label}`);
    console.log("─".repeat(60));
    console.log(
      html
        .replace(/<a href="([^"]+)">([^<]+)<\/a>/g, "$2 ($1)")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
    );
    console.log("─".repeat(60));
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
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        console.log(
          `✅ ส่ง Payday Smart-Broadcast (${idx}/${total}) เข้า Telegram สำเร็จ (รอบที่ ${attempt})`
        );
        return;
      }
      lastErr = `HTTP ${res.status}: ${body.description || JSON.stringify(body)}`;
    } catch (err) {
      lastErr = err?.message || String(err);
    } finally {
      clearTimeout(timer);
    }
    console.warn(`⚠️ Telegram attempt ${attempt}/3 failed (${idx}/${total}): ${lastErr}`);
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw new Error(`Telegram delivery failed after 3 retries (${idx}/${total}): ${lastErr}`);
}

// ── Main ────────────────────────────────────────────────────────────────────
async function main() {
  const dateInfo = getBangkokDateInfo(0);
  const cycleKey = resolveCycle(dateInfo.day);

  console.log(
    `💸 Payday Smart-Broadcast Engine | ICT Date: ${dateInfo.thaiDate} (day=${dateInfo.day}) | input=${RAW_CYCLE_INPUT} | force=${FORCE_SEND} | dryRun=${DRY_RUN}`
  );

  if (!cycleKey) {
    console.log(
      `⏭️ วันนี้วันที่ ${dateInfo.day} ไม่ตรงรอบแจ้งเตือน (13, 14, 22, 23) — ข้ามการส่ง (ใช้ --force หรือ --cycle=mid_pre|mid_dday|end_pre|end_dday เพื่อทดสอบ)`
    );
    return;
  }

  const config = getCycleConfig(cycleKey, dateInfo);
  const messages = buildMessages(config, dateInfo);

  // Safety check against Telegram 4096 char limit
  for (let i = 0; i < messages.length; i++) {
    if (messages[i].length > 4096) {
      throw new Error(
        `Message ${i + 1} exceeds Telegram 4096-char limit (${messages[i].length} chars)`
      );
    }
    await sendTelegramChunk(messages[i], i + 1, messages.length);
  }
}

main().catch((err) => {
  console.error("❌ Fatal Error:", err);
  process.exit(1);
});
