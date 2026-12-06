/**
 * 🧭 AiAon Tech — 4-Flagship Customer-First Navigation Registry (V3.0)
 * Single Source of Truth driving Desktop Mega Menu & Mobile Drawer.
 * 4 Revenue Flagships:
 *   01 ระบบงานครู (สำหรับครูบรรจุแล้ว)
 *   02 สอบครูผู้ช่วย (สนามซ้อม KruRank + เพลงจำ พ.ร.บ.)
 *   03 สื่อเด็กเล็ก (Edu-Verse สำหรับพ่อแม่ & ครูอนุบาล)
 *   04 สติกเกอร์ 3D (บุคคลทุกวงการ — Direct Link 1 คลิก)
 *   + เพิ่มเติม (รวมบริการเสริม & เกี่ยวกับครูอ้นครบทุกหน้า 0 ลิงก์หาย)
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

export interface NavPillarGroup {
  id: string;
  number: string;
  label: string;
  labelTh: string;
  thaiLabel: string;
  enSubtitle: string;
  pillar: PillarId;
  accentHex: string;
  /** When set, renders as a 1-click direct link instead of a dropdown */
  directHref?: string;
  directBadge?: string;
  directBadgeEn?: string;
  directBadgeTone?: "blue" | "amber" | "violet" | "teal" | "rose";
  items: NavRegistryItem[];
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
    items: [
      {
        id: "digital-vault",
        label: "Digital Vault (20 ระบบ)",
        labelEn: "Digital Vault (20 Systems)",
        description: "คลังระบบงานโรงเรียน Google Apps Script 0฿/เดือน",
        descriptionEn: "0-Baht Google Apps Script automation systems for schools",
        href: "/digital-vault",
        badge: "ขายดีอันดับ 1",
        badgeEn: "Popular",
        badgeTone: "amber",
        icon: "database",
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
    label: "Teacher Exam",
    labelTh: "สอบครูผู้ช่วย",
    thaiLabel: "สนามซ้อม KruRank & เพลงจำ พ.ร.บ.",
    enSubtitle: "Exam Simulator & Mnemonic Songs",
    pillar: "audio",
    accentHex: "#0F766E",
    items: [
      {
        id: "krurank",
        label: "KruRank สนามซ้อมสอบ AI",
        labelEn: "KruRank Exam Simulator",
        description: "เว็บแอปซ้อมสอบครูผู้ช่วย จับเวลา วิเคราะห์จุดหลอก + อันดับประเทศ",
        descriptionEn: "Teacher exam prep simulator with timer & live leaderboard",
        href: "/krurank",
        badge: "สนามซ้อม",
        badgeEn: "Live App",
        badgeTone: "blue",
        icon: "crown",
      },
      {
        id: "teacher-prep",
        label: "Teacher Prep Clinic (แพ็กคู่หูสอบติด)",
        labelEn: "Teacher Prep Clinic & Study Songs",
        description: "อัลบั้มเพลงช่วยจำ พ.ร.บ. + กลุ่มส่งข้อสอบรายวัน + KruRank PRO",
        descriptionEn: "Mnemonic law song albums, daily exam drills & KruRank PRO",
        href: "/teacher-prep",
        badge: "สอบติดไว",
        badgeEn: "Fast Track",
        badgeTone: "amber",
        icon: "target",
      },
      {
        id: "prep-free-sheet",
        label: "ชีตสรุป 10 จุดดักหลอก พ.ร.บ. (PDF)",
        labelEn: "10 Exam Traps Summary Sheet (PDF)",
        description: "สรุป 1 หน้า A4 พริ้นต์ขาว-ดำอ่านทวนหน้าห้องสอบได้ทันที",
        descriptionEn: "Free 1-page printable A4 cheat sheet for exam traps",
        href: "/downloads/AiAon_10_Traps_Teacher_Prep_1Page.pdf",
        badge: "โหลดฟรี 0฿",
        badgeEn: "Free PDF",
        badgeTone: "teal",
        icon: "scroll-text",
      },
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
    items: [
      {
        id: "edu-verse",
        label: "AiAon Edu-Verse (ครบ 16 เล่ม)",
        labelEn: "AiAon Edu-Verse (16 Kits)",
        description: "สื่อเด็กเล็กไร้จอ Hybrid QR + นิทาน 6 แมว (โหลดฟรี 80 หน้า!)",
        descriptionEn: "16 Hybrid QR kids books + 6 songs (80 free printable pages!)",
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
        id: "kids-music",
        label: "เพลงเด็กเล็ก & ร้านเพลงลิขสิทธิ์",
        labelEn: "Kids Action Songs & Music Store",
        description: "เพลงท่าทางอนุบาล ชีตเนื้อเพลงฟรี & BGM ปลอดลิขสิทธิ์ 100%",
        descriptionEn: "Kindergarten action songs with lyric sheets & royalty-free BGM",
        href: "/music-store",
        badge: "ฟังฟรี 35 วิ",
        badgeEn: "Preview",
        badgeTone: "teal",
        icon: "music",
      },
    ],
  },
  {
    id: "line-stickers",
    number: "04",
    label: "3D Stickers",
    labelTh: "สติกเกอร์ 3D",
    thaiLabel: "บุคคลทุกวงการ • ปั้นจากรูปจริง",
    enSubtitle: "Custom 3D LINE Stickers (All Professions)",
    pillar: "studio",
    accentHex: "#7C3AED",
    directHref: "/line-stickers",
    directBadge: "เริ่ม 990฿",
    directBadgeEn: "From $29",
    directBadgeTone: "violet",
    items: [],
  },
  {
    id: "more",
    number: "",
    label: "More",
    labelTh: "เพิ่มเติม",
    thaiLabel: "บริการเสริม, พอร์ต ม.6 & เกี่ยวกับครูอ้น",
    enSubtitle: "Extra Services, Audio & About",
    pillar: "about",
    accentHex: "#64748B",
    items: [
      {
        id: "music-store",
        label: "AiAon Audio • ร้านเพลง & BGM ว.PA",
        labelEn: "AiAon Audio • Music & BGM Store",
        description: "BGM คลิปการสอน ว.PA ปลอดลิขสิทธิ์ 100% & เพลงเด็ก",
        descriptionEn: "Royalty-free BGM for teaching videos & study-aid songs",
        href: "/music-store",
        badge: "ปลอดลิขสิทธิ์",
        badgeEn: "Royalty-Free",
        badgeTone: "teal",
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
      {
        id: "music-templates",
        label: "Audio & DAW Templates",
        labelEn: "Audio & DAW Templates",
        description: "เทมเพลตงานเสียงและซาวด์ดีไซน์สำหรับครีเอเตอร์",
        descriptionEn: "Ready-to-use audio mixing & sound design templates",
        href: "/music-templates",
        icon: "sliders",
      },
      {
        id: "band-grooving",
        label: "School Band & Groove",
        labelEn: "School Band & Groove",
        description: "โปรเจกต์ดนตรีโรงเรียน ซาวด์ประกอบ และ AI Music",
        descriptionEn: "School band projects, backing tracks & AI music lab",
        href: "/band-grooving",
        icon: "radio",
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
        id: "brand-kit",
        label: "Brand Kit V2.0 (Press Kit)",
        labelEn: "Brand Kit V2.0 (Press Kit)",
        description: "ดาวน์โหลดโลโก้ Outlined SVG & PNG ทั้ง 4 เสา (.ZIP)",
        descriptionEn: "Download official Outlined SVG & PNG logos for all 4 pillars",
        href: "/brand/AiAon_Brand_Kit_v2.0.zip",
        badge: "V2.0",
        badgeEn: "V2.0",
        badgeTone: "blue",
        icon: "sparkles",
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
