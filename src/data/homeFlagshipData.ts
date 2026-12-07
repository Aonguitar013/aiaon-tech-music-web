/**
 * Single Source of Truth (SSOT) for Homepage Flagship Products,
 * Pillar Counters, and Top Announcements.
 *
 * Edit here ONCE -> automatically updates both Mobile App Hub (/ & /go)
 * and Desktop Homepage references.
 */

export type FlagshipCategoryId = "all" | "tech" | "edu" | "ebooks" | "audio";

export interface HomeFlagshipPick {
  id: string;
  category: Exclude<FlagshipCategoryId, "all">;
  badgeTh: string;
  badgeEn: string;
  badgeClass: string;
  titleTh: string;
  titleEn: string;
  subtitleTh: string;
  subtitleEn: string;
  price: string;
  oldPrice?: string;
  image: string;
  imageClass?: string;
  href: string;
  fullNav?: boolean;
  ctaTh: string;
  ctaEn: string;
}

export const HOME_ANNOUNCEMENT = {
  th: "แจกฟรี! ใบงาน 80 หน้า",
  subTh: "+ คู่มือครู AI 100 คำสั่ง (0฿)",
  en: "Free! 80-Page Kids Kit",
  subEn: "+ 100 AI Teacher Prompts",
  href: "/freebies",
} as const;

export const HOME_PILLAR_COUNTS = {
  tech: { th: "20+ ระบบ", en: "20+ Apps" },
  prep: { th: "1,920 ข้อ", en: "1,920 Qs" },
  edu: { th: "16 เล่ม + 9 เพลง", en: "16 Books + 9 Songs" },
  ebooks: { th: "30+ เล่ม", en: "30+ Books" },
  studio: { th: "Audio & 3D", en: "Audio & 3D" },
} as const;

export const HOME_FLAGSHIP_PICKS: HomeFlagshipPick[] = [
  {
    id: "krurank",
    category: "audio",
    badgeTh: "LIVE 1,920 ข้อ • 14 วิชาเอก",
    badgeEn: "LIVE 1,920 Qs • 14 Majors",
    badgeClass: "bg-[#DBEAFE] text-[#1D4ED8]",
    titleTh: "KruRank — สนามซ้อมสอบครูผู้ช่วย",
    titleEn: "KruRank — Teacher Exam Arena",
    subtitleTh: "ครบ ภาค ก 4 วิชา + ภาค ข + 14 วิชาเอก • เฉลย 4 มิติ + OMR 2B",
    subtitleEn: "Full Part A (4 subjects) + Part B + 14 Majors • 4D review & OMR",
    price: "ฟรี 15 ข้อ/วัน",
    image: "/krurank/assets/icon.webp",
    imageClass: "object-contain p-2.5 bg-[#EFF6FF]",
    href: "/krurank",
    fullNav: true,
    ctaTh: "ซ้อมฟรี",
    ctaEn: "Practice",
  },
  {
    id: "digital-vault",
    category: "tech",
    badgeTh: "ขายดีอันดับ 1 • 0฿/ด.",
    badgeEn: "#1 Best Seller • 0 THB/mo",
    badgeClass: "bg-[#DBEAFE] text-[#1D4ED8]",
    titleTh: "Digital Vault คลัง 20+ ระบบโรงเรียน",
    titleEn: "Digital Vault (20+ School GAS Apps)",
    subtitleTh: "เช็กชื่อ แจ้งซ่อม QR เกียรติบัตร ออกใบเสร็จเบิกงบได้",
    subtitleEn: "Attendance, QR repair, certificates • zero monthly fees",
    price: "เริ่ม 390฿",
    oldPrice: "990฿",
    image: "/brand/visuals/hero_aiaon_tech.webp",
    imageClass: "object-[65%_center]",
    href: "/digital-vault",
    ctaTh: "ดูระบบ",
    ctaEn: "Explore",
  },
  {
    id: "edu-6cats",
    category: "edu",
    badgeTh: "สื่อเด็กไร้จอ • ฟรี 80 หน้า",
    badgeEn: "Screen-Free • 80 Free Pages",
    badgeClass: "bg-[#FDE6CE] text-[#B45309]",
    titleTh: "ชุดสื่อกิจกรรม & นิทานแก๊ง 6 แมว",
    titleEn: "6-Cats Activity & Storybook Series",
    subtitleTh: "ใบงาน EF อนุบาล–ป.1 + นิทานเสียง TH/EN (Boxset 349–449฿)",
    subtitleEn: "EF worksheets + bilingual audio storybooks",
    price: "เริ่ม 49฿",
    image: "/edu/st05/01_cover.webp",
    imageClass: "object-[50%_75%]",
    href: "/edu",
    ctaTh: "เข้าคลัง",
    ctaEn: "Explore",
  },
  {
    id: "ai-mastery-ebooks",
    category: "ebooks",
    badgeTh: "ซีรีส์ครู AI • Vol. 1–5",
    badgeEn: "AI Teacher Series Vol. 1–5",
    badgeClass: "bg-[#E9DDFD] text-[#6D28D9]",
    titleTh: "THE AI TEACHER MASTERY SERIES",
    titleEn: "THE AI TEACHER MASTERY SERIES",
    subtitleTh: "แผนสอน, ข้อสอบ HOTS, ว.PA 15 ตัวชี้วัด, วิจัย PLC & GAS",
    subtitleEn: "Lesson plans, HOTS exams, V.PA & PLC mastery boxset",
    price: "590฿",
    oldPrice: "875฿",
    image: "/images/v2/ebook-vol1-active-learning.webp",
    imageClass: "object-[50%_88%] scale-[1.08]",
    href: "/ebooks",
    ctaTh: "ดู E-Book",
    ctaEn: "E-Books",
  },
  {
    id: "edu-tr01",
    category: "edu",
    badgeTh: "มาใหม่ • แถมแอปเขียนนิ้ว",
    badgeEn: "New • Free Tracing App",
    badgeClass: "bg-[#FCE7F3] text-[#BE185D]",
    titleTh: "สมุดคัดลายมือเส้นประ TR01 (ก–ฮ, A–Z)",
    titleEn: "TR01 Tracing Workbook (Thai & ABC)",
    subtitleTh: "ฝึกกล้ามเนื้อมัดเล็ก 3–6 ขวบ พร้อมเว็บฝึกเขียนบน iPad",
    subtitleEn: "Fine motor practice + interactive iPad tracing web app",
    price: "59฿",
    oldPrice: "99฿",
    image: "/edu/tr01/mockup-01-cover.webp",
    href: "/edu/tr01",
    ctaTh: "ลองฟรี",
    ctaEn: "Preview",
  },
  {
    id: "edu-kids-music",
    category: "audio",
    badgeTh: "ใหม่! ฟังท่อนฮุค 35 วิ",
    badgeEn: "New! 35s Audio Hook",
    badgeClass: "bg-[#CCFBF1] text-[#0F766E]",
    titleTh: "อัลบั้ม 9 เพลงเด็กเล็ก + ชีตเนื้อเพลงฟรี",
    titleEn: "9 Kids Action Songs + Free Lyric Sheets",
    subtitleTh: "เพลงท่าทางอนุบาล–ป.1 พร้อมชีตขาวดำ PDF แจกฟรีทุกเพลง",
    subtitleEn: "Action songs for kindergarten with free printable sheets",
    price: "เริ่ม 59฿",
    oldPrice: "199฿",
    image: "/edu/st04/01_cover.webp",
    imageClass: "object-[50%_78%]",
    href: "/music-store",
    ctaTh: "ฟังเพลง",
    ctaEn: "Listen",
  },
  {
    id: "vip-bundles",
    category: "tech",
    badgeTh: "คุ้มสุด • ออกใบเสร็จโรงเรียน",
    badgeEn: "Best Value • School Receipt",
    badgeClass: "bg-[#E0E7FF] text-[#3730A3]",
    titleTh: "VIP Bundles & AI Caretaker 24 ชม.",
    titleEn: "VIP Bundles & 24/7 AI Caretaker",
    subtitleTh: "เหมาระบบโรงเรียนยกชุด + บอทตรวจสลิป/ตอบแชตอัตโนมัติ",
    subtitleEn: "All-in-one school bundles + automated slip & chat bot",
    price: "เริ่ม 990฿",
    oldPrice: "2,490฿",
    image: "/images/mockups/aona09_repair_telegram_mockup.jpg",
    imageClass: "object-center",
    href: "/bundles",
    ctaTh: "ดูแพ็กเหมา",
    ctaEn: "Bundles",
  },
];
