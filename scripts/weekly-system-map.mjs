#!/usr/bin/env node
/**
 * 🗺️ AiAon Tech — Weekly System & Account Map Refresher (Every Sunday 08:00 ICT)
 * Sends a clean, password-free cheat sheet of all cloud infrastructure & accounts
 * powering www.aiaon.tech to Kru Aon's Telegram (@AiAonhub_bot).
 *
 * Zero Hardcoded Secrets: reads TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID from env.
 */

import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || "").trim();

const thaiNow = new Date().toLocaleString("th-TH", {
  timeZone: "Asia/Bangkok",
  dateStyle: "medium",
  timeStyle: "short",
});

const messageHtml = [
  `🗺️ <b>โพยทบทวนความจำ: แผนที่ระบบห้าง aiaon.tech</b>`,
  `🗓️ รอบประจำสัปดาห์: ${thaiNow} น.`,
  `📧 อีเมลหลักที่ใช้สมัครเกือบทั้งหมด: <code>aonhangover@gmail.com</code>`,
  ``,
  `<b>1) GitHub (บัญชี Aonguitar013)</b>`,
  `• หน้าที่: โกดังเก็บโค้ดเว็บทั้งห้าง + รัน "ผู้จัดการห้างตรวจเว็บตี 5" และโพยนี้ทุกวันอาทิตย์ (GitHub Actions)`,
  `• แพ็กเกจ: <b>ฟรี</b> | เมล: <code>aonhangover@gmail.com</code>`,
  ``,
  `<b>2) Vercel (โปรเจกต์ aiaon-tech-music-web)</b>`,
  `• หน้าที่: โฮสต์เปิดหน้าร้าน <code>www.aiaon.tech</code> + ครบ 11 สนามสอบ + API Webhook ตลอด 24 ชม.`,
  `• แพ็กเกจ: <b>ฟรี (Hobby)</b> | เมล: <code>aonhangover@gmail.com</code>`,
  ``,
  `<b>3) Supabase (aiaon-tech-platform Gravity)</b>`,
  `• หน้าที่: ฐานข้อมูลหลังบ้าน (เก็บรายชื่อผู้ซ้อม 11 สนาม, คะแนน, สิทธิ์ Pro, ตารางกันสลิปซ้ำ <code>used_slip_refs</code>)`,
  `• แพ็กเกจ: <b>ฟรี</b> | เมล: <code>aonhangover@gmail.com</code>`,
  ``,
  `<b>4) Render (Workspace: shool → aiaon-tech-music-web)</b>`,
  `• หน้าที่: รันบอท Poller 24 ชม. คอยดูดแชต Facebook/IG และคอมเมนต์ YouTube ส่งให้ AI ตอบขาย/ตรวจสลิป`,
  `• แพ็กเกจ: <b>ฟรี 750 ชม./เดือน</b> (เหลือ Service เดียวแล้ว รันฟรีได้ครบเดือนไม่โดนตัด)`,
  `• เมล: <code>aonhangover@gmail.com</code>`,
  ``,
  `<b>5) LINE Developers & LINE OA (@deu6776s)</b>`,
  `• หน้าที่: หน้าร้านรับแชตลูกค้า + บอทตอบขาย/รับสลิปอัตโนมัติ + ระบบ LINE Login เข้าสนามสอบ`,
  `• แพ็กเกจ: <b>ฟรี</b> | เมล: <code>aonhangover@gmail.com</code>`,
  ``,
  `<b>6) SlipOK (แคชเชียร์ตรวจสลิป)</b>`,
  `• หน้าที่: ตรวจสลิปโอนเงินตรงธนาคารแห่งประเทศไทย (กันสลิปปลอม/สลิปซ้ำ 100%)`,
  `• แพ็กเกจ: <b>เติมเครดิตตามใช้งาน</b> (เช็กโควต้าคงเหลือได้ในรายงานตี 5 ทุกเช้า)`,
  `• เมล: <code>aonhangover@gmail.com</code>`,
  ``,
  `<b>7) Google AI Studio (Gemini API Key)</b>`,
  `• หน้าที่: สมอง AI ช่วยตอบแชตลูกค้า 24 ชม. + ปุ่ม "ถาม AI ติวเตอร์" ใน 11 สนามสอบ`,
  `• แพ็กเกจ: <b>API Key</b> | เมล: <code>aonhangover@gmail.com</code>`,
  ``,
  `<b>8) โดเมน aiaon.tech & Telegram (@AiAonhub_bot)</b>`,
  `• โดเมนหลัก <code>aiaon.tech</code>: ต่ออายุรายปี (~960฿ ทุก 18 ม.ค.) | เมล: <code>aonhangover@gmail.com</code>`,
  `• Telegram <code>@AiAonhub_bot</code>: มือถือสั่งการ & รับใบรายงานผู้จัดการห้างตี 5 ทุกวัน (ฟรี)`,
  ``,
  `📌 <i>ทิป: กดค้างที่ข้อความนี้แล้วเลือก "ปักหมุด (Pin)" ไว้บนสุดได้เลยครับ! (ไม่มีรหัสผ่านหรือ Key ลับในโพยนี้ ปลอดภัย 100%)</i>`,
].join("\n");

async function sendTelegramWithRetry(html) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log("ℹ️ ไม่พบ TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID — แสดงข้อความบน Console แทน:\n");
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
        console.log(`✅ ส่งโพยทบทวนความจำระบบเข้า Telegram สำเร็จ! (รอบที่ ${attempt})`);
        return;
      }
      lastErr = `HTTP ${res.status}: ${await res.text().catch(() => "")}`;
    } catch (err) {
      clearTimeout(timer);
      lastErr = String(err?.message || err);
    }
    if (attempt < 3) {
      console.log(`⏳ รอบที่ ${attempt} ไม่สำเร็จ (${lastErr}) — ลองใหม่ใน 3 วินาที...`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw new Error(`ส่ง Telegram ไม่สำเร็จหลังลองครบ 3 รอบ: ${lastErr}`);
}

sendTelegramWithRetry(messageHtml).catch((err) => {
  console.error("💥 Error:", err.message);
  process.exit(1);
});
