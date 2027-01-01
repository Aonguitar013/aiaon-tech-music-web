// Lightweight (< 4 KB) Teacher-Language Quick Actions for Command Palette (⌘K) & Mobile Intent Trigger

export interface TeacherQuickAction {
  id: string;
  labelTh: string;
  labelEn: string;
  shortLabelTh: string;
  descriptionTh: string;
  descriptionEn: string;
  url: string;
  badge: string;
  emoji: string;
  keywords: string[];
  external?: boolean;
}

export const TEACHER_QUICK_ACTIONS: TeacherQuickAction[] = [
  {
    id: "qa-obec-quote",
    labelTh: "ออกใบเสนอราคา สพฐ. / บันทึกขอซื้อข้อ 22",
    labelEn: "Generate OBEC School Quote / TOR PDF",
    shortLabelTh: "ใบเสนอราคา สพฐ.",
    descriptionTh: "กรอกชื่อโรงเรียนรับ PDF บันทึกขอซื้อ + TOR ย่อทันที (เบิกงบ ≤ 5,000฿ ไม่ลง e-GP)",
    descriptionEn: "Instant school quote, TOR & purchase memo PDF (under 5,000 THB)",
    url: "/systems#b2b-school-kit",
    badge: "งานโรงเรียน",
    emoji: "📄",
    keywords: ["ออกใบเสนอราคา", "สพฐ", "ใบเสนอราคา", "tor", "ข้อ 22", "เบิกงบ", "5000", "โรงเรียน", "quote"],
  },
  {
    id: "qa-mini-arena-gp",
    labelTh: "ลองสอบ ก.พ. ฟรี 3 ข้อ + เรดาร์จุดอ่อน",
    labelEn: "Try Free 3-Question Exam + Weakness Radar",
    shortLabelTh: "ลองสอบ ก.พ. ฟรี",
    descriptionTh: "วัดจุดอ่อน 3 มิติใน 60 วิ ไม่ต้องล็อกอิน + การ์ดผลคะแนนแชร์สตอรี",
    descriptionEn: "60-sec diagnostic with 3-axis radar & shareable story card",
    url: "/arenas#mini-arena-radar",
    badge: "ฟรี 60 วิ",
    emoji: "🎯",
    keywords: ["ลองสอบ", "ก.พ.", "ฟรี", "mini-arena", "เรดาร์", "จุดอ่อน", "ครูผู้ช่วย", "ตำรวจ", "สอบ"],
  },
  {
    id: "qa-slip-check",
    labelTh: "เช็กสลิป / กู้รายการสั่งซื้อ & รับไฟล์",
    labelEn: "Check Slip / Recover Order & Downloads",
    shortLabelTh: "เช็กสลิป",
    descriptionTh: "ตรวจสอบสถานะออเดอร์ SlipOK หรือเปิดห้องรับไฟล์ที่ซื้อไว้แล้ว",
    descriptionEn: "Verify SlipOK payment status or open your purchased downloads",
    url: "/dashboard/marketplace",
    badge: "SlipOK 3 วิ",
    emoji: "🧾",
    keywords: ["เช็กสลิป", "สลิป", "slipok", "ออเดอร์", "รับไฟล์", "โอนเงิน", "ชำระเงิน", "กู้รายการ"],
  },
  {
    id: "qa-dpa-vpa-ai",
    labelTh: "ตรวจแผน & คลิป ว.PA / วิจัย 5 บท (AI)",
    labelEn: "DPA / VPA Audit & 5-Chapter Research AI",
    shortLabelTh: "ตรวจ ว.PA",
    descriptionTh: "บริการตรวจแผน-คลิป ค.ศ.2–4 ตามเกณฑ์ ก.ค.ศ. ว 9/2564 + วิจัย 5 บท",
    descriptionEn: "AI pre-flight audit for DPA / VPA clips & 5-chapter classroom research",
    url: "/ai-services",
    badge: "ค.ศ.2–4",
    emoji: "🏛️",
    keywords: ["ว.pa", "dpa", "ตรวจคลิป", "ค.ศ.3", "วิจัย 5 บท", "ปพ.5", "sgs", "วิทยฐานะ"],
  },
  {
    id: "qa-examlock-free",
    labelTh: "ห้องสอบออนไลน์กันสลับหน้าจอ (ฟรี 0฿)",
    labelEn: "Anti-Cheat Online Exam Room (Free 0 THB)",
    shortLabelTh: "ห้องสอบฟรี 0฿",
    descriptionTh: "SCH-EXAMLOCK-01 แจกฟรีให้ครูไทย จับสลับแท็บ + ส่งคะแนนลง Google Sheets",
    descriptionEn: "Free Google Apps Script exam lock system for Thai teachers",
    url: "/systems/sch-examlock-01",
    badge: "ฟรี 0฿",
    emoji: "🛡️",
    keywords: ["กันโกง", "ห้องสอบ", "examlock", "ฟรี", "0 บาท", "gas", "google apps script"],
  },
  {
    id: "qa-edu-free-80p",
    labelTh: "โหลดใบงานแก๊ง 6 แมว ฟรี 80 หน้า (ไร้จอ)",
    labelEn: "Download 80 Free Screen-Free Kids Pages",
    shortLabelTh: "ใบงานฟรี 80 หน้า",
    descriptionTh: "สื่อปฐมวัย อ.1–อ.3 นิทาน 2 ภาษา + เพลงท่าทาง Hybrid QR แก้ลูกติดจอ",
    descriptionEn: "Screen-free early childhood worksheets, bilingual stories & songs",
    url: "/edu",
    badge: "ฟรี 80 หน้า",
    emoji: "🐾",
    keywords: ["ใบงาน", "แก๊ง 6 แมว", "อนุบาล", "นิทาน", "เพลงเด็ก", "ไร้จอ", "edu"],
  },
];
