"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap,
  Music,
  Send,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  Crown,
  BookOpen,
  Gamepad2,
  ShieldCheck,
  Sparkles,
  Headphones,
  Trophy,
  Gift,
  Download,
  FileText,
  X,
  Layers,
  Target,
  Clock,
  Coins,
  ExternalLink,
} from "lucide-react";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import {
  KRURANK_CORE_SUBJECTS,
  KRURANK_14_MAJORS,
  KRURANK_TELEGRAM_FREE_URL,
  KRURANK_AI_PRO_DATA,
  KRURANK_MAJOR_ADDON_DATA,
  PREP_SONGS_ONLY_DATA,
  PrepVipProduct,
} from "@/components/prep/prepDataHelper";
import { TeacherPrepDetailSection } from "@/components/prep/TeacherPrepDetailSection";
import { TeacherPrepJourneyStudio } from "@/components/prep/TeacherPrepJourneyStudio";
import { getLineOrderUrl } from "@/lib/line";

interface KruRankPricingTier {
  id: string;
  name: string;
  price: string;
  subPriceTag?: string;
  period: string;
  badge: string;
  badgeClass: string;
  borderClass: string;
  ctaStyle: string;
  isPopular?: boolean;
  ctaText: string;
  ctaHref: string;
  detailProduct?: PrepVipProduct;
  features: string[];
}

const KRURANK_VALUE_PILLARS = [
  {
    num: "01",
    icon: Layers,
    iconBg: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]",
    title: "คลังครบ 1,920 ข้อ (19 หมวดเต็ม)",
    highlight: "Core 520 ข้อ + 14 วิชาเอก 1,400 ข้อ",
    desc: "ครบ ภาค ก 4 วิชา 420 ข้อ (กฎหมาย 120 + คิดวิเคราะห์ 100 + ไทย 100 + อังกฤษ 100) + ภาค ข วิชาการศึกษา 100 ข้อ และครบ 14 วิชาเอก Add-on เอกละ 100 ข้อ",
  },
  {
    num: "02",
    icon: Target,
    iconBg: "bg-[#FEF9EF] text-[#D97706] border-[#FDE68A]",
    title: "เฉลยเจาะลึก 4 มิติทุกข้อ",
    highlight: "ชี้จุดหลอก • สูตรจำ • แก่นความรู้ • ตัวบทจริง",
    desc: "ไม่ใช่แค่เฉลย ก/ข/ค/ง แต่ชำแหละครบ 4 มิติ: ชี้จุดดักหลอกที่คนพลาดบ่อย + สูตรจำด่วน + แก่นความรู้ + ตัวบทกฎหมายและแหล่งอ้างอิงจริง",
  },
  {
    num: "03",
    icon: Clock,
    iconBg: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]",
    title: "ห้องสอบจำลอง OMR 2B + ทำเนียบประเทศ",
    highlight: "จับเวลาจริง 4 โหมด • ซิงค์ LINE / Google",
    desc: "ฝนกระดาษคำตอบ OMR 2B จับเวลาจริง (ภาค ก 100 / ภาค ข 100 / Core 200 / เฉพาะเอก 100 ข้อ) พร้อมทำเนียบจัดอันดับประเทศ ซิงค์ข้ามเครื่องได้ทันที",
  },
  {
    num: "04",
    icon: Gift,
    iconBg: "bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]",
    title: "ลองฟรีทุกอย่าง + Telegram 4 รอบ/วัน",
    highlight: "ไม่ต้องโหลดแอป • เล่นบนมือถือได้เลย",
    desc: "ซ้อมฟรีวันละ 15 ข้อ + ห้องสอบ Mini Mock 5 ข้อ + ลองฟรีวิชาเอกละ 5 ข้อ พร้อมช่อง Telegram @krurank_free ยิงโจทย์ซ้อมฟรีวันละ 4 รอบ",
  },
];

const KRURANK_PRICING_TIERS: KruRankPricingTier[] = [
  {
    id: "krurank-free",
    name: "ซ้อมฟรีทุกวัน (Free)",
    price: "0 ฿",
    subPriceTag: "เริ่มซ้อมได้เลย ไม่ต้องโหลดแอป",
    period: "เข้าใช้งานฟรีได้ทุกวัน",
    badge: "🟢 ทดลองฟรี 0 ฿",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200 font-bold",
    borderClass: "border-[#E2E8F0] hover:border-emerald-400",
    ctaStyle: "bg-[#0F172A] hover:bg-slate-800 text-white",
    ctaText: "เข้าซ้อมฟรีเลย (/krurank)",
    ctaHref: "/krurank",
    features: [
      "ซ้อมทำข้อสอบแกนหลักฟรีวันละ 15 ข้อ พร้อมเฉลย 4 มิติทุกข้อ",
      "ห้องสอบจำลอง Mini Mock ฟรี 5 ข้อ ลองฝน OMR 2B จับเวลาจริง",
      "ลองทำข้อสอบวิชาเอกฟรี ครบทุกเอก (วิชาเอกละ 5 ข้อ)",
      "เข้าช่อง Telegram @krurank_free รับโจทย์ซ้อมฟรีวันละ 4 รอบ",
    ],
  },
  {
    id: "krurank-credits",
    name: "เติมเครดิต (+100 ข้อ)",
    price: "59 ฿",
    subPriceTag: "ตกข้อละ 0.59 ฿ • ไม่หมดอายุ",
    period: "จ่ายครั้งเดียว • เก็บไว้ใช้ได้ตลอด",
    badge: "⚡ เติมเพิ่มแบบเบาๆ",
    badgeClass: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] font-bold",
    borderClass: "border-[#BFDBFE] hover:border-[#2563EB]",
    ctaStyle: "bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#93C5FD]",
    ctaText: "เติมเครดิตใน KruRank",
    ctaHref: "/krurank",
    features: [
      "รับเครดิตทำข้อสอบเพิ่มทันที +100 ข้อ ไม่มีวันหมดอายุ",
      "ใช้ลุยต่อได้ทันทีเมื่อครบโควตาฟรี 15 ข้อ/วัน",
      "อ่านเฉลยเจาะลึก 4 มิติครบทุกข้อ พร้อมบันทึกสถิติจุดอ่อน",
      "ซิงค์เครดิตและประวัติคะแนนข้ามเครื่องด้วย LINE / Google",
    ],
  },
  {
    id: "krurank-pro",
    name: "KruRank PRO",
    price: "199 ฿",
    subPriceTag: "สมาชิก PRO ซื้อวิชาเอกลดเหลือ 99 ฿!",
    period: "จ่ายครั้งเดียว • ตลอดฤดูกาล 2569–2570",
    badge: "👑 แนะนำอันดับ 1 • คุ้มสุด",
    badgeClass: "bg-amber-400 text-[#0F172A] border-amber-500 font-black",
    borderClass: "border-amber-400 shadow-md ring-2 ring-amber-400/25",
    ctaStyle: "bg-[#2563EB] hover:bg-[#1D4ED8] text-white",
    isPopular: true,
    ctaText: "อัปเกรด PRO ใน KruRank",
    ctaHref: "/krurank",
    detailProduct: KRURANK_AI_PRO_DATA,
    features: [
      "ปลดล็อกแกนหลัก Core 520 ข้อไม่อั้น (ภาค ก 4 วิชา 420 + ภาค ข 100)",
      "ห้องสอบจำลอง OMR 2B จับเวลาจริง (ภาค ก 100 / ภาค ข 100 / Core 200)",
      "แถมฟรี! ชีตสรุป 10 จุดหลอก พ.ร.บ. PDF ตลอดฤดูกาล 2569–2570",
      "ทำเนียบจัดอันดับประเทศ + รับส่วนลดซื้อวิชาเอก Add-on เหลือ 99 ฿",
    ],
  },
  {
    id: "krurank-major",
    name: "วิชาเอก Add-on (100 ข้อ)",
    price: "149 ฿",
    subPriceTag: "🔥 สมาชิก PRO ลดเหลือ 99 ฿ / เอก",
    period: "จ่ายครั้งเดียวต่อวิชาเอก • ครบ 14 เอก",
    badge: "🎯 เจาะลึกวิชาเอก 100 ข้อ",
    badgeClass: "bg-[#FEF9EF] text-[#92400E] border-[#FDE68A] font-bold",
    borderClass: "border-[#FDE68A] hover:border-[#F59E0B]",
    ctaStyle: "bg-amber-400 hover:bg-amber-500 text-[#0F172A]",
    ctaText: "เลือกวิชาเอกใน KruRank",
    ctaHref: "/krurank",
    detailProduct: KRURANK_MAJOR_ADDON_DATA,
    features: [
      "เลือกปลดล็อกได้ครบทั้ง 14 วิชาเอก × 100 ข้อเต็ม (ลองฟรีเอกละ 5 ข้อก่อน)",
      "ปลดล็อกโหมดห้องสอบจำลอง OMR 2B เฉพาะเอก 100 ข้อ จับเวลาจริง",
      "เฉลยเจาะลึก 4 มิติเฉพาะทางทุกข้อ (จุดหลอก + สูตรจำ + แก่นความรู้ + อ้างอิง)",
      "สมาชิก KruRank PRO รับราคาพิเศษเพียง 99 ฿ ต่อวิชาเอก (ประหยัด 50 ฿)",
    ],
  },
];

export function TeacherPrepView() {
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  const [selectedDetailProduct, setSelectedDetailProduct] =
    useState<PrepVipProduct>(KRURANK_AI_PRO_DATA);
  const { openLineModal } = useLineModal();

  const consultLineMsg =
    "สวัสดีครับครูอ้น สนใจเตรียมสอบครูผู้ช่วยบน KruRank (1,920 ข้อ 14 วิชาเอก) / สอบถามแพ็กเกจ PRO 199 ฿ หรืออัลบั้มเพลงช่วยจำ พ.ร.บ. ครับ 🙏";

  const handleProductOrderClick = (
    e: React.MouseEvent,
    product: PrepVipProduct
  ) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: product.title,
        price: product.price,
        message: product.lineOrderMsg,
      });
    }
  };

  const handleConsultClick = (e: React.MouseEvent) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: "ปรึกษาเลือกแผนติวสอบครูผู้ช่วยทาง LINE",
        price: "ฟรี",
        message: consultLineMsg,
      });
    }
  };

  const jumpToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="w-full relative overflow-x-hidden min-h-screen bg-[#FAF8F5] pt-10 md:pt-14 pb-28 text-[#1E293B] font-prompt">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20 relative z-10">
        {/* =================================================================
            1. ABOVE-THE-FOLD HERO (KRURANK 1,920 ข้อ • FREEBIE-FIRST ZERO FRICTION)
        ================================================================== */}
        <section className="text-center max-w-5xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs sm:text-sm font-extrabold"
          >
            <img
              src="/krurank/assets/icon.webp"
              alt="KruRank"
              className="w-5 h-5 rounded-md shrink-0"
            />
            <span>
              LIVE ครบ 1,920 ข้อ (19 หมวดเต็ม) • ภาค ก 4 วิชา + ภาค ข + 14 วิชาเอก
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-[#0F172A]"
          >
            KruRank — สนามซ้อมสอบครูผู้ช่วย{" "}
            <span className="text-[#2563EB] block sm:inline">
              ครบ 1,920 ข้อ ซ้อมฟรีวันละ 15 ข้อ!
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-sm sm:text-base lg:text-lg text-[#475569] max-w-3xl mx-auto leading-relaxed"
          >
            คลังข้อสอบคัดเข้ม <strong className="text-[#0F172A]">แกนหลัก 520 ข้อ</strong> (ภาค ก 4 วิชา 420 + ภาค ข 100) +{" "}
            <strong className="text-[#1D4ED8]">14 วิชาเอก 1,400 ข้อ</strong> พร้อมเฉลยเจาะลึก 4 มิติทุกข้อ, ห้องสอบจำลอง OMR 2B จับเวลาจริง และทำเนียบจัดอันดับประเทศ ซิงค์ข้ามเครื่องด้วย LINE / Google — เปิดเล่นได้เลยไม่ต้องโหลดแอป โดย{" "}
            <strong className="text-[#0F172A]">ครูอ้น (ค.ศ.2 รร.หาดใหญ่วิทยาลัย)</strong>
          </motion.p>

          {/* 4 Key Proof Pills */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap items-center justify-center gap-2.5 pt-1"
          >
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A] shadow-2xs">
              <Gamepad2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span>ซ้อมฟรี 15 ข้อ/วัน + Mini Mock 5 ข้อ + ฟรีเอกละ 5 ข้อ</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              <span>เฉลยเจาะลึก 4 มิติทุกข้อ (จุดหลอก + สูตรจำ + ตัวบทจริง)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A] shadow-2xs">
              <Trophy className="w-3.5 h-3.5 text-[#059669] shrink-0" />
              <span>ห้องสอบจำลอง OMR 2B + ทำเนียบประเทศ</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A] shadow-2xs">
              <Crown className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              <span>PRO 199 ฿ ตลอดฤดูกาล • วิชาเอก 99–149 ฿</span>
            </span>
          </motion.div>

          {/* Primary 1-Click Direct to /krurank + Secondary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2"
          >
            <a
              href="/krurank"
              className="w-full sm:w-auto min-h-[50px] px-7 py-3.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all"
            >
              <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
              <span>เข้าซ้อมสอบ KruRank ฟรีเลย (15 ข้อ/วัน)</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>

            <button
              type="button"
              onClick={() => jumpToSection("majors-14")}
              className="w-full sm:w-auto min-h-[50px] px-6 py-3.5 rounded-2xl bg-white hover:bg-[#FEF9EF] border-2 border-[#F59E0B] text-[#92400E] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-2xs cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>ดูครบ 14 วิชาเอก &amp; แพ็กเกจ</span>
            </button>

            <a
              href={KRURANK_TELEGRAM_FREE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[50px] px-6 py-3.5 rounded-2xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] text-[#1D4ED8] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-2xs transition-all"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>Telegram ซ้อมฟรี 4 รอบ/วัน</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" />
            </a>
          </motion.div>

          {/* Identity Mirroring / Quick-Jump Bar */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="pt-2"
          >
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5 sm:p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-center gap-2.5">
              <span className="text-xs font-extrabold text-[#475569] shrink-0">
                🎯 เลือกดูหัวข้อที่อยากรู้ทันที:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => jumpToSection("why-krurank")}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB] text-xs font-bold text-[#334155] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                >
                  ✨ KruRank มีดีอะไร 4 มิติ
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection("majors-14")}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB] text-xs font-bold text-[#334155] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                >
                  📚 เช็กรายชื่อ 14 วิชาเอก (1,920 ข้อ)
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection("simulator")}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#F5F3FF] border border-[#E2E8F0] hover:border-[#7C3AED] text-xs font-bold text-[#334155] hover:text-[#6D28D9] transition-colors cursor-pointer"
                >
                  ⚡ ลองทำโจทย์ + ฟังเพลงช่วยจำ 30 วิ
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection("krurank-pricing")}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#FEF9EF] hover:bg-[#FEF3C7] border border-[#FDE68A] text-xs font-extrabold text-[#92400E] transition-colors cursor-pointer"
                >
                  👑 เทียบราคา ฟรี / 59฿ / PRO 199฿
                </button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* =================================================================
            2. SECTION "KRURANK มีดีอะไร?" — 4 มิติชัดเจน
        ================================================================== */}
        <section
          id="why-krurank"
          className="scroll-mt-24 space-y-8"
          aria-labelledby="why-krurank-heading"
        >
          <div className="text-center max-w-3xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-[#BFDBFE] text-xs font-extrabold text-[#1D4ED8]">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>WHY KRURANK • ออกแบบมาให้ซ้อมจริง สอบติดจริง</span>
            </span>
            <h2
              id="why-krurank-heading"
              className="text-2xl sm:text-4xl font-extrabold text-[#0F172A]"
            >
              KruRank มีดีอะไร?{" "}
              <span className="text-[#2563EB]">4 มิติที่ทำให้ซ้อมได้ผลจริง</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              ครบทุกอย่างที่ว่าที่ครูผู้ช่วยต้องใช้ในสนามสอบเดียว — เปิดบนมือถือได้ทันที ไม่ต้องลงแอป ไม่ต้องอ่านชีตเป็นปึกๆ
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {KRURANK_VALUE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.num}
                  className="rounded-3xl bg-white border border-[#E2E8F0] hover:border-[#93C5FD] p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${item.iconBg}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono font-extrabold text-[#94A3B8]">
                        มิติที่ {item.num}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug">
                        {item.title}
                      </h3>
                      <div className="inline-block rounded-lg bg-[#FAF8F5] border border-[#E2E8F0] px-2.5 py-1 text-[11px] font-extrabold text-[#1D4ED8]">
                        {item.highlight}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* =================================================================
            3. คลังข้อสอบ 1,920 ข้อ (Core 520 + รายชื่อครบทั้ง 14 วิชาเอก)
        ================================================================== */}
        <section
          id="majors-14"
          className="scroll-mt-24 rounded-3xl bg-white border-2 border-[#BFDBFE] p-6 sm:p-9 shadow-sm space-y-8"
          aria-labelledby="majors-heading"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-extrabold text-[#1D4ED8]">
                <Layers className="w-3.5 h-3.5" />
                <span>FULL 1,920-QUESTION BANK • 19 หมวดเต็ม LIVE แล้ววันนี้</span>
              </span>
              <h2
                id="majors-heading"
                className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]"
              >
                โครงสร้างคลังข้อสอบ 1,920 ข้อ &amp; ครบทั้ง 14 วิชาเอก
              </h2>
              <p className="text-xs sm:text-sm text-[#475569]">
                ครอบคลุมทั้งคลังแกนหลัก 520 ข้อที่ทุกเอกต้องสอบ และคลังวิชาเอก Add-on ครบ 14 วิชาเอก × 100 ข้อ = 1,400 ข้อ (ลองฟรีได้ทุกวิชาเอก!)
              </p>
            </div>

            <a
              href="/krurank"
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shrink-0 shadow-xs transition-colors"
            >
              <span>เข้าเลือกหมวดซ้อมใน KruRank</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
          </div>

          {/* PART A: CORE 520 ข้อ (5 หมวดแกนหลัก) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-white text-xs font-black">
                  1
                </span>
                <span>คลังแกนหลัก Core 520 ข้อ (ภาค ก ครบ 4 วิชา 420 ข้อ + ภาค ข วิชาการศึกษา 100 ข้อ)</span>
              </h3>
              <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 text-xs font-extrabold text-[#92400E]">
                PRO 199 ฿ ปลดล็อกไม่อั้นทั้ง 520 ข้อ
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {KRURANK_CORE_SUBJECTS.map((sub) => (
                <a
                  key={sub.id}
                  href="/krurank"
                  className="group rounded-2xl bg-[#FAF8F5] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#93C5FD] p-4 transition-all flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                        sub.part === "ภาค ก"
                          ? "bg-blue-100 text-[#1D4ED8]"
                          : "bg-amber-100 text-[#92400E]"
                      }`}
                    >
                      {sub.part}
                    </span>
                    <span className="text-sm font-black text-[#0F172A] tabular-nums">
                      {sub.count} ข้อ
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#0F172A] group-hover:text-[#1D4ED8] leading-snug">
                      {sub.name}
                    </div>
                    <p className="text-[11.5px] text-[#64748B] mt-1 leading-relaxed">
                      {sub.note}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* PART B: 14 วิชาเอก ADD-ON × 100 ข้อ = 1,400 ข้อ */}
          <div className="space-y-3 pt-2 border-t border-[#F1F5F9]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F59E0B] text-[#0F172A] text-xs font-black">
                  2
                </span>
                <span>คลังวิชาเอก Add-on ครบ 14 วิชาเอก × 100 ข้อ = 1,400 ข้อ (ลองฟรีเอกละ 5 ข้อ!)</span>
              </h3>
              <span className="rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-0.5 text-xs font-extrabold text-[#1D4ED8]">
                ปลดล็อกเอกละ 149 ฿ • สมาชิก PRO ลดเหลือ 99 ฿
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {KRURANK_14_MAJORS.map((major, idx) => (
                <a
                  key={major.id}
                  href="/krurank"
                  className="group rounded-2xl bg-[#FFFDF7] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB] p-3 transition-all flex flex-col justify-between gap-1.5 min-w-0"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-lg leading-none" aria-hidden="true">
                      {major.emoji}
                    </span>
                    <span className="text-[10.5px] font-bold text-[#64748B] tabular-nums">
                      #{String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="text-xs sm:text-[13px] font-extrabold text-[#0F172A] group-hover:text-[#1D4ED8] leading-snug">
                    {major.name}
                  </div>
                  <div className="text-[11px] font-semibold text-[#0F766E]">
                    {major.count} ข้อ • ฟรี {major.freeSample} ข้อ
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Bottom Action Bar inside 14 Majors Box */}
          <div className="rounded-2xl bg-[#FEF9EF] border border-[#FDE68A] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-[#92400E]">
                  ช่อง Telegram ซ้อมฟรีวันละ 4 รอบ (@krurank_free)
                </div>
                <p className="text-xs sm:text-sm text-[#1E293B] font-medium leading-relaxed">
                  รับโจทย์เก็งสอบพร้อมเฉลย 4 มิติยิงตรงเข้ามือถือฟรีทุกวัน กดเข้าช่องได้ทันทีไม่มีค่าใช้จ่าย!
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              <a
                href="/krurank"
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Gamepad2 className="w-4 h-4 shrink-0" />
                <span>ซ้อมฟรี 15 ข้อ/วัน</span>
              </a>
              <a
                href={KRURANK_TELEGRAM_FREE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>เข้า @krurank_free</span>
              </a>
            </div>
          </div>
        </section>

        {/* =================================================================
            4. INTERACTIVE 3-STEP EXPERIENCE STUDIO
        ================================================================== */}
        <TeacherPrepJourneyStudio
          onOpenVipDetail={(product) => {
            setSelectedDetailProduct(product);
            setIsDetailModalOpen(true);
          }}
        />

        {/* =================================================================
            5. REAL KRURANK PRICING GRID (ฟรี 0฿ / เครดิต 59฿ / PRO 199฿ / วิชาเอก 149฿ [PRO 99฿])
               + OPTIONAL MNEMONIC SONGS COMPANION + FREE A4 PDF + 3-LAYER GUARANTEE
        ================================================================== */}
        <section className="space-y-10 scroll-mt-24" id="krurank-pricing">
          <div id="join-telegram" className="text-center max-w-3xl mx-auto space-y-3 scroll-mt-24">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FEF9EF] border border-[#FDE68A] text-xs font-extrabold text-[#92400E]">
              <Coins className="w-3.5 h-3.5 text-[#D97706]" />
              <span>ตารางราคาจริง KruRank ปัจจุบัน • ไม่มีรายเดือนแอบแฝง</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A]">
              เลือกแผนซ้อมสอบ{" "}
              <span className="text-[#2563EB]">KruRank</span>{" "}
              ที่ตรงกับเป้าหมายของคุณ
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              เริ่มซ้อมฟรีได้ทันที 0 ฿ (15 ข้อ/วัน + Mini Mock 5 ข้อ + ฟรีเอกละ 5 ข้อ) หรืออัปเกรด PRO 199 ฿ ใช้ยาวตลอดฤดูกาล 2569–2570
            </p>
          </div>

          {/* 4-Card Exact Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
            {KRURANK_PRICING_TIERS.map((tier) => (
              <article
                key={tier.id}
                className={`rounded-3xl p-6 bg-white shadow-sm border-2 ${tier.borderClass} flex flex-col justify-between space-y-5 transition-all`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full border ${tier.badgeClass}`}
                    >
                      {tier.badge}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] leading-snug">
                      {tier.name}
                    </h3>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-black text-[#0F172A] tabular-nums">
                        {tier.price}
                      </span>
                      <span className="text-xs text-[#64748B] font-medium">
                        {tier.period}
                      </span>
                    </div>
                    {tier.subPriceTag && (
                      <div className="inline-flex items-center px-3 py-1 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] text-xs font-extrabold text-[#0F766E]">
                        {tier.subPriceTag}
                      </div>
                    )}
                  </div>

                  <ul className="space-y-2.5 pt-3 border-t border-[#F1F5F9]">
                    {tier.features.map((feat, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-start gap-2 text-xs sm:text-[13px] text-[#1E293B] leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 pt-2">
                  <a
                    href={tier.ctaHref}
                    className={`w-full min-h-[46px] py-3 px-4 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-2xs transition-all ${tier.ctaStyle}`}
                  >
                    <span>{tier.ctaText}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </a>

                  {tier.detailProduct && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDetailProduct(tier.detailProduct!);
                        setIsDetailModalOpen(true);
                      }}
                      className="w-full min-h-[44px] py-2.5 px-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#EFF6FF] text-[#0F172A] font-bold text-xs flex items-center justify-center gap-1.5 border border-[#E2E8F0] transition-all cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                      <span>ดูรายละเอียดเจาะลึก &amp; FAQ</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* OPTIONAL COMPANION PACK: MNEMONIC LAW SONGS VOL.1 (199 ฿) */}
          <div
            id="pillar-songs"
            className="scroll-mt-24 rounded-3xl bg-white border-2 border-[#DDD6FE] p-6 sm:p-8 shadow-sm"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-2xl bg-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Headphones className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-0.5 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] text-xs font-extrabold">
                      🎧 ตัวช่วยเสริมสายฟัง • หูจำแม่นตอนขับรถ
                    </span>
                    <span className="text-sm font-black text-[#0F172A]">
                      199 ฿{" "}
                      <span className="text-xs font-semibold text-[#94A3B8] line-through">
                        390 ฿
                      </span>{" "}
                      <span className="text-xs font-semibold text-[#64748B]">
                        (จ่ายครั้งเดียวโหลดฟังออฟไลน์ตลอดชีพ)
                      </span>
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] leading-snug">
                    อัลบั้มเพลงช่วยจำกฎหมายครู Vol.1 (MP3 10 เพลงเต็ม + สมุดเนื้อร้อง PDF)
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    สำหรับคนทำงานประจำที่ไม่มีเวลาอ่านชีต เปลี่ยน พ.ร.บ. โทษวินัย 5 สถาน จรรยาบรรณ และ Backward Design ให้เป็นเพลงท่อนฮุกติดหู เปิดฟังตอนขับรถคู่กับการซ้อม KruRank ยิ่งจำแม่นเป็น 2 เท่า!
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0 lg:w-64">
                <a
                  href={getLineOrderUrl(PREP_SONGS_ONLY_DATA.lineOrderMsg)}
                  onClick={(e) => handleProductOrderClick(e, PREP_SONGS_ONLY_DATA)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Music className="w-4 h-4 shrink-0" />
                  <span>สั่งซื้ออัลบั้มเพลง (199 ฿)</span>
                </a>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/music-store"
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#F5F3FF] border border-[#E2E8F0] text-[#0F172A] font-bold text-xs flex items-center justify-center transition-colors"
                  >
                    ฟังตัวอย่าง
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDetailProduct(PREP_SONGS_ONLY_DATA);
                      setIsDetailModalOpen(true);
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#F5F3FF] border border-[#E2E8F0] text-[#6D28D9] font-bold text-xs flex items-center justify-center transition-colors cursor-pointer"
                  >
                    รายละเอียด
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* TROJAN HORSE FREEBIE BOX (1-PAGE A4 PDF + LINE OA LEAD CAPTURE) */}
          <div
            id="free-cheat-sheet"
            className="scroll-mt-24 rounded-3xl bg-gradient-to-br from-[#FFFDF7] via-white to-[#EFF6FF]/60 border-2 border-[#BFDBFE] p-6 sm:p-8 shadow-sm"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF9EF] border border-[#FDE68A] text-[#92400E] text-xs font-extrabold">
                  <FileText className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <span>แจกฟรี 0 ฿ • ไฟล์ PDF 1 หน้า A4 เป๊ะ (ปริ้นต์ขาว-ดำก็ชัด)</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                  🎁 รับฟรี! ชีตสรุป 10 จุดดักหลอก พ.ร.บ. (1 หน้า A4 พร้อมปริ้นต์)
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  สรุปเทียบชัดๆ <strong className="text-[#0F172A]">&quot;ข้อสอบชอบหลอก vs คำตอบที่ถูกฟันธง&quot;</strong> ครบ 10 เรื่องออกสอบทุกปี
                  (โทษวินัย 5 สถาน, ใบประกอบวิชาชีพ 5 ปี/180 วัน, ประเมินครูผู้ช่วย 2 ปี 4 ครั้ง, Backward Design, จรรยาบรรณ 5 ด้าน, ระเบียบการลา ฯลฯ)
                  พร้อม QR Code สแกนเข้าซ้อม KruRank ฟรีวันละ 15 ข้อ
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 lg:w-72">
                <a
                  href={getLineOrderUrl("สอบครู")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>รับฟรีผ่าน LINE OA (พิมพ์: สอบครู)</span>
                </a>

                <a
                  href="/downloads/AiAon_10_Traps_Teacher_Prep_1Page.pdf"
                  download="AiAon_10_Traps_Teacher_Prep_1Page.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-5 py-2.5 rounded-2xl bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] hover:border-[#2563EB] text-[#1D4ED8] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>ดาวน์โหลด PDF ทันที (1 หน้า A4)</span>
                </a>
              </div>
            </div>
          </div>

          {/* 3-LAYER RISK REVERSAL GUARANTEE BOX */}
          <div className="rounded-3xl bg-white border border-[#BFDBFE] p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                    การันตีความสบายใจ 3 ชั้นสำหรับว่าที่ครูผู้ช่วย 100%
                  </h3>
                  <p className="text-xs text-[#475569]">
                    ออกแบบโดยครูตัวจริงที่เข้าใจหัวอกคนทำงานประจำเตรียมสอบ ไม่มีค่าใช้จ่ายรายเดือนแอบแฝง
                  </p>
                </div>
              </div>
              <a
                href={getLineOrderUrl(consultLineMsg)}
                onClick={handleConsultClick}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-2xs transition-all shrink-0 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>ทัก LINE ถามครูอ้น (@deu6776s)</span>
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  num: "ชั้นที่ 1",
                  title: "ลองซ้อมฟรีครบทุกอย่างก่อนเสียเงิน",
                  desc: "ซ้อมฟรีวันละ 15 ข้อ + ห้องสอบ Mini Mock 5 ข้อ + ลองฟรีครบทั้ง 14 วิชาเอก (เอกละ 5 ข้อ) และเข้าช่อง Telegram @krurank_free ฟรีวันละ 4 รอบ",
                },
                {
                  num: "ชั้นที่ 2",
                  title: "จ่ายครั้งเดียว ไม่มีรายเดือน 100%",
                  desc: "เติมเครดิต 59 ฿ ไม่หมดอายุ, KruRank PRO 199 ฿ ใช้ยาวตลอดฤดูกาลสอบ 2569–2570 พร้อมสิทธิ์ซื้อวิชาเอก Add-on ลดเหลือ 99 ฿",
                },
                {
                  num: "ชั้นที่ 3",
                  title: "คัดกรองโดยครูตัวจริง + อ้างอิงตัวบทจริง",
                  desc: "พัฒนาและตรวจสอบเนื้อหาโดยครูอ้น (ค.ศ.2 รร.หาดใหญ่วิทยาลัย) เฉลย 4 มิติทุกข้อพร้อมตัวบทกฎหมายจริง ซิงค์ข้ามเครื่องด้วย LINE / Google",
                },
              ].map((g) => (
                <div
                  key={g.num}
                  className="rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] p-5 space-y-2"
                >
                  <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-xs font-extrabold">
                    {g.num}
                  </span>
                  <h4 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                    {g.title}
                  </h4>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {g.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 7-PILLARS TEACHER PREP DETAIL MODAL (Warm Premium Editorial Light) */}
      <AnimatePresence>
        {isDetailModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/60 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              className="relative bg-[#FAF8F5] border border-[#E2E8F0] rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-8 shadow-2xl"
            >
              <div className="sticky top-0 z-50 flex items-center justify-between gap-3 py-3 px-4 -mx-2 sm:-mx-4 bg-white/95 backdrop-blur-sm border border-[#E2E8F0] rounded-2xl mb-6 shadow-2xs">
                <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] flex items-center gap-2 min-w-0">
                  <Crown className="w-4 h-4 text-[#D97706] shrink-0" />
                  <span className="truncate">
                    เจาะลึก 7 องค์ประกอบหลัก • {selectedDetailProduct.title}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsDetailModalOpen(false)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>ปิดหน้าต่าง</span>
                </button>
              </div>

              <TeacherPrepDetailSection
                product={selectedDetailProduct}
                onClose={() => setIsDetailModalOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
