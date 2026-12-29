/**
 * Single Source of Truth (SSOT) for Homepage V4.0 (Apple-Style Bento Storefront),
 * Mobile App Hub (/go), Pillar Counters, and Top Announcements.
 */

export type FlagshipCategoryId = "all" | "tech" | "edu" | "ebooks" | "audio";

export type HomeBentoCategoryId = "all" | "arenas" | "tech" | "edu" | "studio";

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

export interface HomeHeroBentoItem {
  id: string;
  pillarTagTh: string;
  pillarTagEn: string;
  tagClass: string;
  titleTh: string;
  titleEn: string;
  metaTh: string;
  metaEn: string;
  image: string;
  imageClass: string;
  surfaceClass: string;
  href: string;
  fullNav?: boolean;
}

export interface HomeV4Product {
  id: string;
  category: Exclude<HomeBentoCategoryId, "all">;
  badgeTh: string;
  badgeEn: string;
  badgeClass: string;
  titleTh: string;
  titleEn: string;
  subtitleTh: string;
  subtitleEn: string;
  priceTh: string;
  priceEn: string;
  oldPrice?: string;
  image: string;
  imageClass: string;
  href: string;
  fullNav?: boolean;
  ctaTh: string;
  ctaEn: string;
  ctaClass: string;
}

export interface HomeV4Freebie {
  id: string;
  tagTh: string;
  tagEn: string;
  titleTh: string;
  titleEn: string;
  descTh: string;
  descEn: string;
  ctaTh: string;
  ctaEn: string;
  href: string;
  accentBg: string;
  accentText: string;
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

/** Zone 1: 4 Real-Product Visual Bento Cards (Hero Right) */
export const HOME_HERO_BENTO_CARDS: HomeHeroBentoItem[] = [
  {
    id: "bento-arenas",
    pillarTagTh: "02 สนามสอบ",
    pillarTagEn: "02 Arenas",
    tagClass: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
    titleTh: "11 สนามซ้อมสอบ AI",
    titleEn: "11 AI Exam Arenas",
    metaTh: "5,540 ข้อ 4 มิติ • ซ้อมฟรีทุกวัน",
    metaEn: "5,540 4D Qs • Free Daily",
    image: "/tgatpro/assets/og-tgatpro.png",
    imageClass: "object-cover object-center",
    surfaceClass: "bg-[#EFF6FF]",
    href: "/arenas",
  },
  {
    id: "bento-edu",
    pillarTagTh: "03 สื่อเด็กเล็ก",
    pillarTagEn: "03 Kids Media",
    tagClass: "bg-[#FEF9EF] text-[#92400E] border-[#FDE68A]",
    titleTh: "นิทาน & ใบงาน 6 แมว",
    titleEn: "6-Cats Kids Kits",
    metaTh: "16 เล่ม Hybrid QR • ฟรี 80 หน้า",
    metaEn: "16 QR Books • 80 Free Pages",
    image: "/edu/st01/mockup-01-cover.webp",
    imageClass: "object-cover object-center",
    surfaceClass: "bg-[#FEF9EF]",
    href: "/edu",
  },
  {
    id: "bento-tech",
    pillarTagTh: "01 ระบบงานครู",
    pillarTagEn: "01 Teacher Apps",
    tagClass: "bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]",
    titleTh: "20+ ระบบโรงเรียน GAS",
    titleEn: "20+ School GAS Apps",
    metaTh: "จ่ายครั้งเดียว 0฿/เดือน • เบิกงบได้",
    metaEn: "One-Time • 0฿/mo Forever",
    image: "/images/mockups/aona09_repair_telegram_mockup.jpg",
    imageClass: "object-cover object-center",
    surfaceClass: "bg-[#F0F9FF]",
    href: "/digital-vault",
  },
  {
    id: "bento-studio",
    pillarTagTh: "04 สตูดิโอ 3D",
    pillarTagEn: "04 Studio 3D",
    tagClass: "bg-[#FAF5FF] text-[#6D28D9] border-[#DDD6FE]",
    titleTh: "สติกเกอร์ 3D & ร้านเพลง",
    titleEn: "3D Stickers & Audio",
    metaTh: "ปั้นจากรูปจริง • BGM ปลอดลิขสิทธิ์",
    metaEn: "Custom 3D • Royalty-Free BGM",
    image: "/images/stickers/set1/main.png",
    imageClass: "object-contain p-3",
    surfaceClass: "bg-[#FAF5FF]",
    href: "/line-stickers",
  },
];

/** Zone 2: 5 Filter Categories */
export const HOME_BENTO_CATEGORIES: {
  id: HomeBentoCategoryId;
  labelTh: string;
  labelEn: string;
}[] = [
  { id: "all", labelTh: "ทั้งหมด (8)", labelEn: "All (8)" },
  { id: "arenas", labelTh: "สนามสอบ (11)", labelEn: "Exam Arenas" },
  { id: "tech", labelTh: "ระบบครู & E-Book", labelEn: "Teacher & E-Books" },
  { id: "edu", labelTh: "สื่อเด็กเล็ก", labelEn: "Kids Media" },
  { id: "studio", labelTh: "สตูดิโอ & เพลง", labelEn: "Studio & Audio" },
];

/** Zone 2: 8 Featured Flagship Products (2 per Pillar) */
export const HOME_V4_FEATURED_PRODUCTS: HomeV4Product[] = [
  {
    id: "v4-krurank",
    category: "arenas",
    badgeTh: "ฮิตสุด • 1,920 ข้อ",
    badgeEn: "Popular • 1,920 Qs",
    badgeClass: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
    titleTh: "KruRank — สนามซ้อมสอบครูผู้ช่วย",
    titleEn: "KruRank — Teacher Exam Arena",
    subtitleTh: "ครบ ภาค ก 4 วิชา + ภาค ข + 14 วิชาเอก • เฉลย 4 มิติ + OMR 2B",
    subtitleEn: "Full Part A + Part B + 14 Majors with 4D review & OMR 2B",
    priceTh: "ฟรี 15 ข้อ/วัน",
    priceEn: "Free 15 Qs/day",
    image: "/krurank/assets/icon.webp",
    imageClass: "object-contain p-4 bg-[#EFF6FF]",
    href: "/KruRank",
    fullNav: true,
    ctaTh: "เข้าซ้อมฟรี",
    ctaEn: "Practice Free",
    ctaClass: "bg-[#2563EB] hover:bg-[#1D4ED8] text-white",
  },
  {
    id: "v4-tgatpro",
    category: "arenas",
    badgeTh: "ใหม่ล่าสุด • TCAS",
    badgeEn: "New • TCAS",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
    titleTh: "TGATPro — สอบ TGAT 1-2-3",
    titleEn: "TGATPro — TCAS TGAT 1-2-3",
    subtitleTh: "400 ข้อครบ 3 พาร์ท + Full Mock 100 ข้อ/90 นาที & ชีตสรุป 49฿",
    subtitleEn: "400 questions across all 3 parts + 90-min Full Mock & ShortNotes",
    priceTh: "ฟรี / PRO 99฿",
    priceEn: "Free / PRO 99฿",
    image: "/tgatpro/assets/cat-tutor.webp",
    imageClass: "object-contain p-3 bg-[#FFFBEB]",
    href: "/TGATPro",
    fullNav: true,
    ctaTh: "เข้าซ้อม TGAT",
    ctaEn: "Start TGATPro",
    ctaClass: "bg-[#0F766E] hover:bg-[#115E59] text-white",
  },
  {
    id: "v4-digital-vault",
    category: "tech",
    badgeTh: "ขายดีอันดับ 1 • 0฿/ด.",
    badgeEn: "#1 Best Seller • 0฿/mo",
    badgeClass: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
    titleTh: "Digital Vault 20+ ระบบโรงเรียน GAS",
    titleEn: "Digital Vault (20+ School Apps)",
    subtitleTh: "แจ้งซ่อม QR Telegram, เช็กชื่อ, เกียรติบัตร ออกใบเสร็จเบิกงบได้",
    subtitleEn: "QR repair, attendance & certificates on Google Drive • 0฿/mo",
    priceTh: "เริ่ม 390฿",
    priceEn: "From 390฿",
    oldPrice: "990฿",
    image: "/brand/visuals/hero_aiaon_tech.webp",
    imageClass: "object-cover object-[65%_center]",
    href: "/digital-vault",
    ctaTh: "ดูระบบทั้งหมด",
    ctaEn: "Explore Apps",
    ctaClass: "bg-[#0284C7] hover:bg-[#0369A1] text-white",
  },
  {
    id: "v4-ebooks",
    category: "tech",
    badgeTh: "ซีรีส์ครู AI • Vol.1–5",
    badgeEn: "AI Series • Vol.1–5",
    badgeClass: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
    titleTh: "E-Book ครู AI & ว.PA Mastery (5 เล่ม)",
    titleEn: "AI Teacher Mastery Series (5 Books)",
    subtitleTh: "แผนสอน Active Learning, ข้อสอบ HOTS, ว.PA 15 ตัวชี้วัด & วิจัย PLC",
    subtitleEn: "Lesson plans, HOTS exams, V.PA evaluation & classroom research",
    priceTh: "590฿",
    priceEn: "590฿",
    oldPrice: "875฿",
    image: "/images/v2/ebook-vol1-active-learning.webp",
    imageClass: "object-cover object-[50%_82%]",
    href: "/ebooks",
    ctaTh: "ดูซีรีส์ E-Book",
    ctaEn: "View E-Books",
    ctaClass: "bg-[#4F46E5] hover:bg-[#4338CA] text-white",
  },
  {
    id: "v4-edu-6cats",
    category: "edu",
    badgeTh: "ลดลูกติดจอ • ฟรี 80 หน้า",
    badgeEn: "Screen-Free • 80 Free",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
    titleTh: "ชุดสื่อกิจกรรม & นิทานแก๊ง 6 แมว",
    titleEn: "6-Cats Activity & Storybook Kits",
    subtitleTh: "ใบงาน EF อนุบาล–ป.1 + นิทาน 2 ภาษา Hybrid QR (ครบ 16 เล่ม)",
    subtitleEn: "EF worksheets + bilingual QR audio storybooks (16 kits)",
    priceTh: "เริ่ม 49฿",
    priceEn: "From 49฿",
    oldPrice: "449฿",
    image: "/edu/st05/01_cover.webp",
    imageClass: "object-cover object-[50%_72%]",
    href: "/edu",
    ctaTh: "เข้าคลังสื่อเด็ก",
    ctaEn: "Explore Kids Kits",
    ctaClass: "bg-[#D97706] hover:bg-[#B45309] text-white",
  },
  {
    id: "v4-edu-tr01",
    category: "edu",
    badgeTh: "แถมเว็บเขียนนิ้ว iPad",
    badgeEn: "Free iPad App Included",
    badgeClass: "bg-[#FDF2F8] text-[#BE185D] border-[#FBCFE8]",
    titleTh: "สมุดคัดลายมือเส้นประ TR01 (ก–ฮ, A–Z)",
    titleEn: "TR01 Tracing Book (Thai & ABC)",
    subtitleTh: "ฝึกกล้ามเนื้อมัดเล็ก 3–6 ขวบ พร้อมกระดานเขียนนิ้วออนไลน์ฟรีตลอดชีพ",
    subtitleEn: "Fine-motor tracing workbook with interactive iPad writing board",
    priceTh: "59฿",
    priceEn: "59฿",
    oldPrice: "99฿",
    image: "/edu/tr01/mockup-01-cover.webp",
    imageClass: "object-cover object-center",
    href: "/edu/tr01",
    ctaTh: "ลองเล่นฟรี",
    ctaEn: "Try Preview",
    ctaClass: "bg-[#DB2777] hover:bg-[#BE185D] text-white",
  },
  {
    id: "v4-stickers",
    category: "studio",
    badgeTh: "ปั้นจากรูปจริง • ดูแลจนขึ้นขาย",
    badgeEn: "From Your Photo • Full Service",
    badgeClass: "bg-[#FAF5FF] text-[#6D28D9] border-[#DDD6FE]",
    titleTh: "รับปั้นสติกเกอร์ LINE 3D คาแรกเตอร์ส่วนตัว",
    titleEn: "Custom 3D LINE Stickers (Pixar Style)",
    subtitleTh: "ปั้นคาแรกเตอร์ 3D สำหรับครูและทุกอาชีพ ส่งตรวจ LINE STORE + ไฟล์ PNG",
    subtitleEn: "Custom 3D character stickers from photos + LINE STORE approval",
    priceTh: "เริ่ม 990฿",
    priceEn: "From 990฿",
    image: "/images/stickers/set1/main.png",
    imageClass: "object-contain p-3 bg-[#FAF5FF]",
    href: "/line-stickers",
    ctaTh: "ดูตัวอย่าง & แพ็กเกจ",
    ctaEn: "View Packages",
    ctaClass: "bg-[#7C3AED] hover:bg-[#6D28D9] text-white",
  },
  {
    id: "v4-music-store",
    category: "studio",
    badgeTh: "ปลอดลิขสิทธิ์ 100% • ฟังฟรี 35 วิ",
    badgeEn: "100% Royalty-Free • 35s Hook",
    badgeClass: "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]",
    titleTh: "ร้านเพลงช่วยจำ พ.ร.บ. & BGM คลิป ว.PA",
    titleEn: "Mnemonic Law Songs & Royalty-Free BGM",
    subtitleTh: "อัลบั้มเพลงจำกฎหมายสอบครู, เพลงเด็กอนุบาล 9 เพลง & BGM ใส่คลิปสอน",
    subtitleEn: "Teacher exam memory songs, 9 kids action songs & teaching BGM",
    priceTh: "เริ่ม 59฿",
    priceEn: "From 59฿",
    oldPrice: "199฿",
    image: "/edu/st04/01_cover.webp",
    imageClass: "object-cover object-[50%_75%]",
    href: "/music-store",
    ctaTh: "ฟังตัวอย่างเพลง",
    ctaEn: "Listen Preview",
    ctaClass: "bg-[#0F766E] hover:bg-[#115E59] text-white",
  },
];

/** Zone 3: 3 Zero-Friction Freebies (0 THB Try Strip) */
export const HOME_V4_FREEBIES: HomeV4Freebie[] = [
  {
    id: "free-edu-80",
    tagTh: "ฟรี 0฿ • พิมพ์ได้เลย",
    tagEn: "FREE 0฿ • Printable",
    titleTh: "ชุดทดลองใบงาน & นิทาน 6 แมว 80 หน้า",
    titleEn: "80-Page 6-Cats Kids Sample Pack",
    descTh: "โหลด PDF เส้นคมชัดให้ลูกลองเล่นลดติดจอก่อนตัดสินใจซื้อชุดเต็ม",
    descEn: "High-res printable worksheets & story spreads to try screen-free play.",
    ctaTh: "รับฟรี 80 หน้า",
    ctaEn: "Get 80 Free Pages",
    href: "/edu",
    accentBg: "bg-[#FEF3C7]",
    accentText: "text-[#92400E]",
  },
  {
    id: "free-playbook",
    tagTh: "ฟรี 0฿ • อ่านออนไลน์",
    tagEn: "FREE 0฿ • Living Book",
    titleTh: "AI Teacher Playbook 100 คำสั่งลับครู",
    titleEn: "AI Teacher Playbook (100 Prompts)",
    descTh: "กดก๊อปปี้คำสั่งสร้างแผนสอน ข้อสอบ ว.PA และเซฟชีต PDF A4 ได้ฟรี",
    descEn: "1-click copy prompts for lesson plans, exams & printable A4 cheat sheets.",
    ctaTh: "เปิดอ่านฟรีทันที",
    ctaEn: "Read Free Now",
    href: "/playbook",
    accentBg: "bg-[#EFF6FF]",
    accentText: "text-[#1D4ED8]",
  },
  {
    id: "free-10-traps",
    tagTh: "ฟรี 0฿ • 1 หน้า A4",
    tagEn: "FREE 0฿ • 1-Page A4",
    titleTh: "ชีต 10 จุดหลอก พ.ร.บ. + ซ้อมสอบฟรีทุกวัน",
    titleEn: "10-Trap Law Cheat Sheet + Daily Drills",
    descTh: "โหลดชีตสรุปจุดออกสอบบ่อย พร้อมซ้อมข้อสอบฟรีวันละ 15 ข้อครบ 11 สนาม",
    descEn: "Download the 1-page exam trap PDF plus free daily drills across 11 arenas.",
    ctaTh: "รับชีต & ซ้อมฟรี",
    ctaEn: "Get Sheet & Drill",
    href: "/teacher-prep",
    accentBg: "bg-[#F0FDFA]",
    accentText: "text-[#0F766E]",
  },
];

/** Legacy SSOT array kept for GoMobileHubView (/go) compatibility */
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
