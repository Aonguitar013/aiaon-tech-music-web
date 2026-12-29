/**
 * 🧭 AiAon Tech — 4-Flagship Customer-First Navigation Registry (V3.0)
 * Single Source of Truth driving Desktop Mega Menu & Mobile Drawer.
 * 4 Revenue Flagships:
 *   01 ระบบงานครู (สำหรับครูบรรจุแล้ว)
 *   02 สอบครูผู้ช่วย (สนามซ้อม KruRank + เพลงจำ พ.ร.บ.)
 *   03 สื่อเด็กเล็ก (Edu-Verse สำหรับพ่อแม่ & ครูอนุบาล)
 *   04 สตูดิโอ & งานสร้างสรรค์ (สติกเกอร์ LINE 3D • ร้านเพลงช่วยจำ & BGM ว.PA • งานครีเอทีฟ)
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
    label: "Exam Arenas (11)",
    labelTh: "สนามซ้อมสอบ (11)",
    thaiLabel: "ครบ 11 สนามซ้อม (TCAS • ราชการ • คุรุสภา • ผู้บริหาร • ก.ล.ต. • ตำรวจ • ม.1/ม.4)",
    enSubtitle: "11 Live Exam Simulators (5,540 4D Questions)",
    pillar: "audio",
    accentHex: "#0F766E",
    items: [
      {
        id: "arenas-hub",
        label: "ศูนย์รวมสนามซ้อมสอบ (ครบ 11 สนาม)",
        labelEn: "Exam Arena Hub (All 11 Arenas)",
        description: "เทียบครบ 11 สนาม 5,540 ข้อสอบ 4 มิติ • OMR 2B • ตีบอส • ดวล 1v1 • ชีตสรุปลายมือ",
        descriptionEn: "Explore all 11 exam arenas, 5,540 4D questions & free daily practice",
        href: "/arenas",
        badge: "รวม 11 สนาม",
        badgeEn: "All 11",
        badgeTone: "amber",
        icon: "sparkles",
      },
      {
        id: "tgatpro",
        label: "TGATPro — สอบ TGAT 1-2-3 (TCAS)",
        labelEn: "TGATPro — TCAS TGAT 1-2-3",
        description: "400 ข้อครบ 3 พาร์ท (อังกฤษ/เหตุผล/สมรรถนะ 1.0 เต็ม) + Full Mock 100 ข้อ/90 นาที",
        descriptionEn: "400 TCAS TGAT 1-2-3 questions + 90-min Full Mock & target faculty score",
        href: "/TGATPro",
        badge: "ใหม่ล่าสุด",
        badgeEn: "New",
        badgeTone: "amber",
        icon: "graduation-cap",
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
        id: "kurupro",
        label: "KuruPro — ใบประกอบวิชาชีพครู (คุรุสภา)",
        labelEn: "KuruPro — Teacher License (Kurusapa)",
        description: "300 ข้อ 5 มาตรฐาน 5 ตัวเลือก ก–จ ตรงเกณฑ์ล่าสุดคุรุสภา คว้า B-License",
        descriptionEn: "300 5-option Kurusapa teacher license questions with 4D explanations",
        href: "/KuruPro",
        badge: "ใหม่!",
        badgeEn: "New",
        badgeTone: "blue",
        icon: "graduation-cap",
      },
      {
        id: "directorpro",
        label: "DirectorPro — ผู้บริหารสถานศึกษา สพฐ.",
        labelEn: "DirectorPro — School Director (OBEC)",
        description: "400 ข้อครบ 4 หมวด ก.ค.ศ. (กฎหมาย/4 ฝ่าย/ผู้นำ/เคส) + Adaptive iPad",
        descriptionEn: "400 OBEC School Director & Deputy Director questions + Adaptive iPad",
        href: "/DirectorPro",
        badge: "มาใหม่",
        badgeEn: "New",
        badgeTone: "violet",
        icon: "crown",
      },
      {
        id: "icpro",
        label: "ICPro — ใบอนุญาต ก.ล.ต. (P1)",
        labelEn: "ICPro — SEC IC Plain (P1)",
        description: "400 ข้อคำนวณตรวจสูตรเป๊ะ + Dual-Cutoff ก.ล.ต. (รวม ≥70% & จรรยาบรรณ ≥70%)",
        descriptionEn: "400 SEC IC Plain P1 questions with official Dual-Cutoff check",
        href: "/ICPro",
        badge: "มาใหม่",
        badgeEn: "New",
        badgeTone: "teal",
        icon: "shield-check",
      },
      {
        id: "omsinpro",
        label: "OmsinPro — ธนาคารออมสิน",
        labelEn: "OmsinPro — GSB Bank Exam",
        description: "400 ข้อ ครบ 4 สายงานออมสิน คณิตการเงิน อังกฤษแบงก์ & Service Mind",
        descriptionEn: "400 GSB bank exam questions across all 4 career tracks",
        href: "/OmsinPro",
        badge: "รัฐวิสาหกิจ",
        badgeEn: "GSB",
        badgeTone: "rose",
        icon: "briefcase",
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
        id: "sobtongtin",
        label: "SobTongtin — สอบท้องถิ่น (กสถ.)",
        labelEn: "SobTongtin — Local Gov Exam",
        description: "400 ข้อ กฎหมายท้องถิ่นครบ 11 ฉบับ + รองรับ 3 ตำแหน่ง 10 เขต",
        descriptionEn: "400 Local Government questions covering all 11 Thai local laws",
        href: "/SobTongtin",
        badge: "11 กฎหมาย",
        badgeEn: "11 Laws",
        badgeTone: "violet",
        icon: "scroll-text",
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
        id: "m1pro",
        label: "M1Pro — สอบเข้า ม.1 (ป.6)",
        labelEn: "M1Pro — Grade 7 Entrance",
        description: "ครบ 5 วิชาหลัก 300 ข้อ (คณิต วิทย์ อังกฤษ ไทย สังคม) + Gifted/EP",
        descriptionEn: "300 questions across 5 core subjects for M.1 Gifted/EP prep",
        href: "/M1Pro",
        badge: "เข้า ม.1",
        badgeEn: "M.1",
        badgeTone: "blue",
        icon: "graduation-cap",
      },
      {
        id: "m4pro",
        label: "M4Pro — สอบเข้า ม.4 (ม.3)",
        labelEn: "M4Pro — Grade 10 Entrance",
        description: "ครบ 5 วิชาหลัก 300 ข้อ ระดับ Gifted / เตรียมอุดมฯ / วมว.",
        descriptionEn: "300 questions across 5 core subjects for M.4 Gifted/Prep",
        href: "/M4Pro",
        badge: "เข้า ม.4",
        badgeEn: "M.4",
        badgeTone: "teal",
        icon: "graduation-cap",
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
    label: "Studio & Creative",
    labelTh: "สตูดิโอ & สร้างสรรค์",
    thaiLabel: "สติกเกอร์ LINE 3D คาแรกเตอร์ครู • ร้านเพลงช่วยจำ & BGM ว.PA • งานครีเอทีฟ",
    enSubtitle: "3D LINE Stickers • Mnemonic Songs & Royalty-Free BGM • Creative Studio",
    pillar: "studio",
    accentHex: "#7C3AED",
    items: [
      {
        id: "studio-line-stickers",
        label: "สติกเกอร์ LINE 3D คาแรกเตอร์ครู & ทุกวงการ",
        labelEn: "Custom 3D LINE Stickers (All Professions)",
        description: "ปั้นคาแรกเตอร์ 3D จากรูปถ่ายจริง ดูแลจนขึ้น LINE STORE + แถมไฟล์ PNG พื้นใส",
        descriptionEn: "Pixar-style 3D LINE stickers from your photo + LINE STORE approval & PNGs",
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
        description: "อัลบั้มเพลงจำกฎหมายครู, เพลงเด็กอนุบาล & BGM ใส่คลิป ว.PA ปลอดลิขสิทธิ์ 100%",
        descriptionEn: "Teacher exam mnemonic songs, kids action tracks & royalty-free V.PA BGM",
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
    thaiLabel: "บริการเสริม, พอร์ต ม.6 & เกี่ยวกับครูอ้น",
    enSubtitle: "Extra Services, Audio & About",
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
