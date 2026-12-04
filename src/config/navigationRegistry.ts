/**
 * 🧭 AiAon Tech — 4-Pillar International Mega Navigation Registry (V2.2)
 * Single Source of Truth driving Desktop 2-Column Mega Menu & Mobile Accordion.
 * Every href is verified against real Next.js App Router pages in src/app/.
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
  thaiLabel: string;
  enSubtitle: string;
  pillar: PillarId;
  accentHex: string;
  items: NavRegistryItem[];
}

export const NAVIGATION_PILLARS: NavPillarGroup[] = [
  {
    id: "products",
    number: "01",
    label: "Products",
    thaiLabel: "ระบบ & เทคโนโลยี",
    enSubtitle: "Systems & Automation",
    pillar: "tech",
    accentHex: "#2563EB",
    items: [
      {
        id: "digital-vault",
        label: "Digital Vault (20 ระบบ)",
        labelEn: "Digital Vault (20 Systems)",
        description: "คลังระบบงานโรงเรียน Google Apps Script 0-Baht",
        descriptionEn: "0-Baht Google Apps Script automation systems for schools",
        href: "/digital-vault",
        badge: "Popular",
        badgeEn: "Popular",
        badgeTone: "amber",
        icon: "database",
      },
      {
        id: "krurank",
        label: "KruRank AI",
        labelEn: "KruRank AI",
        description: "ซ้อมสอบ AI วิเคราะห์จุดหลอก + ทำเนียบว่าที่ครูผู้ช่วย",
        descriptionEn: "AI exam simulator & smart teacher-prep leaderboard",
        href: "/krurank",
        badge: "AI App",
        badgeEn: "AI App",
        badgeTone: "blue",
        icon: "crown",
      },
      {
        id: "bundles",
        label: "แพ็กเกจเหมาสุดคุ้ม (Bundles)",
        labelEn: "Value Bundles (Save 51%)",
        description: "ประหยัดสูงสุด 51% ปลดล็อกระบบโรงเรียนยกชุด",
        descriptionEn: "Save up to 51% with all-in-one school system bundles",
        href: "/bundles",
        badge: "คุ้มสุด",
        badgeEn: "Best Value",
        badgeTone: "violet",
        icon: "sparkles",
      },
      {
        id: "ai-caretaker",
        label: "AI Caretaker",
        labelEn: "AI Caretaker",
        description: "แอดมิน AI ตอบแชท ตรวจสลิป เฝ้าระวังร้านค้า 24 ชม.",
        descriptionEn: "24/7 AI assistant for auto-replies, slip checks & monitoring",
        href: "/ai-caretaker",
        badge: "990฿/ด.",
        badgeEn: "$29/mo",
        badgeTone: "teal",
        icon: "shield-check",
      },
      {
        id: "enterprise",
        label: "Custom Enterprise",
        labelEn: "Custom Enterprise",
        description: "รับออกแบบและพัฒนาระบบโรงเรียน/องค์กรตามโจทย์จริง",
        descriptionEn: "Bespoke web apps & AI automation for schools & SMEs",
        href: "/services",
        icon: "briefcase",
      },
    ],
  },
  {
    id: "education",
    number: "02",
    label: "Education",
    thaiLabel: "สื่อ & สถาบัน",
    enSubtitle: "Kids Media & Learning",
    pillar: "edu",
    accentHex: "#D97706",
    items: [
      {
        id: "edu-verse",
        label: "AiAon Edu-Verse",
        labelEn: "AiAon Edu-Verse",
        description: "สื่อเด็กเล็ก Hybrid QR ครบ 16 เล่ม + 6 เพลง (ฟรี 80 หน้า!)",
        descriptionEn: "16 Hybrid QR kids books + 6 songs (80 free printable pages!)",
        href: "/edu",
        badge: "เริ่ม 49฿",
        badgeEn: "From $3.90",
        badgeTone: "rose",
        icon: "paw-print",
      },
      {
        id: "playbook",
        label: "AI Teacher Playbook (100 ข้อ)",
        labelEn: "AI Teacher Playbook (100 Prompts)",
        description: "Living Book เสกงานครูใน 5 นาที ก๊อปปี้สด & เซฟ PDF A4 ฟรี!",
        descriptionEn: "Interactive Living Book with 1-click AI prompts & free A4 PDF",
        href: "/playbook",
        badge: "อ่านฟรี 0฿",
        badgeEn: "Free Read",
        badgeTone: "teal",
        icon: "scroll-text",
      },
      {
        id: "ebooks",
        label: "E-Books & Research",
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
        id: "teacher-prep",
        label: "Teacher Prep Clinic",
        labelEn: "Teacher Prep Clinic",
        description: "ติวสอบครูผู้ช่วย AI & อัลบั้มเพลงช่วยจำ พ.ร.บ.",
        descriptionEn: "AI exam coaching & mnemonic song albums for teacher exams",
        href: "/teacher-prep",
        badge: "สอบติดไว",
        badgeEn: "Fast Track",
        badgeTone: "blue",
        icon: "target",
      },
      {
        id: "student-vault",
        label: "Student Vault & TCAS 3D",
        labelEn: "Student Vault & 3D Portfolio",
        description: "Web Portfolio 3D ยื่นมหาวิทยาลัย & ระบบเช็คการบ้าน",
        descriptionEn: "Interactive 3D web portfolios & student homework trackers",
        href: "/student-vault",
        badge: "เริ่มต้น 129฿",
        badgeEn: "From $4.90",
        badgeTone: "rose",
        icon: "backpack",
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
    ],
  },
  {
    id: "studio",
    number: "03",
    label: "Studio",
    thaiLabel: "เสียง & อาร์ต 3D",
    enSubtitle: "Audio & 3D Art",
    pillar: "studio",
    accentHex: "#7C3AED",
    items: [
      {
        id: "line-stickers",
        label: "AiAon Studio • สติกเกอร์ LINE 3D",
        labelEn: "AiAon Studio • 3D LINE Stickers",
        description: "ปั้นสติกเกอร์ LINE 3D จากรูปจริง & คลัง 30+ On Sale",
        descriptionEn: "Custom 3D LINE stickers from photos & 30+ packs on sale",
        href: "/line-stickers",
        badge: "🔥 ฮิต! 990฿+",
        badgeEn: "🔥 Hot $29+",
        badgeTone: "violet",
        icon: "cat",
      },
      {
        id: "music-store",
        label: "AiAon Audio • ร้านเพลง & BGM ว.PA",
        labelEn: "AiAon Audio • Music & BGM Store",
        description: "ร้านเพลงช่วยจำกฎหมายครู & BGM คลิป ว.PA ปลอดลิขสิทธิ์",
        descriptionEn: "Royalty-free BGM for teaching videos & study-aid songs",
        href: "/music-store",
        badge: "ปลอดลิขสิทธิ์",
        badgeEn: "Royalty-Free",
        badgeTone: "teal",
        icon: "music",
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
    ],
  },
  {
    id: "about",
    number: "04",
    label: "About",
    thaiLabel: "เกี่ยวกับเรา",
    enSubtitle: "Story & Brand",
    pillar: "about",
    accentHex: "#92400E",
    items: [
      {
        id: "story",
        label: "The Story of AiAon",
        labelEn: "The Story of AiAon",
        description: "เรื่องราวของครูอ้น: Teacher · Musician · Maker",
        descriptionEn: "Meet Kru Aon: Teacher · Musician · Maker",
        href: "/about",
        icon: "user-round",
      },
      {
        id: "philosophy",
        label: "Creative Laziness Philosophy",
        labelEn: "Creative Laziness Philosophy",
        description: "สร้างระบบ AI อัตโนมัติ เพื่อคืนเวลาให้ชีวิต",
        descriptionEn: "Automate repetitive work with AI to reclaim human time",
        href: "/about#philosophy",
        icon: "zap",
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
        label: "Legal & PDPA Compliance",
        labelEn: "Legal & PDPA Compliance",
        description: "เงื่อนไขการใช้งาน, นโยบายความเป็นส่วนตัว และคืนเงิน",
        descriptionEn: "Terms of service, privacy policy (PDPA) & refund terms",
        href: "/terms",
        icon: "scroll-text",
      },
    ],
  },
];
