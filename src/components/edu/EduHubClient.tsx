"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Printer,
  QrCode,
  Layers,
  Gift,
  CheckCircle2,
  Zap,
  Home,
  School,
  Download,
  Scissors,
  HeartHandshake,
  BookOpenCheck,
  Filter,
} from "lucide-react";
import { FaLine } from "react-icons/fa6";
import { EDU_CATALOG, getEduOrderLineUrl } from "@/lib/eduCatalog";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import { TrustGuaranteeBox } from "@/components/ui/TrustGuaranteeBox";
import { EduWorksheetFlatlayShowcase } from "@/components/edu/EduWorksheetFlatlayShowcase";
import { EduConnectedJourneyStudio } from "@/components/edu/EduConnectedJourneyStudio";
import { EduEnCollectionShowcase } from "@/components/edu/EduEnCollectionShowcase";

type AudienceMode = "home" | "class";
type GoalFilterId =
  | "all"
  | "tr01"
  | "fc01"
  | "cb01"
  | "st01"
  | "sn01"
  | "bb01"
  | "rt01"
  | "ef01"
  | "mu01"
  | "vl01"
  | "ac01";

const GOAL_FILTERS: {
  id: GoalFilterId;
  age: string;
  goal: string;
  emoji: string;
  desc: string;
}[] = [
  {
    id: "all",
    age: "ทุกช่วงวัย 3–7 ปี",
    goal: "ครบทั้ง 16 เล่ม Live!",
    emoji: "👑",
    desc: "แสดงสื่อการสอน นิทานภาพ สมุดระบายสี แฟลชการ์ด & คัดลายมือ Hybrid QR ครบทั้งหมด 16 ชุด (แจกฟรีรวม 80 หน้า • เริ่ม 49฿!)",
  },
  {
    id: "tr01",
    age: "NEW • 3–6 ปี • 59฿",
    goal: "คัดลายมือ ก–ฮ, A–Z & 0–20 (40 หน้า)",
    emoji: "✏️",
    desc: "NEW! สมุดคัดลายมือเส้นประแก๊ง 6 แมว 40 หน้า (ลากเส้นพื้นฐาน + ก–ฮ ครบ 44 ตัว + A–Z + ตัวเลข) + กระดานฝึกเขียนนิ้วบนจอฟรี!",
  },
  {
    id: "fc01",
    age: "NEW • 3–6 ปี • 59฿",
    goal: "แฟลชการ์ด 2 ภาษา 48 ใบ",
    emoji: "🃏",
    desc: "NEW! ชุดแฟลชการ์ดคำศัพท์ & พลังใจ 2 ภาษาแก๊ง 6 แมว 48 การ์ดตัดเล่น + คำอ่านโฟนิกส์ + เว็บการ์ดกดฟังเสียง TH/EN & เกมควิซฟรี!",
  },
  {
    id: "cb01",
    age: "NEW • 3–6 ปี • 49฿",
    goal: "สมุดระบายสีแก๊ง 6 แมว (40 หน้า)",
    emoji: "🖍️",
    desc: "NEW! สมุดระบายสีเส้นหนาขอบชัด 40 หน้า (36 ภาพแก๊ง 6 แมว + คำศัพท์ 2 ภาษา + ประโยคพลังใจ + ใบประกาศฯ) พร้อมเว็บระบายสีออนไลน์ฟรี!",
  },
  {
    id: "st01",
    age: "นิทาน • 3–6 ปี",
    goal: "นิทานภาพแก๊ง 6 แมว ครบ 6/6 เล่ม!",
    emoji: "📖",
    desc: "🏆 Season 1 ครบ 6/6 เล่ม! นิทานภาพสีน้ำ 16 หน้า (ST01–ST06) ครบทั้ง 6 คาแรกเตอร์ + เว็บเสียงเล่านิทาน TH/EN & เกมประกอบฟรีทุกเล่ม!",
  },
  {
    id: "sn01",
    age: "LV2 • 5–7 ปี",
    goal: "ติวสอบเข้า ป.1 / Mock Exam 20 ข้อ",
    emoji: "🎓",
    desc: "NEW Level 2! ครบ 4 วิชาสอบเข้า ป.1 (คณิต, บล็อก 3D, ภาษา, วิทย์) + Mock Exam 20 ข้อ & เว็บอ่านโจทย์ให้ฟัง!",
  },
  {
    id: "ac01",
    age: "วัย 3–6 ปี",
    goal: "ศิลปะ & พลังใจ SEL / เด็กขี้อาย",
    emoji: "🎨",
    desc: "จานสี 6 อารมณ์ + วาดรูป 4 ขั้น + ผสมแม่สี + หุ่นนิ้วมือ & แอนิเมชันหายใจ 4-4-4 กับน้องดำ",
  },
  {
    id: "vl01",
    age: "วัย 3–6 ปี",
    goal: "โฟนิกส์ A–Z / คำศัพท์ 2 ภาษา",
    emoji: "🗺️",
    desc: "กดฟังเสียงโฟนิกส์ A–Z + คำศัพท์ 6 หมวด 36 คำ + ผสมคำ CVC + 27 แฟลชการ์ดตัดเล่นกับน้องบ๊อบ",
  },
  {
    id: "bb01",
    age: "วัย 3–5 ปี",
    goal: "ฝึกลีลามือ / ไม่ยอมแปรงฟัน",
    emoji: "🪥",
    desc: "แก้ปัญหาลูกงอแงตอนแปรงฟัน & ฝึกกล้ามเนื้อมัดเล็กด้วยบอร์ดแปรงฟัน P15 + การ์ดตีนตุ๊กแก 45 ชิ้น",
  },
  {
    id: "rt01",
    age: "วัย 3–6 ปี",
    goal: "แก้ลูกงอแงตอนเช้า / สร้างวินัย",
    emoji: "⏰",
    desc: "เลิกบ่นซ้ำด้วยตารางกิจวัตร 3 ช่วงเวลา + ขวดโหล 20 ดาว + นาฬิกาจับเวลาแม่ใหญ่",
  },
  {
    id: "ef01",
    age: "วัย 4–6 ปี",
    goal: "ฝึกสมอง EF / เตรียม ป.1",
    emoji: "🧠",
    desc: "อัปสกิลสมาธิ โค้ดดิ้งไร้จอ และซูโดกุภาพ 4×4 คู่นาฬิกา Focus Timer น้องแซลมอน",
  },
  {
    id: "mu01",
    age: "วัย 4–6 ปี",
    goal: "ดนตรีเสียงจริง / ฝึกจังหวะ",
    emoji: "🎵",
    desc: "ปูพื้นฐานจังหวะและโน้ตดนตรีจากศูนย์ คู่ห้องซ้อม 6 แทร็กเสียงจริง 70/95 BPM น้องข้าวต้ม",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Download,
    colorBg: "bg-amber-100 text-amber-800 border-amber-200",
    title: "โหลดไฟล์ PDF ทันที",
    desc: "รับลิงก์ไฟล์ความละเอียดสูงทันทีหลังโอน หรือกดโหลดชุดทดลองฟรี 75 หน้า (ครบ 15 เล่ม) ไปลองปริ้นท์ดูก่อน 0 ฿",
  },
  {
    step: "02",
    icon: Printer,
    colorBg: "bg-sky-100 text-sky-800 border-sky-200",
    title: "ปริ้นท์ A4 / US Letter (มีขาวดำประหยัดหมึก)",
    desc: "ทุกชุดแถมไฟล์ขาว-ดำเส้นคมประหยัดหมึก ปริ้นท์ที่บ้านหรือร้านถ่ายเอกสารได้ไม่ตกขอบ 100%",
  },
  {
    step: "03",
    icon: Scissors,
    colorBg: "bg-rose-100 text-rose-800 border-rose-200",
    title: "เคลือบใสติดตีนตุ๊กแกเล่นซ้ำได้ตลอดปี",
    desc: "เผื่อขอบเจาะรู 20mm เข้าห่วงพกไปร้านอาหารได้ + สแกน QR เปิดนาฬิกาจับเวลาบนมือถือคู่กระดาษ",
  },
];

export function EduHubClient() {
  const { lang, t } = useSiteLang();
  const [audience, setAudience] = useState<AudienceMode>("home");
  const [selectedGoal, setSelectedGoal] = useState<GoalFilterId>("all");

  const filteredCatalog =
    selectedGoal === "all"
      ? EDU_CATALOG
      : selectedGoal === "st01"
        ? EDU_CATALOG.filter((item) => item.slug.startsWith("st"))
        : EDU_CATALOG.filter((item) => item.slug === selectedGoal);

  const activeGoalMeta =
    GOAL_FILTERS.find((g) => g.id === selectedGoal) ?? GOAL_FILTERS[0];

  const handleSelectAudience = (mode: AudienceMode) => {
    setAudience(mode);
    const el = document.getElementById("catalog");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="w-full overflow-x-hidden bg-[#FFFDF7] text-[#1E293B] -mt-4 md:-mt-8 pt-6 md:pt-10 pb-16 sm:pb-20 border-b border-amber-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12 sm:space-y-14">
        {/* ============================================================
            BLOCK 1: HERO — 3-SECOND PAIN POINT + DUAL-PATH (HOME / CLASS)
        ============================================================ */}
        <section className="relative rounded-3xl border border-amber-200/90 bg-gradient-to-br from-[#FEF9EF] via-white to-[#FFF5F5] overflow-hidden shadow-lg shadow-amber-900/5">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-6 sm:p-10 space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <img
                  src="/brand/svg/aiaon-edu_lockup_horizontal_fullcolor-on-light.svg"
                  alt="AiAon Edu-Verse by AiAon Tech"
                  className="h-9 sm:h-11 w-auto"
                />
                <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>สื่อเด็กเล็ก 3–7 ปี (LV1 &amp; LV2 เตรียม ป.1) มาตรฐานครูตัวจริง</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-[#1E293B] leading-[1.2] tracking-tight">
                {t("เลิกบ่นซ้ำทุกเช้า!", "Stop Nagging Every Morning!")}{" "}
                <span className="text-rose-600">
                  {t("สื่อกิจกรรมไร้จอ + QR จับเวลา", "Screen-Free Kits + Hybrid QR Apps")}
                </span>{" "}
                {t("ที่ลูกหยิบเล่นเองได้ทุกวัน", "Kids Actually Love Using Daily")}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                {t(
                  "เปลี่ยนเวลาหน้าจอมือถือให้เป็นการเรียนรู้บนกระดาษที่ลูกสนุกจริง — ครบทั้ง ฝึกสมอง EF, ตารางสร้างวินัย 30 วัน, Busy Book, นิทานภาพ 6 เล่ม, สมุดระบายสี 40 หน้า & แฟลชการ์ด 48 ใบ โดยแก๊ง 6 แมว & ครูอ้น ได้ครบ TH/EN + สีและขาวดำประหยัดหมึกทุกชุด",
                  "Turn screen time into joyful hands-on learning — 15 teacher-crafted kits (Workbooks, 6 Watercolor Storybooks, 40-Page Coloring Book & 48 Bilingual Flashcards) starring The 6 Cats Squad. Every kit includes TH/EN + Color & Ink-Saving B&W PDFs!"
                )}
              </p>

              {/* Dual-Path Audience Buttons (Home vs Class) */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleSelectAudience("home")}
                  className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 sm:px-5 min-h-[44px] py-3 text-sm sm:text-base font-bold transition-all cursor-pointer shadow-md whitespace-nowrap ${
                    audience === "home"
                      ? "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/20"
                      : "bg-white hover:bg-rose-50 text-slate-900 border-2 border-rose-300"
                  }`}
                >
                  <span>
                    {t("🏠 พ่อแม่ (Home • เริ่ม 49฿)", "🏠 Parents (Home • From $2.99)")}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectAudience("class")}
                  className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 sm:px-5 min-h-[44px] py-3 text-sm sm:text-base font-bold transition-all cursor-pointer shadow-sm whitespace-nowrap ${
                    audience === "class"
                      ? "bg-sky-700 hover:bg-sky-800 text-white shadow-sky-500/20"
                      : "bg-white hover:bg-sky-50 text-slate-900 border-2 border-sky-300"
                  }`}
                >
                  <span>
                    {t("🏫 ครูอนุบาล (Class • ปริ้นต์ไม่อั้น)", "🏫 Teachers (Class • Unlimited)")}
                  </span>
                </button>
              </div>

              {/* Quick Freebie & Bundle Micro-Links */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm font-semibold">
                <a
                  href="#mission-passport"
                  className="inline-flex items-center gap-1.5 text-amber-800 hover:text-amber-950 underline underline-offset-4"
                >
                  <Download className="w-4 h-4 text-amber-600" />
                  <span>{t("โหลดฟรี! แผนที่สะสมภารกิจ 1 หน้า A4 + คลังฟรี 100 หน้า", "Free 1-Page Mission Passport + 100-Page Starter Pack")}</span>
                </a>
                <a
                  href="#mega-bundle"
                  className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-900 underline underline-offset-4"
                >
                  <Gift className="w-4 h-4 text-emerald-600" />
                  <span>{t("Boxset 9 ชุดใหญ่ 349฿ (Home) / 499฿ (Class) แถมสติกเกอร์แก๊ง 6 แมว!", "9-Product Boxset 349฿ (Home) / 499฿ (Class) + Free 6-Cats Stickers!")}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 relative h-full p-4 sm:p-6 lg:p-6 flex flex-col justify-center">
              <div className="relative rounded-2xl overflow-hidden border-2 border-amber-200/80 shadow-md bg-white">
                <img
                  src="/edu/hero-banner-6cats.webp"
                  alt="iAon Edu-Verse 6 Cats Squad — สื่อการสอนเด็กเล็ก Hybrid QR"
                  className="w-full h-auto object-cover aspect-[16/10] lg:aspect-[4/3]"
                />
                <div className="bg-white/95 backdrop-blur-sm border-t border-amber-100 px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-800">
                    👑 15 เล่ม Live (ใบงาน 7 + นิทาน 6 + ระบายสี + แฟลชการ์ด!)
                  </span>
                  <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 font-bold text-emerald-800 shrink-0">
                    ฟรี 75 หน้า!
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            BLOCK 1.5: 52-WEEK SERIES & MISSION PASSPORT 1-PAGE FREEBIE
        ============================================================ */}
        <section
          id="mission-passport"
          aria-label="แผนที่สะสมภารกิจ Mission Passport 1 หน้า A4 แจกฟรี"
          className="rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-[#FEF9EF] via-white to-[#FFF5F5] p-5 sm:p-7 shadow-md shadow-amber-900/5 scroll-mt-24"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-xs font-extrabold text-white">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("🎬 ซีรีส์แก๊ง 6 แมว 52 สัปดาห์ • เริ่ม EP.01 ศุกร์ที่ 8 ม.ค. 2570 (18:00 น.)", "🎬 52-Week 6-Cats Series • EP.01 Launches Fri Jan 8, 2027 (6:00 PM)")}</span>
                </span>
                <span className="inline-flex items-center rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
                  {t("แจกฟรี 0 ฿ • กดโหลดได้เลย", "100% Free • Instant PDF")}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
                {t(
                  "🗺️ แผนที่สะสมภารกิจแก๊ง 6 แมว (Mission Passport 1 หน้า A4)",
                  "🗺️ 6-Cats Mission Passport (1-Page Printable Reward Map)"
                )}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t(
                  "ปริ้นท์แปะตู้เย็นหรือโต๊ะอ่านหนังสือ ให้ลูกแปะดาว/ระบายสีสะสมครบ 12 ตอนแรกทุกเย็นวันศุกร์ (EP.01–EP.12) แจกฟรีทั้งไฟล์สีสดใส ขาวดำประหยัดหมึก และคู่มือเริ่มต้นใช้งาน 1 หน้าครับ",
                  "Print and stick on the fridge! Kids color or add a star every Friday as they complete EP.01–EP.12. Free instant download in Full Color, Ink-Saver B&W, plus 1-Page Quick Start Guide."
                )}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 shrink-0">
              <a
                href={
                  lang === "en"
                    ? "/edu/passport/AiAon_Mission_Passport_S1_EP01-12_EN_COLOR.pdf"
                    : "/edu/passport/AiAon_Mission_Passport_S1_EP01-12_COLOR.pdf"
                }
                download
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs sm:text-sm px-4 py-3 min-h-[44px] shadow-sm transition-colors"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{t("🎨 โหลดแผนที่ภารกิจ (สี A4)", "🎨 Mission Passport (Color)")}</span>
              </a>
              <a
                href={
                  lang === "en"
                    ? "/edu/passport/AiAon_Mission_Passport_S1_EP01-12_EN_BW.pdf"
                    : "/edu/passport/AiAon_Mission_Passport_S1_EP01-12_BW.pdf"
                }
                download
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-300 text-slate-900 font-bold text-xs sm:text-sm px-4 py-3 min-h-[44px] transition-colors"
              >
                <Printer className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{t("🖨️ แบบขาวดำประหยัดหมึก", "🖨️ Ink-Saver B&W")}</span>
              </a>
              <a
                href={
                  lang === "en"
                    ? "/edu/passport/AiAon_START_HERE_WELCOME_EN.pdf"
                    : "/edu/passport/AiAon_START_HERE_WELCOME_TH.pdf"
                }
                download
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs sm:text-sm px-4 py-3 min-h-[44px] transition-colors"
              >
                <BookOpenCheck className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{t("📖 คู่มือเริ่มต้น (1 หน้า)", "📖 Start Here Guide")}</span>
              </a>
            </div>
          </div>
        </section>

        {/* ============================================================
            BLOCK 2: CREATOR CREDIBILITY & TRUST STRIP
        ============================================================ */}
        <section
          aria-label="มาตรฐานการออกแบบโดยครูตัวจริง"
          className="rounded-3xl border border-amber-200/80 bg-white p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3.5">
              <img
                src="/images/kru_aon_edu_chibi.webp"
                alt="ครูอ้น & น้องแมว — AiAon Edu-Verse"
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover object-top border-2 border-amber-200 bg-[#FFFDF7] shadow-sm shrink-0"
              />
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
                  ออกแบบโดยครูตัวจริง • ตรวจโจทย์และภาพทุกหน้าโดยครูจริง • ขอบเจาะรู 20mm • การ์ดติดป้ายเลขหน้า
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  พัฒนาโดย <strong>ครูอ้น (จิรวัฒน์ เดชเส้ง)</strong> ครู ค.ศ.2 — ตรวจคำตอบทางคณิตศาสตร์ &amp; พัฒนาการเด็กเล็กครบทุกหน้า ไม่มีภาพเพี้ยนหรือโจทย์มั่ว
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800 shrink-0 self-start md:self-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>ปลอดภัยไร้โฆษณา 100%</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                icon: QrCode,
                accent: "bg-rose-50 text-rose-700 border-rose-200",
                title: "Hybrid QR บนกระดาษ",
                desc: "สแกนเปิด Focus Timer, Routine Timer หรือนาฬิกาแปรงฟัน 2 นาที ไร้โฆษณาบนมือถือทันที",
              },
              {
                icon: ShieldCheck,
                accent: "bg-amber-50 text-amber-800 border-amber-200",
                title: "ตรวจโจทย์และภาพทุกหน้าโดยครูจริง",
                desc: "เขาวงกต ซูโดกุ การ์ดตีนตุ๊กแก 45 ชิ้น และโน้ตดนตรีตรวจถูกต้องทุกหน้าพร้อมเฉลย",
              },
              {
                icon: Printer,
                accent: "bg-sky-50 text-sky-800 border-sky-200",
                title: "ขอบเจาะรู 20mm + ขาวดำ",
                desc: "เข้าสันห่วง/เคลือบใสไม่กินเนื้อหา แถมไฟล์ขาว-ดำประหยัดหมึก A4 & US Letter ทุกเล่ม",
              },
              {
                icon: Layers,
                accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
                title: "การ์ดติดป้ายเลขหน้า",
                desc: "การ์ดตีนตุ๊กแกทุกใบมีแท็ก [P09]–[P18] ชัดเจน ตัดแล้วไม่สับสนหลงบอร์ด 100%",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/80 bg-[#FFFDF7] p-4 space-y-2"
                >
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center ${item.accent}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-[#1E293B]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================
            BLOCK 2.5: 3-STEP PSYCHOLOGICAL LEARNING STUDIO (SONG -> STORY -> PDF)
        ============================================================ */}
        <EduConnectedJourneyStudio />

        {/* ============================================================
            BLOCK 3: SHOP BY AGE & GOAL (INTERACTIVE FILTER BAR)
        ============================================================ */}
        <section id="shop-by-goal" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700">
                <Filter className="w-3.5 h-3.5" />
                <span>SHOP BY AGE &amp; GOAL</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] mt-0.5">
                เลือกตามช่วงวัย &amp; ปัญหาของลูก
              </h2>
            </div>
            {selectedGoal !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedGoal("all")}
                className="text-xs sm:text-sm font-bold text-rose-700 hover:text-rose-900 underline underline-offset-4 cursor-pointer"
              >
                ล้างตัวกรอง (แสดงครบทั้ง 15 เล่ม)
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {GOAL_FILTERS.map((g) => {
              const active = selectedGoal === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGoal(g.id)}
                  className={`text-left rounded-2xl border-2 p-3.5 transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                    active
                      ? "border-rose-500 bg-rose-50 shadow-md shadow-rose-500/10"
                      : "border-slate-200 bg-white hover:border-amber-300 hover:bg-[#FEF9EF]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-lg leading-none">{g.emoji}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        active
                          ? "bg-rose-600 text-white"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {g.age}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[#1E293B] leading-snug">
                    {g.goal}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-amber-200 bg-[#FEF9EF] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-700">
            <span>
              <strong className="text-slate-900">
                {activeGoalMeta.emoji} {activeGoalMeta.age} — {activeGoalMeta.goal}:
              </strong>{" "}
              {activeGoalMeta.desc}
            </span>
            <span className="font-bold text-amber-900 shrink-0">
              พบ {filteredCatalog.length} ชุดสื่อ
            </span>
          </div>
        </section>

        {/* ============================================================
            BLOCK 4: 4-SKU EDITORIAL CATALOG GRID (HOME / CLASS AWARE)
        ============================================================ */}
        <section id="catalog" className="space-y-5 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
                คลังสื่อการสอน นิทานภาพ ระบายสี &amp; แฟลชการ์ดครบ 15 เล่ม Live (AiAon Edu-Verse)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                คลิกเข้าหน้าแต่ละเล่มเพื่อใช้งานเครื่องมือ Hybrid QR และดาวน์โหลดชุดทดลองฟรี (ครบ 15 เล่ม รวม 75 หน้า!)
              </p>
            </div>

            {/* Inline Audience Switcher Pill */}
            <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-xs text-xs font-bold">
              <button
                type="button"
                onClick={() => setAudience("home")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 transition-all cursor-pointer ${
                  audience === "home"
                    ? "bg-rose-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>ราคาพ่อแม่ (Home)</span>
              </button>
              <button
                type="button"
                onClick={() => setAudience("class")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 transition-all cursor-pointer ${
                  audience === "class"
                    ? "bg-sky-700 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <School className="w-3.5 h-3.5" />
                <span>ราคาคุณครู (Class)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCatalog.map((item) => {
              const isLive = item.status === "live";

              const cardStyle =
                item.accent === "amber"
                  ? "border-amber-200 bg-white hover:border-amber-400"
                  : item.accent === "rose"
                    ? "border-rose-200 bg-white hover:border-rose-400"
                    : item.accent === "pink"
                      ? "border-pink-200 bg-white hover:border-pink-400"
                      : item.accent === "teal"
                        ? "border-teal-200 bg-white hover:border-teal-400"
                        : item.accent === "indigo"
                          ? "border-indigo-200 bg-white hover:border-indigo-400"
                          : item.accent === "sky"
                            ? "border-sky-300 bg-white hover:border-sky-500"
                            : "border-purple-200 bg-white hover:border-purple-400";

              const topTint =
                item.accent === "amber"
                  ? "bg-amber-50/70 border-amber-100"
                  : item.accent === "rose"
                    ? "bg-rose-50/70 border-rose-100"
                    : item.accent === "pink"
                      ? "bg-pink-50/70 border-pink-100"
                      : item.accent === "teal"
                        ? "bg-[#F0FDFA] border-teal-100"
                        : item.accent === "indigo"
                          ? "bg-[#EEF2FF] border-indigo-100"
                          : item.accent === "sky"
                            ? "bg-[#F0F9FF] border-sky-200"
                            : "bg-purple-50/70 border-purple-100";

              const ringAccent =
                item.accent === "amber"
                  ? "ring-amber-400"
                  : item.accent === "rose"
                    ? "ring-rose-400"
                    : item.accent === "pink"
                      ? "ring-pink-400"
                      : item.accent === "teal"
                        ? "ring-teal-500"
                        : item.accent === "indigo"
                          ? "ring-indigo-500"
                          : item.accent === "sky"
                            ? "ring-sky-500"
                            : "ring-purple-400";

              const ctaBg =
                item.accent === "rose"
                  ? "bg-rose-600 hover:bg-rose-700 text-white"
                  : item.accent === "pink"
                    ? "bg-pink-600 hover:bg-pink-700 text-white"
                    : item.accent === "teal"
                      ? "bg-teal-600 hover:bg-teal-700 text-white"
                      : item.accent === "indigo"
                        ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                        : item.accent === "sky"
                          ? "bg-sky-700 hover:bg-sky-800 text-white"
                          : item.accent === "fuchsia"
                            ? "bg-purple-600 hover:bg-purple-700 text-white"
                            : "bg-amber-400 hover:bg-amber-500 text-slate-950";

              const activePriceDisplay =
                lang === "en"
                  ? audience === "home"
                    ? item.priceHomeUsd
                    : item.priceClassUsd
                  : `${audience === "home" ? item.priceHomeThb : item.priceClassThb} ฿`;
              const altPriceDisplay =
                lang === "en"
                  ? audience === "home"
                    ? `Class License ${item.priceClassUsd}`
                    : `Home License ${item.priceHomeUsd}`
                  : audience === "home"
                    ? `สิทธิ์ครู Class ${item.priceClassThb} ฿`
                    : `สิทธิ์บ้าน Home ${item.priceHomeThb} ฿`;

              return (
                <article
                  key={item.sku}
                  className={`rounded-3xl border-2 overflow-hidden flex flex-col justify-between shadow-md shadow-slate-900/5 transition-all ${cardStyle}`}
                >
                  <div>
                    {/* Top pastel header strip */}
                    <div
                      className={`px-5 py-3 border-b flex items-center justify-between gap-2 flex-wrap ${topTint}`}
                    >
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-0.5 text-xs font-mono font-bold text-slate-800">
                        {item.sku}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-[11px] font-bold border ${
                          isLive
                            ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                            : "bg-purple-100 text-purple-900 border-purple-300"
                        }`}
                      >
                        {lang === "en" ? item.badgeEn : item.badgeTh}
                      </span>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 sm:p-6">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                        <div className="sm:col-span-5 rounded-2xl overflow-hidden border border-slate-200 bg-[#FEF9EF] aspect-square shadow-xs">
                          <img
                            src={item.coverImage}
                            alt={lang === "en" ? item.titleEn : item.titleTh}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="sm:col-span-7 space-y-2.5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-12 h-12 rounded-full bg-[#FFFDF7] p-1 ring-2 ${ringAccent} shadow-sm overflow-hidden flex items-center justify-center shrink-0`}
                            >
                              <img
                                src={item.heroImage}
                                alt={item.characterNameEn}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-500">
                                {lang === "en" ? item.characterNameEn : item.characterNameTh}
                              </div>
                              <div className="text-xs font-bold text-amber-800">
                                {lang === "en" ? item.ageRangeEn : item.ageRangeTh}
                              </div>
                            </div>
                          </div>

                          <h3 className="text-base sm:text-lg font-extrabold text-[#1E293B] leading-snug">
                            {lang === "en" ? item.titleEn : item.titleTh}
                          </h3>

                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {lang === "en" ? item.subtitleEn : item.subtitleTh}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pricing & Action Footer */}
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-slate-100 bg-[#FFFDF7]/70 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap text-xs sm:text-sm">
                      <div className="flex items-baseline gap-2">
                        <span className="font-bold text-slate-700">
                          {audience === "home" ? "🏠 Home" : "🏫 Class"}
                        </span>
                        <strong
                          className={`text-xl font-extrabold ${
                            audience === "home"
                              ? "text-rose-700"
                              : "text-sky-700"
                          }`}
                        >
                          {activePriceDisplay}
                        </strong>
                        <span className="text-xs text-slate-500">
                          ({item.pages} {t("หน้า", "Pages")} • 4 PDF)
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">
                        {altPriceDisplay}
                      </span>
                    </div>

                    {isLive ? (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Link
                          href={`/edu/${item.slug}${lang === "en" ? "?lang=en" : ""}`}
                          className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-sm transition-colors ${ctaBg}`}
                        >
                          <span>
                            {t("เปิดหน้า Hybrid QR & โหลดฟรี 5 หน้า", "Open Hybrid QR App & 5 Free Pages")}
                          </span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </Link>
                        {audience === "class" && (
                          <a
                            href={getEduOrderLineUrl({
                              sku: item.sku,
                              edition: "CLASS",
                              lang,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-sky-900 transition-colors"
                          >
                            <FaLine className="w-4 h-4 text-[#06C755]" />
                            <span>{t("สั่ง Class", "Order Class")}</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <a
                          href={getEduOrderLineUrl({
                            sku: item.sku,
                            edition:
                              audience === "class" ? "CLASS" : "ALL4_BUNDLE",
                            lang: "th",
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border-2 border-purple-300 bg-purple-50 hover:bg-purple-100 px-4 py-2.5 text-sm font-bold text-purple-900 transition-colors"
                        >
                          <FaLine className="w-4 h-4 text-[#06C755] shrink-0" />
                          <span>
                            {audience === "class"
                              ? `จองสิทธิ์ Class Edition (${item.priceClassThb} ฿) ทาง LINE`
                              : "รับพร้อม All-4 Bundle ครบ 4 เล่ม (319 ฿)"}
                          </span>
                        </a>
                        <p className="text-[11px] text-center font-medium text-purple-800">
                          * ซื่อสัตย์ 100%: ไฟล์ PDF 32 หน้าเสร็จแล้ว • 6 แทร็กเสียงจริงอัปเดตฟรีบนเว็บเมื่อเปิดระบบ
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ============================================================
            BLOCK 5: REAL WORKSHEET + IPAD FLATLAY SHOWCASE & HOW IT WORKS
        ============================================================ */}
        <EduWorksheetFlatlayShowcase variant="edu" />

        <section
          id="how-it-works"
          className="rounded-3xl border border-amber-200/90 bg-[#FEF9EF] p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-amber-300 px-3 py-1 text-xs font-bold text-amber-900">
              <span>HOW IT WORKS • มือใหม่ไม่เคยปริ้นท์ก็ทำได้ใน 5 นาที</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
              ใช้งานง่ายๆ ใน 3 ขั้นตอน
            </h2>
            <p className="text-sm text-slate-600">
              จ่ายครั้งเดียวเก็บไฟล์ใช้ได้ตลอดชีพ ปริ้นท์ซ้ำให้น้องคนเล็กหรือทำบอร์ดติดตู้เย็นได้ไม่จำกัด
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HOW_IT_WORKS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.step}
                  className="rounded-2xl border border-amber-200/80 bg-white p-5 sm:p-6 space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${step.colorBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-2xl font-extrabold text-amber-300">
                      {step.step}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================
            BLOCK 6: HONEST LAUNCH BUNDLES + LINE OA COMMUNITY STRIP
        ============================================================ */}
        <section
          id="mega-bundle"
          className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-[#FEF9EF] via-white to-[#FFF5F5] p-6 sm:p-8 shadow-lg shadow-amber-900/5 space-y-6 scroll-mt-24"
        >
          <div className="space-y-5">
            <div className="space-y-2 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-950">
                <Gift className="w-3.5 h-3.5 text-amber-700" />
                <span>LAUNCH PROMOTION • คุ้มที่สุดสำหรับบ้านที่มีลูกวัย 3–6 ปี</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
                เลือกแพ็กเกจเหมาสุดคุ้ม สั่งซื้อและรับไฟล์ทาง LINE OA ทันที
              </h2>
              <p className="text-sm text-slate-600">
                โปร่งใส 100%: โอนพร้อมเพย์รับลิงก์ดาวน์โหลดไฟล์ PDF ความละเอียดสูงทันที ครบทั้งภาษาไทย-อังกฤษ และสี-ขาวดำประหยัดหมึก
              </p>
            </div>

            {/* Clean 15-book visual showcase strip (5x3 on mobile, 15x1 on desktop — zero overflow!) */}
            <div className="grid grid-cols-5 lg:grid-cols-[repeat(15,minmax(0,1fr))] gap-2">
              {EDU_CATALOG.map((item) => (
                <Link
                  key={item.sku}
                  href={`/edu/${item.slug}`}
                  title={`${item.sku}: ${item.titleTh}`}
                  className="aspect-square rounded-xl overflow-hidden border-2 border-amber-200 hover:border-amber-500 hover:-translate-y-0.5 shadow-xs bg-white transition-all block"
                >
                  <img
                    src={item.coverImage}
                    alt={item.sku}
                    className="w-full h-full object-cover"
                  />
                </Link>
              ))}
            </div>
          </div>

          <TrustGuaranteeBox variant="edu" />

          {/* Featured Grand Launch 2570 Boxset: Complete 9-Product Kit (HOME 349 / CLASS 499) */}
          <div className="rounded-3xl border-2 border-rose-400 bg-gradient-to-br from-[#FFFDF7] via-white to-[#FFF5F5] p-5 sm:p-7 shadow-lg shadow-rose-900/5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-xs font-extrabold text-white">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>{t("🔥 โปรเปิดตัว Grand Launch 2570 • คุ้มที่สุด!", "🔥 Grand Launch 2027 Special • Best Value!")}</span>
                  </span>
                  <span className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
                    {t("ครบ 9 ชุดใหญ่ (P01–P09) • ใบงาน + นิทาน + เพลง MP3", "All 9 Themes (P01–P09) • Worksheets + Stories + MP3")}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
                  {t(
                    "🏆 เหมา Boxset ครบ 9 ชุดใหญ่แก๊ง 6 แมว (พร้อมดาวน์โหลดทันที 100%)",
                    "🏆 Complete 9-Product 6-Cats Boxset (Instant Digital Download)"
                  )}
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-700">
                  {[
                    t("ครบ 9 ธีมฮิต (แปรงฟัน, เก็บของ, นอน, ดนตรี, ไป รร., ป.1, วางจอ, สงกรานต์, ตื่นเช้า)", "All 9 Core Themes (Hygiene, Tidy-Up, Bedtime, Rhythm, School, EF & more)"),
                    t("ครบ 3 ขา: ใบงาน + นิทาน 2 ภาษา + ชีตเพลง & เสียง MP3 พร้อมเปิดฟัง", "All 3 Pillars: Worksheets + Bilingual Storybooks + Song Sheets & MP3s"),
                    t("แถมฟรี! สติกเกอร์ LINE แก๊ง 6 แมว 1 ชุด ส่งเป็น Gift เข้าแชททันที", "Bonus: 6-Cats Official Sticker Gift + 52-Week Mission Passport (S1–S4)"),
                    t("แถมฟรี! แผนที่ Mission Passport ครบ 52 สัปดาห์ + เกียรติบัตรเด็กเก่ง", "Bonus: Printable SuperHero Certificate (Color + Ink-Saver B&W)"),
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 lg:w-80">
                <a
                  href={getEduOrderLineUrl({
                    sku: "EDU-ST05",
                    edition: "BOXSET_9_HOME",
                    lang,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 hover:bg-rose-700 px-5 py-3.5 text-sm sm:text-base font-extrabold text-white shadow-md shadow-rose-500/20 transition-colors"
                >
                  <FaLine className="w-5 h-5 shrink-0" />
                  <span>{t("🏠 เหมา Boxset 9 ชุด HOME (349 ฿)", "🏠 9-Product Boxset HOME (349฿)")}</span>
                </a>
                <a
                  href={getEduOrderLineUrl({
                    sku: "EDU-ST05",
                    edition: "BOXSET_9_CLASS",
                    lang,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-700 hover:bg-sky-800 px-5 py-3.5 text-sm sm:text-base font-extrabold text-white shadow-md shadow-sky-500/20 transition-colors"
                >
                  <FaLine className="w-5 h-5 shrink-0" />
                  <span>{t("🏫 เหมา Boxset 9 ชุด CLASS (499 ฿)", "🏫 9-Product Boxset CLASS (499฿)")}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Option 0: Season 1 Complete 6-Book Storybook Boxset (229 THB — Save 245 THB!) */}
            <div className="rounded-2xl border-2 border-indigo-400 bg-white p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-md">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1 text-xs font-extrabold text-white">
                    <span>🏆 Season 1 Boxset ครบ 6/6 เล่ม!</span>
                  </span>
                  <span className="text-xs font-mono font-bold text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-full px-2.5 py-0.5">
                    96 หน้า • 12 PDF
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-[#1E293B]">
                    Boxset นิทานภาพสีน้ำ 2 ภาษา &ldquo;แก๊ง 6 แมว&rdquo; ครบ 6 เล่ม (+สแกนฟังเสียงเล่า ไร้จอ · 3–6 ขวบ)
                  </h3>
                  <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-4xl font-extrabold text-indigo-700">
                      229 ฿
                    </span>
                    <span className="text-sm text-slate-400 line-through">
                      474 ฿
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      (ประหยัด 245 ฿ • เฉลี่ยเล่มละ 38 ฿!)
                    </span>
                  </div>
                </div>

                <ul className="space-y-2 text-sm text-slate-700">
                  {[
                    "ครบทั้ง 6 เล่ม: น้องดำ (SEL) + น้องชาบู (แปรงฟัน) + แม่ใหญ่ (กิจวัตรเช้า)",
                    "ครบเล่ม 4–6: น้องข้าวต้ม (70 BPM) + น้องบ๊อบ (กล้าไป รร.) + น้องแซลมอน (สมาธิ EF)",
                    "ครบ 12 ไฟล์ PDF สีเต็มรูปแบบ (TH + EN ทั้ง 6 เล่ม) ปริ้นท์หรือเปิด iPad ได้เลย",
                    "ฟรี! เว็บเสียงเล่านิทาน TH/EN + เกมประกอบทั้ง 6 หน้า (/edu/st01–st06) ไร้โฆษณา",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={getEduOrderLineUrl({
                  sku: "EDU-ST06",
                  edition: "STORYBOOK_S1_BOXSET",
                  lang: "th",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 px-5 py-3.5 text-base font-bold text-white shadow-md shadow-indigo-500/20 transition-colors"
              >
                <FaLine className="w-5 h-5 shrink-0" />
                <span>สั่งซื้อ Boxset นิทาน 6 เล่ม (229 ฿) ทาง LINE</span>
              </a>
            </div>

            {/* Option 1: 3-Book Live Trio Pack (199 THB — Save 28 THB!) */}
            <div className="rounded-2xl border-2 border-emerald-400 bg-white p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-md">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white">
                    <Zap className="w-3.5 h-3.5" />
                    <span>แนะนำ • เว็บ QR พร้อมใช้ 100% วันนี้!</span>
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
                    96 หน้า • 12 PDF
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-[#1E293B]">
                    แพ็ก 3 เล่มพร้อมใช้ทันที (EF01 + RT01 + BB01)
                  </h3>
                  <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-4xl font-extrabold text-emerald-700">
                      199 ฿
                    </span>
                    <span className="text-sm text-slate-400 line-through">
                      227 ฿
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      (ประหยัด 28 ฿ • เฉลี่ยเล่มละ 66 ฿)
                    </span>
                  </div>
                </div>

                <ul className="space-y-2 text-sm text-slate-700">
                  {[
                    "EDU-EF01 น้องแซลมอน EF 32 หน้า + เว็บ Focus Timer ใช้ได้ทันที",
                    "EDU-RT01 แม่ใหญ่สร้างวินัย 30 วัน 32 หน้า + Routine Timer ใช้ได้ทันที",
                    "EDU-BB01 น้องชาบู Busy Book 45 การ์ด + บอร์ดแปรงฟัน + Brush Timer ใช้ได้ทันที",
                    "ครบ 12 ไฟล์ PDF (TH/EN × สี/ขาวดำ) ไม่มีเล่มรออัปเดต พร้อมลุยวันนี้เลย!",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={getEduOrderLineUrl({
                  sku: "EDU-EF01",
                  edition: "TRIO_LIVE",
                  lang: "th",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] px-5 py-3.5 text-base font-bold text-white shadow-md shadow-emerald-500/20 transition-colors"
              >
                <FaLine className="w-5 h-5 shrink-0" />
                <span>สั่งซื้อแพ็ก 3 เล่มพร้อมใช้ (199 ฿) ทาง LINE</span>
              </a>
            </div>

            {/* Option 2: Complete 6-Book Universe Bundle (329 THB — Save 225 THB!) */}
            <div className="rounded-2xl border-2 border-amber-300 bg-white p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-md">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950">
                    👑 เหมาครบจักรวาล 6/6 เล่ม Live (ประหยัด 225 ฿)
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">
                    192 หน้า • 24 PDF
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-[#1E293B]">
                    Boxset กิจกรรมไร้จอ &ldquo;แก๊ง 6 แมว&rdquo; ครบ 6 ชุด — นิทาน 2 ภาษา + เพลง + ใบงานฝึก EF (3–6 ขวบ)
                  </h3>
                  <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-4xl font-extrabold text-amber-700">
                      329 ฿
                    </span>
                    <span className="text-sm text-slate-400 line-through">
                      554 ฿
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      (เฉลี่ยเพียงเล่มละ 55 ฿! • ครู 590฿ / รร. 1,290฿)
                    </span>
                  </div>
                </div>

                <ul className="space-y-2 text-sm text-slate-700">
                  {[
                    "ได้ครบสมบูรณ์ทั้ง 6 เล่ม (EF01 + RT01 + BB01 + MU01 + VL01 + AC01 = 192 หน้า)",
                    "รวมเล่มปิดจักรวาล EDU-AC01 น้องดำศิลปะ & พลังใจ SEL + ห้องผสมสี & หายใจ 4-4-4!",
                    "ครบทั้ง 6/6 เว็บแอป Hybrid QR ไร้โฆษณา ใช้ได้ตลอดชีพทุกอุปกรณ์",
                    "ครบ 24 ไฟล์ PDF (TH/EN × สี/ขาวดำประหยัดหมึก) ปริ้นท์ซ้ำได้ไม่จำกัดในครอบครัว",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={getEduOrderLineUrl({
                  sku: "EDU-AC01",
                  edition: "ALL6_BUNDLE",
                  lang: "th",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-500 px-5 py-3.5 text-base font-bold text-slate-950 shadow-sm transition-colors"
              >
                <FaLine className="w-5 h-5 text-[#047857] shrink-0" />
                <span>สั่งซื้อ All-6 Bundle ครบ 6 เล่ม (329 ฿) ทาง LINE</span>
              </a>
            </div>
          </div>

          {/* International English 6-Pack Collection (Vol.1–6) */}
          <EduEnCollectionShowcase />

          {/* Value-First LINE OA Lead Strip + Founder Trust Anchor */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div className="relative shrink-0">
                <img
                  src="/images/kru_aon_profile.webp"
                  alt={t("ครูอ้น จิรวัฒน์ เดชเส้ง — ผู้สร้างสื่อ AiAon Edu-Verse", "Teacher Aon — Creator of AiAon Edu-Verse")}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover object-top border-2 border-white ring-2 ring-emerald-300 shadow-sm bg-[#ECE9E2]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center ring-2 ring-white"
                >
                  <ShieldCheck className="w-3 h-3" />
                </span>
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 bg-white/90 border border-emerald-200 rounded-full px-2.5 py-0.5 mb-1">
                  <HeartHandshake className="w-3 h-3 text-emerald-600" />
                  <span>{t("ออกแบบและดูแลโดย ครูอ้น (ครู ค.ศ.2 • พ่อบ้านแก๊ง 6 แมว)", "Created & Supported by Teacher Aon • Verified Educator")}</span>
                </div>
                <div className="text-sm font-extrabold text-emerald-950">
                  {t(
                    "ยังไม่แน่ใจว่าเหมาะกับวัยลูกไหม? แอด LINE OA ปรึกษาครูอ้น + รับใบงานฟรีรายเดือนได้เลย!",
                    "Not sure which pack fits your child's age? Chat directly with Teacher Aon on LINE OA!"
                  )}
                </div>
                <p className="text-xs text-emerald-900/80 mt-0.5">
                  {t(
                    "สอบถามวิธีเคลือบตีนตุ๊กแก หรือขอใบเสร็จสิทธิ์โรงเรียน (Class Edition) ได้โดยตรงครับ",
                    "Ask about printing tips, lamination, or School Class Edition licenses directly."
                  )}
                </p>
              </div>
            </div>
            <a
              href={getEduOrderLineUrl({
                sku: "EDU-EF01",
                edition: "HOME",
                lang,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-900 transition-colors"
            >
              <FaLine className="w-4 h-4 text-[#06C755]" />
              <span>{t("ทักแชท LINE ครูอ้น", "Chat with Teacher Aon")}</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
