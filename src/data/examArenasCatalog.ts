export type ArenaCategoryId = "all" | "civil" | "finance" | "police" | "student";

export interface ArenaProPricing {
  days30: number;
  days90: number;
  days365: number;
  note?: string;
}

export interface ExamArenaItem {
  id: string;
  name: string;
  fullTitle: string;
  slugPath: string;
  category: Exclude<ArenaCategoryId, "all">;
  categoryLabel: string;
  questionCount: number;
  questionBreakdown: string;
  passCriteria: string;
  mascotName: string;
  mascotRole: string;
  mascotImage: string;
  ogImage: string;
  accentHex: string;
  secondaryHex: string;
  softBgHex: string;
  softBorderHex: string;
  statusBadge: string;
  painPointHook: string;
  killerFeatures: [string, string, string];
  pricing: ArenaProPricing;
}

export interface ArenaCategoryTab {
  id: ArenaCategoryId;
  emoji: string;
  label: string;
  count: number;
}

export const EXAM_ARENA_STATS = {
  totalArenas: 11,
  totalQuestions: 5540,
  totalShortNoteArenas: 9,
  freeDailyQuota: 15,
  slipVerifySeconds: 3,
} as const;

export const EXAM_ARENAS_CATALOG: ExamArenaItem[] = [
  {
    id: "tgatpro",
    name: "TGATPro",
    fullTitle: "สนามซ้อมสอบ TGAT 1-2-3 เข้ามหาวิทยาลัย (TCAS)",
    slugPath: "/TGATPro",
    category: "student",
    categoryLabel: "TCAS มหาวิทยาลัย",
    questionCount: 400,
    questionBreakdown: "TGAT1 140 • TGAT2 140 • TGAT3 120",
    passCriteria: "Full Mock 100 ข้อ / 90 นาที • คิดคะแนนเต็ม 100 แยก 3 พาร์ทเทียบเป้าคณะ",
    mascotName: "พี่ส้มจี๊ด",
    mascotRole: "รุ่นพี่ปี 1 สายติว TCAS TGAT 1-2-3",
    mascotImage: "/tgatpro/assets/cat-tutor.webp",
    ogImage: "/tgatpro/assets/og-tgatpro.png",
    accentHex: "#C2410C",
    secondaryHex: "#D97706",
    softBgHex: "#FFF7ED",
    softBorderHex: "#FED7AA",
    statusBadge: "🍊 ใหม่ล่าสุด! TCAS DEK69-71",
    painPointHook:
      "ทำข้อสอบ TGAT ไม่ทันเวลา 90 นาที หรือสับสนช้อยส์ 1.0 คะแนนเต็มใน TGAT3 — ซ้อมจับเวลาจริงพร้อมเฉลยชี้จุดตัดคะแนนครบ 3 พาร์ท",
    killerFeatures: [
      "ครบ 3 พาร์ท 400 ข้อ (TGAT1 อังกฤษ 140 / TGAT2 เหตุผล 140 / TGAT3 สมรรถนะ 120)",
      "TGAT3 เฉลยตัวเลือก 1.0 คะแนนเต็ม พร้อมชี้จุดตัดคะแนนอีก 3 ช้อยส์ทุกข้อ",
      "Full Mock 100 ข้อ / 90 นาที คิดคะแนนเต็ม 100 แยก 3 พาร์ทเทียบเป้าคณะเป้าหมาย",
    ],
    pricing: {
      days30: 129,
      days90: 299,
      days365: 499,
      note: "ราคานักเรียน DEK69-71 • ทบวันอัตโนมัติ",
    },
  },
  {
    id: "krurank",
    name: "KruRank",
    fullTitle: "สนามซ้อมสอบครูผู้ช่วย สพฐ.",
    slugPath: "/KruRank",
    category: "civil",
    categoryLabel: "ข้าราชการ",
    questionCount: 1920,
    questionBreakdown: "ก+ข 520 + 14 วิชาเอก 1,400",
    passCriteria: "เกณฑ์ผ่าน ภาค ก & ข ≥60% + วิชาเอกครบ 14 สาขา",
    mascotName: "แม่ใหญ่",
    mascotRole: "สายเป๊ะกฎหมาย & วิชาการศึกษา",
    mascotImage: "/krurank/assets/cat-tutor.webp",
    ogImage: "/krurank/assets/og-krurank.png",
    accentHex: "#2563EB",
    secondaryHex: "#F59E0B",
    softBgHex: "#EFF6FF",
    softBorderHex: "#BFDBFE",
    statusBadge: "👑 คลังใหญ่สุด 1,920 ข้อ",
    painPointHook:
      "อ่าน พ.ร.บ. วนหลายรอบแต่เจอข้อสอบหลอกคำทีไรเสียคะแนนทุกที — ซ้อมจับจุดหลอกให้ชินก่อนลงสนามจริง",
    killerFeatures: [
      "คลังใหญ่ที่สุด 1,920 ข้อ ครบภาค ก + ภาค ข + 14 วิชาเอก",
      "แถมฟรี! ชีตสรุป 10 จุดหลอกข้อสอบครูผู้ช่วย (PDF A4)",
      "ซื้อ PRO + วิชาเอกจบในสลิปเดียว (Order Bump +99฿)",
    ],
    pricing: {
      days30: 149,
      days90: 299,
      days365: 499,
      note: "Add-on วิชาเอก 149฿ • PRO เหลือ 99฿",
    },
  },
  {
    id: "directorpro",
    name: "DirectorPro",
    fullTitle: "สนามซ้อมสอบผู้บริหารสถานศึกษา (รอง ผอ. / ผอ. สพฐ. ก.ค.ศ.)",
    slugPath: "/DirectorPro",
    category: "civil",
    categoryLabel: "ผู้บริหาร สพฐ.",
    questionCount: 400,
    questionBreakdown: "4 หมวด ก.ค.ศ. สพฐ. (120/120/80/80)",
    passCriteria: "Full Mock 100 ข้อ / 120 นาที • เกณฑ์ผ่านรวม ≥60%",
    mascotName: "ท่าน ผอ.วิเชียร",
    mascotRole: "สายแม่น พ.ร.บ. วินัย & บริหารงาน 4 ฝ่าย",
    mascotImage: "/directorpro/assets/cat-tutor.webp",
    ogImage: "/directorpro/assets/og-directorpro.png",
    accentHex: "#312E81",
    secondaryHex: "#D97706",
    softBgHex: "#EEF2FF",
    softBorderHex: "#C7D2FE",
    statusBadge: "🏛️ มาใหม่! Adaptive iPad",
    painPointHook:
      "ข้อสอบ รอง ผอ./ผอ. สพฐ. ออกทั้ง พ.ร.บ.จัดซื้อจัดจ้าง วินัย ก.ค.ศ. และเคสตัดสินใจหน้างาน — ซ้อมให้คมทุกมาตราและทุกสถานการณ์",
    killerFeatures: [
      "ครบ 4 หมวด ก.ค.ศ. (กฎหมาย 120 / บริหาร 4 ฝ่าย 120 / ผู้นำ-สพฐ. 80 / เคส ผอ. 80)",
      "รองรับ Adaptive iPad Layout กาง 2 คอลัมน์อ่านโจทย์สบายตาทั้ง iPad & มือถือ",
      "Full Mock 100 ข้อ / 120 นาที OMR 2B + ตรวจเกณฑ์ผ่าน สพฐ. ≥60%",
    ],
    pricing: {
      days30: 149,
      days90: 299,
      days365: 499,
      note: "คุ้มค่าระดับผู้บริหาร • ทบวันอัตโนมัติ",
    },
  },
  {
    id: "icpro",
    name: "ICPro",
    fullTitle: "สนามซ้อมสอบใบอนุญาตผู้แนะนำการลงทุน ก.ล.ต. (IC Plain P1)",
    slugPath: "/ICPro",
    category: "finance",
    categoryLabel: "วิชาชีพ ก.ล.ต.",
    questionCount: 400,
    questionBreakdown: "90 ข้อคำนวณตรวจ Python 100%",
    passCriteria: "Dual-Cutoff ก.ล.ต. (รวม ≥70% AND จรรยาบรรณฯ ≥70%)",
    mascotName: "พี่พอร์ต",
    mascotRole: "สายคำนวณ Yield & จรรยาบรรณ ก.ล.ต.",
    mascotImage: "/icpro/assets/cat-tutor.webp",
    ogImage: "/icpro/assets/og-icpro.png",
    accentHex: "#166534",
    secondaryHex: "#D97706",
    softBgHex: "#F0FDF4",
    softBorderHex: "#BBF7D0",
    statusBadge: "🔥 มาใหม่! Dual-Cutoff ก.ล.ต.",
    painPointHook:
      "คะแนนรวมผ่านแต่ตกม้าตายหมวดจรรยาบรรณ เสียค่าสอบรอบละ 1,000+฿ ฟรี — ฝึกให้ชัวร์ทั้งสองเกณฑ์ในรอบเดียว",
    killerFeatures: [
      "ระบบ Dual-Cutoff ก.ล.ต. (รวม ≥70% AND จรรยาบรรณฯ ≥70%)",
      "ข้อสอบคำนวณ Yield / Bond / CAPM / Portfolio ตรวจสูตรเป๊ะ",
      "Full Mock 100 ข้อ / 150 นาที เสมือนสนามสอบ IC Plain (P1) จริง",
    ],
    pricing: {
      days30: 199,
      days90: 399,
      days365: 699,
      note: "คุ้มกว่าสอบตกเสียค่าสอบ ก.ล.ต. รอบละ 1,000+฿!",
    },
  },
  {
    id: "omsinpro",
    name: "OmsinPro",
    fullTitle: "สนามซ้อมสอบเข้าทำงานธนาคารออมสิน",
    slugPath: "/OmsinPro",
    category: "civil",
    categoryLabel: "รัฐวิสาหกิจ",
    questionCount: 400,
    questionBreakdown: "4 วิชาธนาคารออมสิน",
    passCriteria: "OMR 2B 100 ข้อ / 120 นาที • เกณฑ์ผ่าน ≥60%",
    mascotName: "น้องออมสิน",
    mascotRole: "สายแบงก์ & คณิตการเงินออมสิน",
    mascotImage: "/omsinpro/assets/cat-tutor.webp",
    ogImage: "/omsinpro/assets/og-omsinpro.png",
    accentHex: "#BE185D",
    secondaryHex: "#D97706",
    softBgHex: "#FDF2F8",
    softBorderHex: "#FBCFE8",
    statusBadge: "🏦 รัฐวิสาหกิจมาแรง",
    painPointHook:
      "ข้อสอบออมสินมีทั้งคณิตการเงิน อังกฤษแบงก์ และ Service Mind — ซ้อมตรงแนวทุกสายงานไม่ต้องงมหาแนวเอง",
    killerFeatures: [
      "ครบ 4 สายงานออมสิน (ปฏิบัติการ / พัฒนาธุรกิจ / สินเชื่อ / ไอที)",
      "เจาะลึกความรู้ธนาคารฯ, คณิตการเงิน, อังกฤษแบงก์, Service Mind",
      "OMR 2B 100 ข้อ / 120 นาที + ตรวจเกณฑ์ผ่าน ≥60%",
    ],
    pricing: {
      days30: 149,
      days90: 299,
      days365: 499,
    },
  },
  {
    id: "gorporpro",
    name: "GorPorPro",
    fullTitle: "สนามซ้อมสอบ ก.พ. ภาค ก (สำนักงาน ก.พ.)",
    slugPath: "/GorPorPro",
    category: "civil",
    categoryLabel: "ข้าราชการ",
    questionCount: 420,
    questionBreakdown: "ก.พ. ภาค ก 4 วิชา",
    passCriteria: "ตรวจเกณฑ์ผ่านแยกหมวดจริงตามระเบียบสำนักงาน ก.พ.",
    mascotName: "น้องดำ",
    mascotRole: "สายคิดวิเคราะห์ & กฎหมาย ก.พ.",
    mascotImage: "/gorporpro/assets/cat-tutor.webp",
    ogImage: "/gorporpro/assets/og-gorporpro.png",
    accentHex: "#1E3A8A",
    secondaryHex: "#D97706",
    softBgHex: "#EFF6FF",
    softBorderHex: "#BFDBFE",
    statusBadge: "⚡ ยอดนิยม",
    painPointHook:
      "ทำไม่ทันเวลาในห้องสอบ ก.พ. โดยเฉพาะเงื่อนไขสัญลักษณ์และอังกฤษ — ฝึกสปีดบน OMR 2B ให้ผ่านรอบเดียว",
    killerFeatures: [
      "ครบ 4 วิชาหลัก ก.พ. (คิดวิเคราะห์ / ไทย / อังกฤษ / กฎหมาย ก.พ.)",
      "ตรวจเกณฑ์ผ่านแยกหมวดจริงตามระเบียบสำนักงาน ก.พ.",
      "ใบฝน OMR 2B + ดวล 1v1 ชิงแรงก์ว่าที่ข้าราชการ",
    ],
    pricing: {
      days30: 99,
      days90: 199,
      days365: 399,
      note: "ราคาเปิดตัว Mass",
    },
  },
  {
    id: "sobtongtin",
    name: "SobTongtin",
    fullTitle: "สนามซ้อมสอบท้องถิ่น (กสถ. ภาค ก)",
    slugPath: "/SobTongtin",
    category: "civil",
    categoryLabel: "ข้าราชการ",
    questionCount: 400,
    questionBreakdown: "กฎหมายท้องถิ่น 11 ฉบับ",
    passCriteria: "Full Mock 100 ข้อ OMR 2B • เกณฑ์ผ่าน ≥60%",
    mascotName: "พี่ชาบู",
    mascotRole: "สายกฎหมาย อปท. 11 ฉบับเป๊ะ",
    mascotImage: "/sobtongtin/assets/cat-tutor.webp",
    ogImage: "/sobtongtin/assets/og-sobtongtin.png",
    accentHex: "#5B21B6",
    secondaryHex: "#D97706",
    softBgHex: "#F5F3FF",
    softBorderHex: "#DDD6FE",
    statusBadge: "⚖️ ครบ 11 กฎหมาย อปท.",
    painPointHook:
      "กฎหมายท้องถิ่น 11 ฉบับเยอะจนสับสนมาตรา อบจ./เทศบาล/อบต. — ซ้อมเจาะจุดอ่อนรายฉบับจนแม่นทุกมาตรา",
    killerFeatures: [
      "กฎหมายท้องถิ่นครบ 11 ฉบับ (120 ข้อ) + ไทย/อังกฤษ/คณิต",
      "รองรับ 3 ตำแหน่ง (ทั่วไป / วิชาการ / ครู อปท.) ครบ 10 เขต กสถ.",
      "Full Mock 100 ข้อ OMR 2B + แผนที่จุดอ่อนรายกฎหมาย",
    ],
    pricing: {
      days30: 99,
      days90: 199,
      days365: 399,
      note: "ราคาเปิดตัว Mass",
    },
  },
  {
    id: "policepro",
    name: "PolicePro",
    fullTitle: "สนามซ้อมสอบนายสิบตำรวจ (นสต.)",
    slugPath: "/PolicePro",
    category: "police",
    categoryLabel: "ตำรวจ นสต.",
    questionCount: 300,
    questionBreakdown: "6 วิชา 4 สายสอบ",
    passCriteria: "ครบ 6 วิชา นสต. • จับเวลาสปีด + เกณฑ์ผ่าน ≥60%",
    mascotName: "พี่ข้าวต้ม",
    mascotRole: "สายสปีด นสต. & พ.ร.บ.ตำรวจ",
    mascotImage: "/policepro/assets/cat-tutor.webp",
    ogImage: "/policepro/assets/og-policepro.png",
    accentHex: "#881337",
    secondaryHex: "#D97706",
    softBgHex: "#FFF1F2",
    softBorderHex: "#FECDD3",
    statusBadge: "🛡️ ครบ 4 สายสอบ นสต.",
    painPointHook:
      "ข้อสอบนายสิบตำรวจแข่งกับเวลาทุกวินาทีและออกกฎหมาย+คอมพิวเตอร์เข้ม — ซ้อมจับเวลาจริงพร้อมดวล 1v1",
    killerFeatures: [
      "ครบ 4 สายสอบ นสต. (ปราบปราม / อำนวยการ / พิสูจน์หลักฐาน / ตชด.)",
      "ครบ 6 วิชา รวมกฎหมาย ป.วิ.อาญา & พ.ร.บ.ตำรวจ + ไอที",
      "ดวล 1v1 ฝึกความไวจับเวลาเสมือนสนามสอบตำรวจจริง",
    ],
    pricing: {
      days30: 99,
      days90: 199,
      days365: 399,
      note: "ราคาเปิดตัว Mass",
    },
  },
  {
    id: "m1pro",
    name: "M1Pro",
    fullTitle: "สนามซ้อมสอบเข้า ม.1 (ป.6 — Gifted / EP / ปกติ)",
    slugPath: "/M1Pro",
    category: "student",
    categoryLabel: "นักเรียน",
    questionCount: 300,
    questionBreakdown: "5 วิชาสอบเข้า ม.1",
    passCriteria: "ครบ 5 วิชาหลัก (คณิต วิทย์ อังกฤษ ไทย สังคม)",
    mascotName: "พี่บ๊อบ",
    mascotRole: "สายติวสนุก เหมือนเล่นเกมไต่แรงก์",
    mascotImage: "/m1pro/assets/cat-tutor.webp",
    ogImage: "/m1pro/assets/og-m1pro.png",
    accentHex: "#0369A1",
    secondaryHex: "#F59E0B",
    softBgHex: "#F0F9FF",
    softBorderHex: "#BAE6FD",
    statusBadge: "🎒 สอบเข้า ม.1",
    painPointHook:
      "บอกให้ลูกทำแบบฝึกหัดทีไรเบื่อหนีไปเล่นเกมทุกที — เปลี่ยนการซ้อมสอบให้สนุกจนลูกหยิบมาทำเองทุกวัน",
    killerFeatures: [
      "ออกแบบให้สนุกเหมือนเกม มีแรงก์ & สตรีค จนลูกหยิบมาซ้อมเอง",
      "ครบ 5 วิชา (คณิต วิทย์ อังกฤษ ไทย สังคม) รองรับ Gifted / EP / ปกติ",
      "ผู้ปกครองดูกราฟจุดอ่อนของลูกรายวิชาได้ทันที",
    ],
    pricing: {
      days30: 99,
      days90: 249,
      days365: 499,
      note: "ผู้ปกครองคุ้มกว่าเรียนพิเศษ 1 ชม.!",
    },
  },
  {
    id: "m4pro",
    name: "M4Pro",
    fullTitle: "สนามซ้อมสอบเข้า ม.4 (Gifted / เตรียมอุดมฯ / วมว.)",
    slugPath: "/M4Pro",
    category: "student",
    categoryLabel: "นักเรียน",
    questionCount: 300,
    questionBreakdown: "5 วิชา Gifted/เตรียมฯ",
    passCriteria: "โจทย์คัดเกรดสายแข่ง ม.3 สู่ ม.4 • 5 ดิวิชั่น",
    mascotName: "พี่แซลมอน",
    mascotRole: "สายโจทย์โหด Gifted & เตรียมอุดมฯ",
    mascotImage: "/m4pro/assets/cat-tutor.webp",
    ogImage: "/m4pro/assets/og-m4pro.png",
    accentHex: "#0F766E",
    secondaryHex: "#F59E0B",
    softBgHex: "#F0FDFA",
    softBorderHex: "#99F6E4",
    statusBadge: "🏆 สายแข่ง ม.4 / Gifted",
    painPointHook:
      "โจทย์คณิต-วิทย์สอบเข้า ม.4 ห้องพิเศษหลอกซับซ้อนหลายชั้น — ชี้ทุกจุดหลอกพร้อมคัมภีร์ลับแก้โจทย์ไว",
    killerFeatures: [
      "โจทย์ระดับคัดเกรดสายแข่ง ม.3 สู่ ม.4 (Gifted / เตรียมอุดมฯ / วมว.)",
      "ระบบคัมภีร์ลับ + ดวล 1v1 ไต่แรงก์ 5 ดิวิชั่นสุดมันส์",
      "เฉลย 4 มิติชี้จุดหลอกโจทย์คณิต-วิทย์ที่เด็กพลาดบ่อยที่สุด",
    ],
    pricing: {
      days30: 129,
      days90: 249,
      days365: 499,
    },
  },
  {
    id: "kurupro",
    name: "KuruPro",
    fullTitle: "สนามซ้อมสอบใบอนุญาตประกอบวิชาชีพครู (คุรุสภา)",
    slugPath: "/KuruPro",
    category: "civil",
    categoryLabel: "วิชาชีพครู",
    questionCount: 300,
    questionBreakdown: "5 มาตรฐาน 5 ตัวเลือก ก–จ",
    passCriteria: "Full Mock 100 ข้อ/180 นาที • เกณฑ์ผ่าน ≥ 60% คว้า B-License",
    mascotName: "น้องบัณฑิต",
    mascotRole: "สายวิชาครู 5 มาตรฐาน คุรุสภา",
    mascotImage: "/kurupro/assets/cat-tutor.webp",
    ogImage: "/kurupro/assets/og-kurupro.png",
    accentHex: "#1D4ED8",
    secondaryHex: "#D97706",
    softBgHex: "#EFF6FF",
    softBorderHex: "#BFDBFE",
    statusBadge: "🎓 ใหม่! Zero-Defect 5 ตัวเลือก",
    painPointHook:
      "ข้อสอบวิชาครูคุรุสภาเป็นโจทย์สถานการณ์ 5 ตัวเลือกที่ดูดีทุกข้อ — ฝึกวิเคราะห์ 5 มาตรฐานและสูตรอัตนัย C-A-S-E ให้ผ่าน 60% รอบเดียว",
    killerFeatures: [
      "ตรงเกณฑ์ล่าสุดคุรุสภา: วิชาครู 1 วิชา 5 มาตรฐาน 5 ตัวเลือก ก–จ",
      "ผ่านด่าน Zero-Defect Blind-Solve Test 100% ทุกข้อ + เฉลย 4 มิติ",
      "ต้นน้ำคว้า B-License (อายุ 5 ปี) เตรียมพร้อมส่งต่อสู่สนามครูผู้ช่วย KruRank",
    ],
    pricing: {
      days30: 129,
      days90: 299,
      days365: 499,
    },
  },
];

export const ARENA_CATEGORY_TABS: ArenaCategoryTab[] = [
  { id: "all", emoji: "✨", label: "ทั้งหมด", count: EXAM_ARENAS_CATALOG.length },
  {
    id: "civil",
    emoji: "🏛️",
    label: "ข้าราชการ & รัฐวิสาหกิจ",
    count: EXAM_ARENAS_CATALOG.filter((a) => a.category === "civil").length,
  },
  {
    id: "finance",
    emoji: "📈",
    label: "ใบอนุญาตการเงิน ก.ล.ต.",
    count: EXAM_ARENAS_CATALOG.filter((a) => a.category === "finance").length,
  },
  {
    id: "police",
    emoji: "🛡️",
    label: "สายตำรวจ นสต.",
    count: EXAM_ARENAS_CATALOG.filter((a) => a.category === "police").length,
  },
  {
    id: "student",
    emoji: "🎒",
    label: "TCAS / สอบเข้า ม.1-ม.4",
    count: EXAM_ARENAS_CATALOG.filter((a) => a.category === "student").length,
  },
];

export interface ArenaFaqItem {
  question: string;
  answer: string;
}

export const ARENA_FAQ_ITEMS: ArenaFaqItem[] = [
  {
    question: "ทดลองเล่นฟรีก่อนได้ไหม ต้องผูกบัตรเครดิตหรือเปล่า?",
    answer:
      "ทดลองซ้อมฟรีได้ 100% ทุกสนาม (ฟรี 15 ข้อ/วัน พร้อมระบบ OMR 2B, ดวล 1v1 และเฉลย 4 มิติ) ไม่ต้องผูกบัตรเครดิต และไม่มีการหักเงินอัตโนมัติรายเดือนเด็ดขาด",
  },
  {
    question: "โอนเงินแล้วต้องรอแอดมินเปิดสิทธิ์นานไหม?",
    answer:
      "ไม่ต้องรอแอดมินครับ! ระบบตรวจสลิปธนาคาร PromptPay อัตโนมัติ 5 ชั้นจะตรวจสอบและปลดล็อกสิทธิ์ PRO ให้ทันทีภายใน 3 วินาทีตลอด 24 ชม. (หากติดขัดทัก LINE @deu6776s ครูอ้นดูแลเองโดยตรง)",
  },
  {
    question: "ถ้าซื้อวันเพิ่มตอนที่ยังเป็น PRO อยู่ วันเก่าจะหายไหม?",
    answer:
      "ไม่หาย 100% ครับ! ระบบ PRO Stacking จะนำวันใหม่ไปทบต่อจากวันหมดอายุเดิมให้ทันทีแบบอัตโนมัติ ไม่มีวันสูญเปล่า",
  },
  {
    question: "หมดอายุ PRO แล้วสถิติ คะแนน และแรงก์ 1v1 จะหายไหม?",
    answer:
      "อยู่ครบ 100% ถาวรครับ ทั้งประวัติการทำโจทย์, กราฟจุดอ่อน, Study Streak และแรงก์ 1v1 จะผูกไว้กับบัญชี LINE หรือ Google ของคุณตลอดไป และกลับมาซ้อมฟรี 15 ข้อ/วันต่อได้ทันที",
  },
  {
    question: "ชีตสรุปลายมือ PDF ใช้กับ GoodNotes หรือปริ้นต์อ่านได้ไหม?",
    answer:
      "ได้ 100% ครับ! ชีตสรุปลายมือทุกเล่มออกแบบสไตล์สมุดสันห่วง A4 คมชัดระดับเวกเตอร์ (0 สระลอย) พร้อมโซน My Note Dot-Grid จดต่อบน iPad / GoodNotes หรือปริ้นต์อ่านหน้าห้องสอบได้ทันที ซื้อครั้งเดียวผูกบัญชีตลอดชีพ (สมาชิก PRO ลดพิเศษเหลือเพียง 39฿)",
  },
  {
    question: "ใช้งานบนมือถือ iPad หรือคอมพิวเตอร์ได้ไหม?",
    answer:
      "รองรับทุกอุปกรณ์ 100% ทั้งมือถือ iPhone/Android, iPad/Tablet และคอมพิวเตอร์ เพียงล็อกอินด้วยบัญชี LINE หรือ Google เดิม ข้อมูลจะซิงค์ข้ามเครื่องอัตโนมัติทันที",
  },
];
