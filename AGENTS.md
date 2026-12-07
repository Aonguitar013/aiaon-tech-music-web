<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# 🌐 AiAon Web Production Repo Guardrails (`www.aiaon.tech`)

> **ผู้สร้าง/เจ้าของระบบ:** นายจิรวัฒน์ เดชเส้ง (ครูอ้น / iAon) | **เว็บไซต์ทางการ:** `https://www.aiaon.tech`
> **Web HQ (Workspace หลักแนะนำสำหรับเปิดแชท):** [`05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS`](file:///c:/Users/ACER/OneDrive/WORK_SPACE/02_TECH/05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS)

---

## 🔒 1. กฎเหล็กความปลอดภัย & ล็อกสาขา Git (STRICT GIT LOCK)
1. **Git Branch Lock:** ทำงาน Commit และ Push **เฉพาะบนกิ่ง `feat/brand-v2-warm-editorial` เท่านั้น** — **ห้ามแตะ สลับ หรือ Merge ขึ้น `main` โดยเด็ดขาด** จนกว่าครูอ้นจะสั่งอนุมัติอย่างเป็นทางการ
2. **Brand Bible V2.0 (Warm Premium Editorial):** พื้นหลัง `#FAF8F5` / `#FFFDF7`, การ์ดขาว `#FFFFFF` ขอบ `#E2E8F0`, ตัวหนังสือเข้ม `#0F172A`, **ห้าม Dark Cyberpunk / Neon Glow / กล่องดำ / `font-mono` บนภาษาไทย**
3. **Quality Gate ก่อน Push:** ต้องผ่าน `npx tsc --noEmit` + `npm run build` (0 Errors) + `0px` Horizontal Overflow บนจอ `390px`
4. **Zero Hardcoded Secrets & PDPA:** ห้ามฮาร์ดโค้ด Token/API Key และห้ามเปิดเผยข้อมูลส่วนบุคคล

---

## 🧭 2. ระบบคัดแยกห้องแชทอัตโนมัติ (Smart Chat Router — 2026-12-07)
โฟลเดอร์ `C:\iAonDev2026` อยู่นอก `WORK_SPACE` หากครูอ้นเปิดแชทตรงที่นี่ ให้วิเคราะห์และแนะนำห้องแชทที่เหมาะสมเสมอ:
- **งานโค้ด/UI/UX/CRO/API/Supabase เว็บหลัก** ➔ [`06_พัฒนาเว็บและระบบ_WEB_DEV`](file:///c:/Users/ACER/OneDrive/WORK_SPACE/02_TECH/05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS/06_พัฒนาเว็บและระบบ_WEB_DEV) *(แนะนำ **Claude Sonnet 5.5** หรือ **Claude Opus 5.5**)*
- **งานเพิ่มสินค้าใหม่/ราคา/Copy หน้าขาย/PDF** ➔ [`07_สินค้าและเนื้อหาหน้าเว็บ_PRODUCTS_CONTENT`](file:///c:/Users/ACER/OneDrive/WORK_SPACE/02_TECH/05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS/07_สินค้าและเนื้อหาหน้าเว็บ_PRODUCTS_CONTENT) *(แนะนำ **Gemini 4 Carbon** หรือ **Gemini 4 Neon**)*
- **งานการตลาดเว็บหลัก/สคริปต์คลิป/LINE OA `@deu6776s`** ➔ [`08_การตลาดและคอนเทนต์เว็บ_MARKETING`](file:///c:/Users/ACER/OneDrive/WORK_SPACE/02_TECH/05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS/08_การตลาดและคอนเทนต์เว็บ_MARKETING) *(แนะนำ **Gemini 4 Carbon** หรือ **Gemini 4 Hydrogen**)*
- **งานเฉพาะทาง KruRank (`/krurank`)** ➔ [`04_โรงงานเว็บแอปและข้อสอบ_KRURANK_AI_AIAON_TECH`](file:///c:/Users/ACER/OneDrive/WORK_SPACE/02_TECH/09_โรงงานผลิตดิจิทัล_DIGITAL_FACTORIES/04_โรงงานเว็บแอปและข้อสอบ_KRURANK_AI_AIAON_TECH) (แยกห้องข้อสอบ / โค้ด / การตลาด)
- **งานวางแผนภาพรวมทั้งเว็บ** ➔ [`05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS`](file:///c:/Users/ACER/OneDrive/WORK_SPACE/02_TECH/05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS) *(แนะนำ **Gemini 4 Neon** หรือ **Orchestrator Gemini 4 Neon High**)*

*(ถ้าครูอ้นอยากให้ทำต่อในแชทนี้เลยก็ดำเนินการได้ทันที แล้วซิงค์สรุปงาน+Commit Hash กลับไปที่ [`05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS/MEMORY.md`](file:///c:/Users/ACER/OneDrive/WORK_SPACE/02_TECH/05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS/MEMORY.md) เสมอ)*

---

## 🔄 3. กฎเตือน Context Window บวม & ส่งต่อแชทใหม่ (Context Bloat Guard — 100%)
- เมื่อ **Context Window แตะ 75%–80%** หรือจบภารกิจใหญ่หนึ่งรอบ หรือครูอ้นเปลี่ยนเรื่องข้ามฝ่าย:
  1. **สะกิดเตือนทันที** ให้เปิดแชทใหม่เพื่อรักษาความเร็ว ความแม่นยำ และประหยัดโควตา
  2. **บันทึกสรุปสถานะและ Commit ล่าสุด** ลง [`05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS/MEMORY.md`](file:///c:/Users/ACER/OneDrive/WORK_SPACE/02_TECH/05_ไฟล์เว็บไซต์และแบรนด์_WEBSITE_ASSETS/MEMORY.md) ก่อนจบเทิร์น
  3. **สร้างกล่อง ` ```text ... ``` ` 1-Click Handoff Prompt** สรุปสิ่งที่ทำเสร็จแล้ว + ไฟล์/Commit หลัก + งานที่ต้องทำต่อ + ระบุโมเดล AI แนะนำ ให้ครูอ้นกด Copy ไปเปิดแชทใหม่ได้ทันที
