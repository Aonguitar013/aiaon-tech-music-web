/**
 * 🧭 AiAon Tech — 4-Flagship Customer-First Navigation Registry (V4.0)
 * Single Source of Truth driving Desktop Hybrid Mega Menu & Mobile Drawer.
 * Zero duplicate links across all menus.
 *
 * 4 Revenue Flagships (Hybrid Click: Hover = Mega Menu, Click = Pillar Hub):
 *   01 ระบบงานครู ➔ /digital-vault
 *   02 สนามซ้อมสอบ (11) ➔ /arenas (6 main cards + 7 quick chips)
 *   03 สื่อเด็กเล็ก ➔ /edu
 *   04 สตูดิโอ & สร้างสรรค์ ➔ /line-stickers
 *   + เพิ่มเติม (6 non-duplicated utility & service links)
 */
import { NAVBAR_FLAGS } from "@/config/catalogVisibility";

export type PillarId = "tech" | "edu" | "audio" | "studio" | "about";

export type NavIconKey =
  | "crown"
  | "database"
  | "sparkles"
  | "shield-check"
  | "briefcase"
  | "paw-print"
  | "book-open"
  | "graduation-cap"
  | "target"
  | "backpack"
  | "music"
  | "cat"
  | "sliders"
  | "radio"
  | "user-round"
  | "zap"
  | "scroll-text";

export interface NavRegistryItem {
  id: string;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
  href: string;
  badge?: string;
  badgeEn?: string;
  badgeTone?: "blue" | "amber" | "violet" | "teal" | "rose";
  icon: NavIconKey;
}

export interface NavQuickChip {
  id: string;
  label: string;
  labelEn: string;
  href: string;
}

export interface NavPillarGroup {
  id: string;
  number: string;
  label: string;
  labelTh: string;
  thaiLabel: string;
  enSubtitle: string;
  pillar: PillarId;
  accentHex: string;
  /** Hybrid Click: Hover opens Mega Menu, Click navigates directly to hubHref */
  hubHref?: string;
  /** Optional direct-only link (no Mega Menu) */
  directHref?: string;
  directBadge?: string;
  directBadgeEn?: string;
  directBadgeTone?: "blue" | "amber" | "violet" | "teal" | "rose";
  items: NavRegistryItem[];
  /** Optional compact quick-jump chips rendered at the bottom of the Mega Menu */
  quickChips?: NavQuickChip[];
  quickChipsTitleTh?: string;
  quickChipsTitleEn?: string;
}

export const NAVIGATION_PILLARS: NavPillarGroup[] = [
  {
    id: "teacher-systems",
    number: "01",
    label: "Teacher Systems",
    labelTh: "ระบบงานครู",
    thaiLabel: "สำหรับครูบรรจุแล้ว & โรงเรียน",
    enSubtitle: "For Working Teachers & Schools",
    pillar: "tech",
    accentHex: "#2563EB",
    hubHref: "/digital-vault",
    items: [
      {
        id: "digital-vault",
        label: "Digital Vault (20+ ระบบ)",
        labelEn: "Digital Vault (20+ Systems)",
        description: "คลังระบบงานโรงเรียน Google Apps Script 0฿/เดือน",
        descriptionEn: "0-Baht Google Apps Script automation systems for schools",
        href: "/digital-vault",
        badge: "ขายดีอันดับ 1",
        badgeEn: "Popular",
        badgeTone: "amber",
        icon: "database",
      },
      {
        id: "ai-services",
        label: "AI Services ครูไทย (4 เรือธง)",
        labelEn: "AI Teacher Services (4 Flagships)",
        description: "ตรวจคลิป DPA, สัมภาษณ์เสียงสด, วิจัย 5 บท & ตรวจใบงาน ปพ.5",
        descriptionEn: "DPA Clip Auditor, Voice Interview Coach, 5-Ch Research & Vision Grader",
        href: "/ai-services",
        badge: "ใหม่ 2570",
        badgeEn: "New 2027",
        badgeTone: "blue",
        icon: "zap",
      },
      {
        id: "bundles",
        label: "แพ็กเกจเหมาสุดคุ้ม (Bundles)",
        labelEn: "Value Bundles (Save 51%)",
        description: "ประหยัดสูงสุด 51% ปลดล็อกระบบโรงเรียนยกชุด เบิกงบได้",
        descriptionEn: "Save up to 51% with all-in-one school system bundles",
        href: "/bundles",
        badge: "คุ้มสุด",
        badgeEn: "Best Value",
        badgeTone: "violet",
        icon: "sparkles",
      },
      {
        id: "ebooks",
        label: "E-Books ครู AI & ว.PA",
        labelEn: "E-Books & Research",
        description: "คู่มือ ว.PA ผ่านฉลุย, 100 AI Prompts, วิจัย 5 บท",
        descriptionEn: "AI Teacher Mastery Series, 100 Prompts & classroom research",
        href: "/ebooks",
        badge: "Bestseller",
        badgeEn: "Bestseller",
        badgeTone: "amber",
        icon: "book-open",
      },
      {
        id: "playbook",
        label: "AI Teacher Playbook (100 ข้อ)",
        labelEn: "AI Teacher Playbook (100 Prompts)",
        description: "Living Book เสกงานครูใน 5 นาที ก๊อปปี้สด & เซฟ PDF ฟรี!",
        descriptionEn: "Interactive Living Book with 1-click AI prompts & free A4 PDF",
        href: "/playbook",
        badge: "อ่านฟรี 0฿",
        badgeEn: "Free Read",
        badgeTone: "teal",
        icon: "scroll-text",
      },
    ],
  },
  {
    id: "teacher-exam",
    number: "02",
    label: "Exam Arenas (11)",
    labelTh: "สนามซ้อมสอบ (11)",
    thaiLabel: "ครบ 11 สนามซ้อม • 5,540 ข้อสอบ 4 มิติ • OMR 2B • ชีตสรุปลายมือ",
    enSubtitle: "11 Live Exam Simulators (5,540 4D Questions)",
    pillar: "audio",
    accentHex: "#0F766E",
    hubHref: "/arenas",
    items: [
      {
        id: "arenas-hub",
        label: "ศูนย์รวมสนามซ้อมสอบ (ครบ 11 สนาม)",
        labelEn: "Exam Arena Hub (All 11 Arenas)",
        description: "เทียบครบ 11 สนาม 5,540 ข้อสอบ 4 มิติ • OMR 2B • ตีบอส • ดวล 1v1",
        descriptionEn: "Explore all 11 exam arenas, 5,540 4D questions & free daily practice",
        href: "/arenas",
        badge: "รวม 11 สนาม",
        badgeEn: "All 11",
        badgeTone: "amber",
        icon: "sparkles",
      },
      {
        id: "krurank",
        label: "KruRank — สอบครูผู้ช่วย",
        labelEn: "KruRank — Teacher Exam",
        description: "คลังข้อสอบ 1,920 ข้อ ครบ ภาค ก-ข & 14 วิชาเอก + เฉลย 4 มิติ",
        descriptionEn: "1,920-question teacher exam simulator with 4D explanations",
        href: "/KruRank",
        badge: "ฮิตสุด",
        badgeEn: "Popular",
        badgeTone: "blue",
        icon: "crown",
      },
      {
        id: "tgatpro",
        label: "TGATPro — สอบ TGAT 1-2-3 (TCAS)",
        labelEn: "TGATPro — TCAS TGAT 1-2-3",
        description: "400 ข้อครบ 3 พาร์ท + Full Mock 100 ข้อ/90 นาที & เล็งคณะในฝัน",
        descriptionEn: "400 TCAS TGAT 1-2-3 questions + 90-min Full Mock & target faculty",
        href: "/TGATPro",
        badge: "ใหม่ล่าสุด",
        badgeEn: "New",
        badgeTone: "amber",
        icon: "graduation-cap",
      },
      {
        id: "gorporpro",
        label: "GorPorPro — สอบ ก.พ. ภาค ก",
        labelEn: "GorPorPro — OCSC Part A",
        description: "คลังข้อสอบ 420 ข้อ คิดวิเคราะห์ อังกฤษ & กฎหมาย ก.พ.",
        descriptionEn: "420 OCSC Part A questions with official pass check",
        href: "/GorPorPro",
        badge: "ยอดนิยม",
        badgeEn: "Popular",
        badgeTone: "blue",
        icon: "shield-check",
      },
      {
        id: "policepro",
        label: "PolicePro — นายสิบตำรวจ (นสต.)",
        labelEn: "PolicePro — Police NCO Exam",
        description: "ครบ 6 วิชาหลัก 300 ข้อ 4 สายสอบ กฎหมาย/พ.ร.บ.ตำรวจ & คอมฯ",
        descriptionEn: "300 questions across 6 Police NST subjects with 60% pass check",
        href: "/PolicePro",
        badge: "4 สายสอบ",
        badgeEn: "NCO",
        badgeTone: "rose",
        icon: "target",
      },
      {
        id: "teacher-prep",
        label: "Teacher Prep & ชีตฟรี 10 จุดหลอก",
        labelEn: "Teacher Prep & Free 10-Trap PDF",
        description: "เพลงช่วยจำ พ.ร.บ. + คลังติวสอบครูผู้ช่วย + ชีต PDF โหลดฟรี",
        descriptionEn: "Mnemonic law songs, study clinic & free A4 trap cheat sheet",
        href: "/teacher-prep",
        badge: "โหลดฟรี 0฿",
        badgeEn: "Free PDF",
        badgeTone: "teal",
        icon: "scroll-text",
      },
    ],
    quickChipsTitleTh: "ทางลัดอีก 7 สนามซ้อมสอบ:",
    quickChipsTitleEn: "Quick-Jump 7 More Arenas:",
    quickChips: [
      { id: "kurupro", label: "KuruPro (คุรุสภา)", labelEn: "KuruPro (License)", href: "/KuruPro" },
      { id: "directorpro", label: "DirectorPro (ผอ.สพฐ.)", labelEn: "DirectorPro (OBEC)", href: "/DirectorPro" },
      { id: "icpro", label: "ICPro (ก.ล.ต. P1)", labelEn: "ICPro (SEC P1)", href: "/ICPro" },
      { id: "omsinpro", label: "OmsinPro (ออมสิน)", labelEn: "OmsinPro (GSB)", href: "/OmsinPro" },
      { id: "sobtongtin", label: "SobTongtin (ท้องถิ่น)", labelEn: "SobTongtin (Local)", href: "/SobTongtin" },
      { id: "m1pro", label: "M1Pro (เข้า ม.1)", labelEn: "M1Pro (Grade 7)", href: "/M1Pro" },
      { id: "m4pro", label: "M4Pro (เข้า ม.4)", labelEn: "M4Pro (Grade 10)", href: "/M4Pro" },
    ],
  },
  {
    id: "kids-media",
    number: "03",
    label: "Kids Media",
    labelTh: "สื่อเด็กเล็ก",
    thaiLabel: "สำหรับพ่อแม่ & ครูอนุบาล (3–7 ปี)",
    enSubtitle: "For Parents & Preschool Teachers",
    pillar: "edu",
    accentHex: "#D97706",
    hubHref: "/edu",
    items: [
      {
        id: "edu-verse",
        label: "AiAon Edu-Verse (ครบ 16 เล่ม)",
        labelEn: "AiAon Edu-Verse (16 Kits)",
        description: "สื่อเด็กเล็กไร้จอ Hybrid QR + นิทาน 6 แมว (โหลดฟรี 80 หน้า!)",
        descriptionEn: "16 Hybrid QR kids books + 9 songs (80 free printable pages!)",
        href: "/edu",
        badge: "เริ่ม 49฿",
        badgeEn: "From $3.90",
        badgeTone: "rose",
        icon: "paw-print",
      },
      {
        id: "edu-tr01",
        label: "สมุดคัดลายมือ TR01 + กระดานนิ้ว",
        labelEn: "TR01 Tracing Book + iPad Board",
        description: "ฝึกกล้ามเนื้อมัดเล็ก ก–ฮ / A–Z พร้อมเว็บฝึกเขียนนิ้วฟรีตลอดชีพ",
        descriptionEn: "Thai & ABC tracing sheets with interactive web writing board",
        href: "/edu/tr01",
        badge: "59฿",
        badgeEn: "Popular",
        badgeTone: "amber",
        icon: "book-open",
      },
      {
        id: "edu-cb01",
        label: "สมุดระบายสี 40 หน้า & แฟลชการ์ด",
        labelEn: "40-Page Coloring Book & Flashcards",
        description: "เส้นหนาขอบชัดสำหรับวัย 3–6 ปี คู่เว็บระบายสีและเสียงอ่าน TH/EN",
        descriptionEn: "Bold-line coloring pages + bilingual audio flashcards",
        href: "/edu/cb01",
        badge: "49฿",
        badgeEn: "Best Pick",
        badgeTone: "rose",
        icon: "sparkles",
      },
      {
        id: "edu-st01",
        label: "นิทานภาพ 2 ภาษา แก๊ง 6 แมว (ST01)",
        labelEn: "6-Cats Bilingual Storybook (ST01)",
        description: "นิทานฝึกวินัย EF พร้อมเสียงอ่าน TH/EN & ทดลองอ่านฟรี 5 หน้า",
        descriptionEn: "Bilingual EF storybook with QR audio narration & 5 free pages",
        href: "/edu/st01",
        badge: "ลองฟรี 5 หน้า",
        badgeEn: "5 Free Pages",
        badgeTone: "teal",
        icon: "cat",
      },
    ],
  },
  {
    id: "line-stickers",
    number: "04",
    label: "Studio & Creative",
    labelTh: "สตูดิโอ & สร้างสรรค์",
    thaiLabel: "สติกเกอร์ LINE 3D • ร้านเพลงช่วยจำ & BGM ว.PA • งานครีเอทีฟ",
    enSubtitle: "3D LINE Stickers • Mnemonic Songs & Royalty-Free BGM • Creative Studio",
    pillar: "studio",
    accentHex: "#7C3AED",
    hubHref: "/line-stickers",
    items: [
      {
        id: "studio-line-stickers",
        label: "สติกเกอร์ LINE 3D คาแรกเตอร์ครู & ทุกวงการ",
        labelEn: "Custom 3D LINE Stickers (All Professions)",
        description: "ปั้นคาแรกเตอร์ 3D จากรูปถ่ายจริง ดูแลจนขึ้น LINE STORE + ไฟล์ PNG พื้นใส",
        descriptionEn: "Pixar-style 3D LINE stickers from your photo + LINE STORE approval",
        href: "/line-stickers",
        badge: "เริ่ม 990฿",
        badgeEn: "From $29",
        badgeTone: "violet",
        icon: "sparkles",
      },
      {
        id: "studio-music-store",
        label: "ร้านเพลงช่วยจำ & BGM ว.PA ปลอดลิขสิทธิ์",
        labelEn: "Mnemonic Songs & Royalty-Free BGM Store",
        description: "อัลบั้มเพลงจำกฎหมายครู, เพลงเด็กอนุบาล & BGM ใส่คลิป ว.PA 100%",
        descriptionEn: "Teacher exam mnemonic songs, kids action tracks & royalty-free BGM",
        href: "/music-store",
        badge: "ปลอดลิขสิทธิ์",
        badgeEn: "Royalty-Free",
        badgeTone: "teal",
        icon: "music",
      },
      {
        id: "studio-music-templates",
        label: "Audio & DAW Templates (Cubase)",
        labelEn: "Audio & DAW Templates (Cubase)",
        description: "เทมเพลตงานเสียงและซาวด์ดีไซน์สำหรับครีเอเตอร์และงานดนตรี",
        descriptionEn: "Ready-to-use audio mixing & sound design templates for creators",
        href: "/music-templates",
        icon: "sliders",
      },
      {
        id: "studio-band-grooving",
        label: "School Band & Groove (งานครีเอทีฟดนตรี)",
        labelEn: "School Band & Groove (Creative Audio)",
        description: "โปรเจกต์ดนตรีโรงเรียน ซาวด์ประกอบ Backing Track และ AI Music",
        descriptionEn: "School band projects, backing tracks & AI music lab",
        href: "/band-grooving",
        icon: "radio",
      },
    ],
  },
  {
    id: "more",
    number: "",
    label: "More",
    labelTh: "เพิ่มเติม",
    thaiLabel: "ห้องเรียน ญ.ว., บริการเสริม & เกี่ยวกับครูอ้น",
    enSubtitle: "Classroom, Extra Services & About",
    pillar: "about",
    accentHex: "#64748B",
    items: [
      {
        id: "yw-music-classroom",
        label: "ห้องเรียนดนตรี ญ.ว. (สำหรับนักเรียน)",
        labelEn: "Y.W. Music Classroom Portal",
        description: "ห้องสอบ OMR 2B, ชีตสรุป-ใบงาน, เช็กคะแนน และห้องฝึกฟังดนตรี",
        descriptionEn: "OMR 2B exam room, study sheets, score check & music lab",
        href: "/class",
        badge: "ญ.ว.",
        badgeEn: "Y.W.",
        badgeTone: "blue",
        icon: "music",
      },
      {
        id: "student-vault",
        label: "Student Vault & พอร์ต TCAS 3D",
        labelEn: "Student Vault & 3D Portfolio",
        description: "Web Portfolio 3D ยื่นมหาวิทยาลัย & ระบบเช็คการบ้าน",
        descriptionEn: "Interactive 3D web portfolios & student homework trackers",
        href: "/student-vault",
        badge: "เริ่ม 129฿",
        badgeEn: "From $4.90",
        badgeTone: "rose",
        icon: "backpack",
      },
      {
        id: "ai-caretaker",
        label: "AI Caretaker (บอทแอดมิน 24 ชม.)",
        labelEn: "AI Caretaker (24/7 Bot)",
        description: "แอดมิน AI ตอบแชต ตรวจสลิป เฝ้าระวังร้านค้า 24 ชม.",
        descriptionEn: "24/7 AI assistant for auto-replies, slip checks & monitoring",
        href: "/ai-caretaker",
        badge: "990฿/ด.",
        badgeEn: "$29/mo",
        badgeTone: "teal",
        icon: "shield-check",
      },
      {
        id: "enterprise",
        label: "Custom Enterprise (รับทำระบบ)",
        labelEn: "Custom Enterprise",
        description: "รับออกแบบและพัฒนาระบบโรงเรียน/องค์กรตามโจทย์จริง",
        descriptionEn: "Bespoke web apps & AI automation for schools & SMEs",
        href: "/services",
        icon: "briefcase",
      },
      ...(NAVBAR_FLAGS.showAcademy
        ? [
            {
              id: "academy",
              label: "AiAon Academy",
              labelEn: "AiAon Academy",
              description: "คอร์สเรียนออนไลน์ AI & การเขียนโปรแกรมเพื่อการศึกษา",
              descriptionEn: "Online courses on AI & practical coding for educators",
              href: "/academy",
              badge: "เปิดใหม่",
              badgeEn: "New",
              badgeTone: "blue" as const,
              icon: "graduation-cap" as const,
            },
          ]
        : []),
      {
        id: "story",
        label: "เกี่ยวกับครูอ้น & ปรัชญา AiAon",
        labelEn: "About Kru Aon & Philosophy",
        description: "เรื่องราว Teacher · Musician · Maker & Creative Laziness",
        descriptionEn: "Meet Kru Aon: Teacher · Musician · Maker",
        href: "/about",
        icon: "user-round",
      },
      {
        id: "legal",
        label: "เงื่อนไข & นโยบาย PDPA",
        labelEn: "Legal & PDPA Compliance",
        description: "เงื่อนไขการใช้งาน, นโยบายความเป็นส่วนตัว และคืนเงิน",
        descriptionEn: "Terms of service, privacy policy (PDPA) & refund terms",
        href: "/terms",
        icon: "scroll-text",
      },
    ],
  },
];
