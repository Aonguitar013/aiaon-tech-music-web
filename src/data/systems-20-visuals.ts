import type { System20Group } from "@/data/systems-20-catalog";

export interface SystemVisualSlide {
  src: string;
  label: string;
  caption?: string;
  mobileSrc?: string;
  mobileLabel?: string;
}

export const SYSTEM_VISUALS_MAP: Record<string, SystemVisualSlide[]> = {
  // =========================================================
  // TRACK 1: SCHOOL PRO SYSTEMS (7 Systems — 16 Verified Images)
  // =========================================================
  "SCH-WPA-01": [
    {
      src: "/images/systems/SCH-WPA-01-hero.jpg",
      label: "สไลด์ประเมิน ว.PA 12 หน้า",
      caption:
        "เปิดนำเสนอบนเบราว์เซอร์ได้ทุกเครื่อง ฟอนต์ไม่เพี้ยน มีสคริปต์พูด นาฬิกาจับเวลา และส่งออก PDF 16:9 ในคลิกเดียว",
    },
  ],
  "SCH-GEAR-01": [
    {
      src: "/images/systems/SCH-GEAR-01-hero.jpg",
      label: "ทะเบียน & ยืม-คืนอุปกรณ์ห้องซ้อม",
      caption:
        "เช็กสถานะว่าง/ยืมอยู่/ส่งซ่อมแบบเรียลไทม์ พร้อมระบบตะกร้ายืม-คืนหลายชิ้นและสแกน QR Code",
      mobileSrc: "/images/systems/SCH-GEAR-01-mobile.jpg",
      mobileLabel: "ยืม-คืนผ่านมือถือหน้าห้องซ้อม",
    },
  ],
  "SCH-MQUEST-01": [
    {
      src: "/images/systems/SCH-MQUEST-01-hero.jpg",
      label: "1. ภารกิจพิชิตดนตรี (Music Quest)",
      caption:
        "ระบบเก็บคะแนนรายด่าน 6 ภารกิจ ล็อกอินด้วยรหัสนักเรียน ซิงก์ Google Sheets อัตโนมัติ",
      mobileSrc: "/images/systems/SCH-MQUEST-01-mobile.jpg",
      mobileLabel: "มุมมองนักเรียนบนมือถือ",
    },
    {
      src: "/images/systems/SCH-MQUEST-01-2.jpg",
      label: "2. ระบบจองคิวสอบร้อง & ให้คะแนนสด",
      caption:
        "ดึงคิวจาก Google Form 40 ช่อง พร้อมจอเวที On-Air ฝัง YouTube Backing Track และหน้าให้คะแนนสดบน iPad",
    },
  ],
  "SCH-HUB-01": [
    {
      src: "/images/systems/SCH-HUB-01-hero.jpg",
      label: "1. ศูนย์รวมภารกิจ 6 ฝ่าย (Task Hub)",
      caption:
        "ติดตามงานโรงเรียนครบทุกฝ่าย แยกหมวด ค้นหาไว และส่งออก JSON สำรองข้อมูลได้ทันที",
    },
    {
      src: "/images/systems/SCH-HUB-01-2.jpg",
      label: "2. คลังความรู้ & สื่อการสอน",
      caption:
        "จัดหมวดหมู่คลังสื่อการสอน ใบงาน และโพสต์ที่เซฟจาก Facebook ค้นหาและเปิดแหล่งต้นทางได้ในคลิกเดียว",
    },
    {
      src: "/images/systems/SCH-HUB-01-3.jpg",
      label: "3. วิดเจ็ตหน้าแรก Google Sites",
      caption:
        "ฝังลง Google Sites โรงเรียนได้ทันที แสดง 4 เสาหลักงานครูและสถานะแฟ้ม ว.PA 15 ตัวชี้วัด",
    },
  ],
  "SCH-FLEET-01": [
    {
      src: "/images/systems/SCH-FLEET-01-hero.jpg",
      label: "1. ระบบจองรถราชการ",
      caption: "หน้าฟอร์มจองรถราชการออนไลน์ เช็กสถานะรถว่างแบบเรียลไทม์ผ่าน Google Calendar",
      mobileSrc: "/images/systems/SCH-FLEET-01-mobile.jpg",
      mobileLabel: "หน้าจอมือถือแจ้งซ่อม QR & แม่บ้าน",
    },
    {
      src: "/images/systems/SCH-FLEET-01-2.jpg",
      label: "2. แจ้งซ่อม QR & แม่บ้าน",
      caption:
        "ศูนย์บริการอาคารสถานที่ แยกตามอาคาร ติดตามความคืบหน้าและประเมินความพึงพอใจ CSAT",
      mobileSrc: "/images/systems/SCH-FLEET-01-mobile.jpg",
      mobileLabel: "หน้าจอมือถือช่าง & แม่บ้าน",
    },
    {
      src: "/images/systems/SCH-FLEET-01-3.jpg",
      label: "3. บันทึกเลขไมล์ & คิว Telegram",
      caption:
        "ดึงคิวงานจาก Telegram เติมฟอร์มอัตโนมัติ เช็กเลขไมล์ล่าสุด และออกรายงาน PDF รายเดือน",
    },
  ],
  "SCH-TEACH-01": [
    {
      src: "/images/systems/SCH-TEACH-01-hero.jpg",
      label: "พอร์ทัลคุมการสอน 20 คาบ",
      caption:
        "รวมแผนการสอน ตัวชี้วัด สไลด์ และปุ่มเปิดเว็บเช็คชื่อ QR ประจำห้องเรียนในหน้าเดียว",
      mobileSrc: "/images/systems/SCH-TEACH-01-mobile.jpg",
      mobileLabel: "หน้านักเรียนสแกน QR เช็คชื่อ",
    },
  ],
  "SCH-SNOTE-01": [
    {
      src: "/images/systems/SCH-SNOTE-01-hero.jpg",
      label: "ชีตสรุปลายมือสมุดสันห่วง A4",
      caption:
        "สร้างชีตสรุปบทเรียนลายมือฟอนต์ไทยสวยคมชัดระดับโรงพิมพ์ พร้อมส่งออก PDF แจกนักเรียนหรือทำอีบุ๊กขาย",
    },
  ],
  "SCH-EXAMLOCK-01": [
    {
      src: "/images/systems/SCH-EXAMLOCK-01-hero.jpg",
      label: "ห้องสอบ OMR 2B ป้องกันสลับหน้าจอ",
      caption:
        "กระดาษคำตอบฝนวงกลม 2B สุ่มข้อ+สุ่มช้อยส์รายบุคคล พร้อม Focus Guard ตรวจจับสลับแท็บ, บล็อก Android Split-Screen และปลดล็อกด้วย PIN ครู",
      mobileSrc: "/images/systems/SCH-EXAMLOCK-01-mobile.jpg",
      mobileLabel: "หน้าสอบบนมือถือนักเรียน (Anti-Cheat)",
    },
  ],

  // =========================================================
  // TRACK 2: AI AGENTS, BOTS & PERSONAL OS (7 Systems — 11 Verified Images)
  // =========================================================
  "AIOS-VALLEY-01": [
    {
      src: "/images/systems/AIOS-VALLEY-01-hero.jpg",
      label: "Life Valley Gamification Dashboard",
      caption:
        "แดชบอร์ดเปลี่ยนกิจวัตรและเป้าหมาย 90 วันเป็นเกมเก็บเลเวล XP, Streak และภารกิจดื่มน้ำแบบ Real-time",
      mobileSrc: "/images/systems/AIOS-VALLEY-01-mobile.jpg",
      mobileLabel: "Mobile Daily Quests & XP",
    },
  ],
  "AUTO-CMD-01": [
    {
      src: "/images/systems/AUTO-CMD-01-hero.jpg",
      label: "Digital Factory Command Center",
      caption:
        "ศูนย์บัญชาการคุม 4 โรงงานดิจิทัลพร้อมเช็กลิสต์ล็อตผลิตประจำเดือนและระบบ Import/Export JSON ในหน้าเดียว",
    },
  ],
  "AIOS-TGCHK-01": [
    {
      src: "/images/systems/AIOS-TGCHK-01-hero.jpg",
      label: "Telegram Freedom & Finance Checklist Bot",
      caption:
        "บอทเช็กลิสต์วินัยและเป้าหมายออมเงินบน Telegram แตะสลับสถานะ [⬜]↔[✅] ผ่าน Inline Keyboard แบบ Real-time",
      mobileSrc: "/images/systems/AIOS-TGCHK-01-mobile.jpg",
      mobileLabel: "Mobile Telegram Inline Card",
    },
  ],
  "AIOS-TGCOP-01": [
    {
      src: "/images/systems/AIOS-TGCOP-01-hero.jpg",
      label: "Telegram 2-Way AI Copilot Suite (4 บอทในแพ็กเดียว)",
      caption:
        "เลขา AI ส่วนตัว 24/7 รันฟรีบน Google Apps Script รองรับเสียงพูด (Voice Note) เชื่อมตรง Sheets, Calendar และ Second Brain",
      mobileSrc: "/images/systems/AIOS-TGCOP-01-mobile.jpg",
      mobileLabel: "Mobile 2-Way Voice & Bill Card",
    },
  ],
  "AIOS-MEM3-01": [
    {
      src: "/images/systems/AIOS-MEM3-01-hero.jpg",
      label: "Living Workspace Folder Atlas (AI Chief of Staff)",
      caption:
        "แผนที่ความจำ 3 ชั้นและสารบัญโฟลเดอร์งานอัตโนมัติ (DNA Cards) ค้นหาและซิงก์บริบทให้ AI เข้าใจงานทุกโปรเจกต์ทันที",
    },
  ],
  "AIOS-RADAR-01": [
    {
      src: "/images/systems/AIOS-RADAR-01-hero.jpg",
      label: "YouTube AI Radar + Daily Web Watchdog 24/7",
      caption:
        "ชุดเรดาร์ Python ไร้ Dependency (0 pip install): เฝ้าเว็บ 17 จุด + ดึงคลิป AI ฟรี RSS + แจ้งเตือนเข้า Telegram อัตโนมัติ",
      mobileSrc: "/images/systems/AIOS-RADAR-01-mobile.jpg",
      mobileLabel: "Mobile Telegram Alert & Radar",
    },
  ],
  "AIOS-SYNC-01": [
    {
      src: "/images/systems/AIOS-SYNC-01-hero.jpg",
      label: "Multi-Device AI Workspace Sync & Sidebar Organizer",
      caption:
        "ระบบสแกนแชตที่ยังไม่ลง MEMORY.md และจัดระเบียบแถบข้างข้ามเครื่อง PC / Laptop แบบ Config-Only Safe Sync",
    },
  ],

  // =========================================================
  // TRACK 3: E-COMMERCE, CREATIVE & PRO ENGINES (6 Systems — 10 Verified Images)
  // =========================================================
  "DEV-CSS3D-01": [
    {
      src: "/images/systems/DEV-CSS3D-01-hero.jpg",
      label: "1. Pure CSS 3D Showcase (Zero WebGL)",
      caption:
        "คลังโมเดลสินค้า 3D แบบ Pure CSS ไม่พึ่ง Three.js โหลดไว 60fps พร้อมปุ่ม Desktop LINE Fallback Modal",
    },
    {
      src: "/images/systems/DEV-CSS3D-01-2.jpg",
      label: "2. ครบทั้ง 8 โมเดล 3D พร้อมโค้ด",
      caption:
        "ครบ 8 โมเดลระดับพรีเมียม (CyberVault, Book3D, DVD, Vinyl, GoldenTicket, Blueprint, Orb, HoloCard)",
    },
  ],
  "PRO-LINEW-01": [
    {
      src: "/images/systems/PRO-LINEW-01-hero.jpg",
      label: "พอร์ทัลเฝ้าดูกลุ่ม LINE & คัดกรองงานด่วน",
      caption:
        "โหมด Read-Only 100% ดักจับเรื่องด่วน/ประกาศสำคัญ กรองสติกเกอร์ทิ้งอัตโนมัติ พร้อมปุ่มเพิ่มลง Google Calendar",
      mobileSrc: "/images/systems/PRO-LINEW-01-mobile.jpg",
      mobileLabel: "มุมมองมือถือ — แดชบอร์ดแจ้งเตือนด่วน",
    },
  ],
  "PRO-SUNO-01": [
    {
      src: "/images/systems/PRO-SUNO-01-hero.jpg",
      label: "Playwright Batch Music Queue & Telemetry",
      caption:
        "รันคิวสร้างเพลง Suno อัตโนมัติจาก songs.json/CSV กรอกครบทุกช่อง มีโหมด Safe Confirm + Bonus F12 Floating Panel",
    },
  ],
  "PRO-VID-01": [
    {
      src: "/images/systems/PRO-VID-01-hero.jpg",
      label: "MV Studio Pipeline (HarfBuzz + FFmpeg)",
      caption:
        "เรนเดอร์ MV 16:9 + Shorts 9:16 + ทีเซอร์ฮุค 15 วิ ซับไทย HarfBuzz ไร้สระลอย ปาดสีคาราโอเกะ และ Master -14 LUFS",
    },
  ],
  "PRO-OMNI-01": [
    {
      src: "/images/systems/PRO-OMNI-01-hero.jpg",
      label: "สถาปัตยกรรมขาย AI 24/7 + SlipOK 5 ชั้น",
      caption:
        "เฝ้าแชตทุกแพลตฟอร์ม 24 ชม. ตรวจสลิปตรงธนาคาร 5 ชั้น ล็อก trans_ref ใน Supabase และส่งลิงก์ HMAC-SHA256 ใน 3 วิ",
      mobileSrc: "/images/systems/PRO-OMNI-01-mobile.jpg",
      mobileLabel: "มุมมองมือถือ — LINE OA + ตรวจสลิป 5 ชั้น",
    },
  ],
  "PRO-QUANT-01": [
    {
      src: "/images/systems/PRO-QUANT-01-hero.jpg",
      label: "Quantitative Analytics & Paper-Trading Ledger",
      caption:
        "แดชบอร์ดจำลองพอร์ตเสมือน (Paper-Trading / Backtest) แสดง KPI, ROI, Win Rate และ Strategy Node รายแมตช์",
      mobileSrc: "/images/systems/PRO-QUANT-01-mobile.jpg",
      mobileLabel: "มุมมองมือถือ — KPI & ตารางจำลองพอร์ต",
    },
  ],
};

export function getSystemHeroVisual(sku: string): {
  src: string;
  hasMobile: boolean;
  slideCount: number;
} | null {
  const slides = SYSTEM_VISUALS_MAP[sku.toUpperCase()];
  if (!slides || slides.length === 0) return null;
  return {
    src: slides[0].src,
    hasMobile: slides.some((s) => Boolean(s.mobileSrc)),
    slideCount: slides.length,
  };
}

export interface CategoryVisualDNA {
  group: System20Group;
  shortLabel: string;
  badgeCls: string;
  badgeIconCls: string;
  accentTextCls: string;
  highlightIconBgCls: string;
  highlightIconCls: string;
  cardHoverBorderCls: string;
  primaryBtnCls: string;
  primaryBtnIconCls: string;
  frameHeaderCls: string;
  frameUrlIconCls: string;
  frameStatusBadgeCls: string;
  frameStatusLabel: string;
  hubFilterActiveCls: string;
  skuBadgeCls: string;
  trustPoints: string[];
}

export const CATEGORY_VISUAL_DNA: Record<System20Group, CategoryVisualDNA> = {
  school: {
    group: "school",
    shortLabel: "ระบบโรงเรียน & การสอน",
    badgeCls: "border border-blue-200/80 bg-blue-50 text-blue-800",
    badgeIconCls: "text-blue-600",
    accentTextCls: "text-blue-700",
    highlightIconBgCls: "bg-blue-50 text-blue-700",
    highlightIconCls: "text-blue-600",
    cardHoverBorderCls: "hover:border-blue-300",
    primaryBtnCls: "bg-blue-700 text-white hover:bg-blue-800",
    primaryBtnIconCls: "text-cyan-300",
    frameHeaderCls: "border-b border-blue-100 bg-blue-50/50",
    frameUrlIconCls: "text-blue-600",
    frameStatusBadgeCls: "border border-emerald-200 bg-emerald-50 text-emerald-700",
    frameStatusLabel: "ใช้จริงในโรงเรียน",
    hubFilterActiveCls: "border-blue-600 bg-blue-600 text-white",
    skuBadgeCls: "border-blue-200 bg-blue-50 text-blue-800",
    trustPoints: [
      "รันฟรีบน Google Workspace 0฿/เดือน",
      "ออกใบเสร็จ/ใบเสนอราคาเบิกงบโรงเรียนได้",
      "มีคู่มือไทย 2 นาที + Demo Data ครบ",
    ],
  },
  "ai-os": {
    group: "ai-os",
    shortLabel: "AI Agents & Personal OS",
    badgeCls: "border border-indigo-200/80 bg-indigo-50 text-indigo-800",
    badgeIconCls: "text-indigo-600",
    accentTextCls: "text-indigo-700",
    highlightIconBgCls: "bg-indigo-50 text-indigo-700",
    highlightIconCls: "text-teal-600",
    cardHoverBorderCls: "hover:border-indigo-300",
    primaryBtnCls: "bg-indigo-700 text-white hover:bg-indigo-800",
    primaryBtnIconCls: "text-teal-300",
    frameHeaderCls: "border-b border-indigo-100 bg-indigo-50/40",
    frameUrlIconCls: "text-indigo-600",
    frameStatusBadgeCls: "border border-teal-200 bg-teal-50 text-teal-700",
    frameStatusLabel: "AI ทำงานแทน 24 ชม.",
    hubFilterActiveCls: "border-indigo-600 bg-indigo-600 text-white",
    skuBadgeCls: "border-indigo-200 bg-indigo-50 text-indigo-800",
    trustPoints: [
      "สั่งงานผ่านมือถือ / Telegram 2 ทาง 24 ชม.",
      "รันฟรีบน Cloud / Local ไม่มีค่ารายเดือน",
      "ซอร์สโค้ดเปิด 100% ปรับแต่งต่อยอดได้ไม่จำกัด",
    ],
  },
  automation: {
    group: "automation",
    shortLabel: "E-Commerce & Pro Engines",
    badgeCls: "border border-amber-300/80 bg-amber-50 text-amber-900",
    badgeIconCls: "text-amber-600",
    accentTextCls: "text-amber-800",
    highlightIconBgCls: "bg-slate-900 text-amber-400",
    highlightIconCls: "text-amber-400",
    cardHoverBorderCls: "hover:border-amber-400/80",
    primaryBtnCls: "bg-slate-900 text-white hover:bg-slate-800",
    primaryBtnIconCls: "text-amber-400",
    frameHeaderCls: "border-b border-slate-800 bg-slate-900 text-slate-200",
    frameUrlIconCls: "text-cyan-400",
    frameStatusBadgeCls: "border border-amber-400/40 bg-amber-500/15 text-amber-300",
    frameStatusLabel: "Production Engine",
    hubFilterActiveCls: "border-slate-900 bg-slate-900 text-white",
    skuBadgeCls: "border-slate-300 bg-slate-900 text-amber-300",
    trustPoints: [
      "สถาปัตยกรรม Production-Grade ไร้ค่าเช่า SaaS",
      "ลดงานซ้ำซ้อน 80–95% พร้อมกลไก Fail-Closed",
      "เลือกได้ทั้ง DIY ซอร์สโค้ด หรือ VIP ติดตั้งจบ",
    ],
  },
};

export interface ProEngineRoiSpec {
  roiMetric: string;
  roiDesc: string;
  safetyTitle: string;
  safetyDesc: string;
  deployTitle: string;
  deployDesc: string;
}

export const PRO_ENGINE_ROI_MAP: Record<string, ProEngineRoiSpec> = {
  "DEV-CSS3D-01": {
    roiMetric: "60fps Zero WebGL",
    roiDesc: "อัปเกรดหน้าขายดิจิทัลให้ดูพรีเมียมใน 2 นาที พร้อมดักลูกค้า LINE บนคอมฯ ไม่ให้หลุด",
    safetyTitle: "Pure CSS 3D + Type-Safe",
    safetyDesc: "ไม่พึ่ง Three.js หนักเครื่อง โหลดไวบนมือถือทุกรุ่น ไม่มีปัญหา WebGL Context Lost",
    deployTitle: "React + Tailwind Copy-Paste",
    deployDesc: "ใช้ซ้ำได้ไม่จำกัดโปรเจกต์ ปรับแบรนด์ในไฟล์เดียว ไม่มีค่ารายเดือน",
  },
  "PRO-LINEW-01": {
    roiMetric: "กรอง Noise กลุ่ม 90%+",
    roiDesc: "คัดแยกเฉพาะงานด่วนและประกาศสำคัญจากกลุ่ม LINE ที่มีแชตวันละหลายร้อยข้อความ",
    safetyTitle: "Read-Only 100% ไร้ความเสี่ยงแบน",
    safetyDesc: "อ่านผ่าน Toast/Notification ไม่ยุ่งโปรโตคอลส่วนตัวของ LINE ปลอดภัย 100%",
    deployTitle: "Local Daemon + Web Portal",
    deployDesc: "รันบนเครื่องตัวเอง ส่งเข้าปฏิทิน Google Calendar ได้ใน 1 คลิก",
  },
  "PRO-SUNO-01": {
    roiMetric: "ลดเวลาก๊อปวาง ~92%",
    roiDesc: "สั่งสร้างเพลง Suno เป็นล็อตจากไฟล์ songs.json/CSV กรอกครบทุกช่องอัตโนมัติ",
    safetyTitle: "Safe Confirm Credit Guard",
    safetyDesc: "โหมดตรวจทานก่อนกดสร้างจริง ป้องกันเครดิตไหลจาก Prompt ผิดพลาด",
    deployTitle: "Playwright + Bonus F12 Panel",
    deployDesc: "รันได้ทั้งโหมด Batch อัตโนมัติเต็มรูปแบบและแผงลอย F12 ใช้งานด่วน",
  },
  "PRO-VID-01": {
    roiMetric: "16:9 + 9:16 ในคำสั่งเดียว",
    roiDesc: "เรนเดอร์ MV เต็มเพลง + Shorts 9:16 + ทีเซอร์ฮุค 15 วิ ครบจบจากโปรเจกต์เดียว",
    safetyTitle: "HarfBuzz ไร้สระไทยลอย 100%",
    safetyDesc: "เรนเดอร์ฟอนต์ไทยผ่าน Chromium Engine + ซิงก์จังหวะ Beat-Grid และ Master -14 LUFS",
    deployTitle: "Python + FFmpeg CLI Studio",
    deployDesc: "รันออฟไลน์บนเครื่องตัวเอง ไม่เสียค่า Render Cloud รายเดือน",
  },
  "PRO-OMNI-01": {
    roiMetric: "ปิดการขายอัตโนมัติใน 3 วิ",
    roiDesc: "AI ตอบแชต 24 ชม. ตรวจสลิปและส่งลิงก์ไฟล์สินค้าอัตโนมัติแม้ตอนเจ้าของหลับ",
    safetyTitle: "Fail-Closed SlipOK 5 ชั้น",
    safetyDesc: "ตรวจตรงธนาคาร + เช็กชื่อบัญชีปลายทาง + ล็อก trans_ref ใน Supabase กันสลิปซ้ำ",
    deployTitle: "Next.js + Supabase + HMAC",
    deployDesc: "ลิงก์ดาวน์โหลดเข้ารหัส HMAC-SHA256 มีวันหมดอายุ ป้องกันการแชร์ต่อ",
  },
  "PRO-QUANT-01": {
    roiMetric: "Backtest & Ledger ครบในจอเดียว",
    roiDesc: "คำนวณ KPI, ROI, Win Rate และแยกผลลัพธ์ตาม Strategy Node อัตโนมัติ",
    safetyTitle: "Zero-Money Paper-Trading Sandbox",
    safetyDesc: "จำลองพอร์ตเสมือนเพื่อการศึกษาและทดสอบโมเดลสถิติอย่างปลอดภัย 100%",
    deployTitle: "Python Analytics + HTML Report",
    deployDesc: "ส่งออกแดชบอร์ดสถิติอ่านง่ายทั้งบนคอมฯ และมือถือ ไม่มีค่าเช่า SaaS",
  },
};
