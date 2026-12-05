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
  AlertTriangle,
  Bot,
  Gift,
  Play,
  Download,
  FileText,
  X,
} from "lucide-react";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import {
  PREP_SONGS_ONLY_DATA,
  PREP_DUO_BUNDLE_DATA,
  KRURANK_AI_PRO_DATA,
  PrepVipProduct,
} from "@/components/prep/prepDataHelper";
import { TeacherPrepDetailSection } from "@/components/prep/TeacherPrepDetailSection";
import { TeacherPrepJourneyStudio } from "@/components/prep/TeacherPrepJourneyStudio";
import { getLineOrderUrl } from "@/lib/line";

interface PrepPricingTier {
  id: string;
  name: string;
  price: string;
  originalPrice?: string;
  unitAnchor: string;
  period: string;
  badge: string;
  badgeClass: string;
  borderClass: string;
  isPopular: boolean;
  isFreeStarter?: boolean;
  productData: PrepVipProduct | null;
  features: string[];
  ctaText: string;
  priceAnchorBanner?: string;
}

const PREP_TIERS: PrepPricingTier[] = [
  {
    id: "free-starter",
    name: "เริ่มต้นทดลองฟรี (Free Starter)",
    price: "ฟรี 0 ฿",
    unitAnchor: "เฉลี่ย 0 ฿ / วัน • ลองใช้งานจริงก่อนตัดสินใจ",
    period: "เปิดผ่านมือถือได้เลย ไม่ต้องโหลดแอป",
    badge: "🟢 ทดลองฟรี • ไม่ต้องสมัครสมาชิก",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200 font-bold",
    borderClass: "border-[#E2E8F0] hover:border-emerald-400",
    isPopular: false,
    isFreeStarter: true,
    productData: null,
    features: [
      "🎮 ซ้อมทำข้อสอบบน KruRank AI ฟรีวันละ 15 ข้อ (เปิดผ่านมือถือได้เลย ไม่ต้องโหลดแอป)",
      "🎧 ทดลองฟังตัวอย่างเพลงช่วยจำกฎหมายครู (Mnemonic Songs Preview) พร้อมเนื้อร้องท่อนฮุก",
      "🤖 ลองระบบครูอ้น AI ชี้จุดดักหลอกและสูตรจำด่วนรายข้อบนหน้าเว็บ",
      "🏆 ทดลองเช็กความแม่นยำและดูอันดับคะแนนบนทำเนียบ KruRank AI",
    ],
    ctaText: "เข้าซ้อม KruRank AI ฟรีเลย",
  },
  {
    id: "songs-only",
    name: "อัลบั้มเพลงช่วยจำกฎหมายครู Vol.1 (MP3 + PDF)",
    price: "199 ฿",
    originalPrice: "390 ฿",
    unitAnchor: "เฉลี่ยเพียง ~20 ฿ / เพลง • โหลดเก็บฟังตลอดชีพ",
    period: "จ่ายครั้งเดียว • ซื้อแยกสายฟัง",
    badge: "🎧 ซื้อแยกสายฟัง • หูจำแม่น",
    badgeClass: "bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE] font-bold",
    borderClass: "border-[#DDD6FE] hover:border-[#7C3AED]",
    isPopular: false,
    productData: PREP_SONGS_ONLY_DATA,
    features: [
      "🎵 ไฟล์เพลง MP3 ช่วยจำ พ.ร.บ. และวินัยครู 10 เพลงเต็ม โหลดฟังออฟไลน์ตอนขับรถได้ตลอดชีพ",
      "📖 สมุดเนื้อร้อง PDF ไฮไลต์คำสำคัญและจุดออกสอบซ้ำ พร้อมพิมพ์หรืออ่านบน iPad / มือถือ",
      "🚗 ออกแบบทำนองโดยครูดนตรีสากลตัวจริง เปลี่ยนเวลาเดินทางเป็นคะแนนสอบแบบไม่เครียด",
      "📱 เปิดฟังได้ทั้ง iPhone, Android, คอมพิวเตอร์ และเปิดในรถโดยไม่ต้องต่ออินเทอร์เน็ต",
    ],
    ctaText: "สั่งซื้ออัลบั้มเพลงช่วยจำ (199 ฿)",
  },
  {
    id: "duo-bundle-pass",
    name: "แพ็กคู่หูสอบติด: KruRank AI PRO + อัลบั้มเพลงเต็ม",
    price: "390 ฿",
    originalPrice: "499 ฿",
    unitAnchor: "ตกวันละไม่ถึง 2 บาท • จ่ายครั้งเดียวตลอดฤดูกาลสอบ",
    period: "โปรเปิดตัว 390 ฿ (จากปกติ 499 ฿)",
    badge: "👑 แนะนำอันดับ 1 • โปรเปิดตัว 390 ฿",
    badgeClass: "bg-amber-400 text-[#0F172A] border-amber-500 font-black",
    borderClass:
      "border-amber-400 shadow-md ring-2 ring-amber-400/25 lg:scale-[1.02]",
    isPopular: true,
    productData: PREP_DUO_BUNDLE_DATA,
    priceAnchorBanner:
      "คอร์สติวทั่วไป 3,500–8,000 ฿ • ชุดคู่หู KruRank AI + เพลงช่วยจำ จ่ายครั้งเดียว 390 ฿ (ตกวันละไม่ถึง 2 บาท)",
    features: [
      "🎮 ปลดล็อก KruRank AI PRO ทำข้อสอบไม่อั้น + AI ครูอ้นชี้จุดหลอก 24 ชม. + ทำเนียบจัดอันดับประเทศ (ตลอดฤดูกาลสอบ)",
      "🎵 แถมครบ! อัลบั้มเพลงช่วยจำกฎหมายครู Vol.1 (MP3 + สมุดเนื้อร้อง PDF มูลค่า 199 ฿)",
      "🎁 โบนัสแถมฟรี: สิทธิ์เข้ากลุ่ม Telegram อัปเดตแนวข้อสอบเป็นรอบเวลา + ส่วนลด 50% ระบบแฟ้มประเมินครูผู้ช่วย (AONA08) เมื่อสอบติด",
      "📸 การ์ดคะแนนสวยพร้อมแชร์ลง TikTok / Reels / IG Story + โหมด Mock Exam จับเวลาเหมือนห้องสอบจริง",
    ],
    ctaText: "สมัครแพ็กคู่หูสอบติด (390 ฿)",
  },
];

export function TeacherPrepView() {
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  const [selectedDetailProduct, setSelectedDetailProduct] =
    useState<PrepVipProduct>(PREP_DUO_BUNDLE_DATA);
  const { openLineModal } = useLineModal();

  const consultLineMsg =
    "สวัสดีครับครูอ้น สนใจเตรียมสอบครูผู้ช่วยชุด 'หูจำแม่น (อัลบั้มเพลงช่วยจำ พ.ร.บ.) + มือกาไว (KruRank AI)' รบกวนช่วยแนะนำแผนที่เหมาะกับผมหน่อยครับ 🙏";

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
            1. ABOVE-THE-FOLD HERO (หูจำแม่น + มือกาไว • 3 Micro-Trust + LINE + Identity Mirroring)
        ================================================================== */}
        <section className="text-center max-w-5xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs sm:text-sm font-bold"
          >
            <GraduationCap className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>
              AIAON PREP • สูตร &quot;หูจำแม่น (เพลงช่วยจำ พ.ร.บ.) + มือกาไว (KruRank AI)&quot;
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-[#0F172A]"
          >
            ไม่มีเวลาอ่านชีตเป็นปึก...{" "}
            <span className="text-[#2563EB]">
              ก็สอบติดครูผู้ช่วยรอบนี้ได้!
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-sm sm:text-base lg:text-lg text-[#475569] max-w-3xl mx-auto leading-relaxed"
          >
            เปลี่ยนเวลาขับรถเป็นคะแนนสอบด้วย{" "}
            <strong className="text-[#6D28D9]">&apos;อัลบั้มเพลงช่วยจำ พ.ร.บ.&apos;</strong>{" "}
            + ซ้อมดักจุดหลอกวันละ 3 นาทีบนเว็บแอป{" "}
            <strong className="text-[#1D4ED8]">KruRank AI</strong> โดย{" "}
            <strong className="text-[#0F172A]">
              ครูอ้น (ครูดนตรีสากล ค.ศ.2 &amp; ผู้พัฒนาระบบ AI)
            </strong>
          </motion.p>

          {/* 3 Micro-Trust Badges */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap items-center justify-center gap-2.5 pt-1"
          >
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A] shadow-2xs">
              <Headphones className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
              <span>หูจำแม่น: อัลบั้มเพลงช่วยจำ พ.ร.บ. ฟังตอนขับรถได้ทันที</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A] shadow-2xs">
              <Gamepad2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span>มือกาไว: KruRank AI ซ้อมฟรีวันละ 15 ข้อ • ไม่ต้องโหลดแอป</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A] shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
              <span>แพ็กคู่หูโปรเปิดตัว 390 ฿ • ตกวันละไม่ถึง 2 บาท</span>
            </span>
          </motion.div>

          {/* Primary + Secondary + Zero-Friction LINE OA CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2"
          >
            <button
              type="button"
              onClick={() => jumpToSection("simulator")}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>ทดลองซ้อมสอบ + ฟังเพลงฟรี (30 วิ)</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => jumpToSection("join-telegram")}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-2xl bg-white hover:bg-[#FEF9EF] border border-[#F59E0B] text-[#92400E] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-2xs cursor-pointer"
            >
              <Crown className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>ดูแพ็กคู่หูสอบติด (390 ฿)</span>
            </button>

            <a
              href={getLineOrderUrl(consultLineMsg)}
              onClick={handleConsultClick}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>ทัก LINE ปรึกษาแผนติวฟรี (@deu6776s)</span>
            </a>
          </motion.div>

          {/* Identity Mirroring Bar (1-Tap Pain Point -> Instant Jump) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="pt-3"
          >
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5 sm:p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-center gap-2.5">
              <span className="text-xs font-extrabold text-[#475569] shrink-0">
                🎯 คุณกำลังติดปัญหาไหน? จิ้มตรงจุด:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => jumpToSection("pillar-songs")}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#F5F3FF] border border-[#E2E8F0] hover:border-[#7C3AED] text-xs font-bold text-[#334155] hover:text-[#6D28D9] transition-colors cursor-pointer"
                >
                  🎧 ไม่มีเวลาอ่านชีต / ขับรถทุกวัน → เพลงช่วยจำ พ.ร.บ.
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection("pillar-krurank")}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB] text-xs font-bold text-[#334155] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                >
                  🎮 อยากซ้อมดักจุดหลอกวันละ 3 นาที → KruRank AI
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection("simulator")}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB] text-xs font-bold text-[#334155] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                >
                  ⚡ ลองซ้อมสอบ + ฟังเพลงฟรี 30 วิ
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection("join-telegram")}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#FEF9EF] hover:bg-[#FEF3C7] border border-[#FDE68A] text-xs font-extrabold text-[#92400E] transition-colors cursor-pointer"
                >
                  👑 แพ็กคู่หูสอบติด 390 ฿
                </button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* =================================================================
            2. 2 FLAGSHIP HEROES SHOWCASE (หูจำแม่น: เพลงช่วยจำ + มือกาไว: KruRank AI)
               + Compact Bonus Strip for Telegram Group
        ================================================================== */}
        <section className="space-y-6" aria-labelledby="pillars-heading">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-extrabold text-[#2563EB]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>2 เรือธงคู่หูสอบติดพร้อมใช้งานจริง 100%</span>
            </span>
            <h2
              id="pillars-heading"
              className="text-2xl sm:text-4xl font-extrabold text-[#0F172A]"
            >
              สูตร &quot;หูจำแม่น + มือกาไว&quot; สำหรับคนทำงานประจำ
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              ฟังเพลงจำกฎหมายตอนเดินทาง แล้วซ้อมดักจุดหลอกวันละ 3 นาทีบน KruRank AI สะสมความแม่นยำทุกวันโดยไม่ต้องอดนอนอ่านชีตเป็นปึก
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* FLAGSHIP 1: MNEMONIC SONGS (หูจำแม่น) */}
            <article
              id="pillar-songs"
              className="scroll-mt-24 rounded-3xl bg-white border border-[#DDD6FE] p-6 sm:p-8 shadow-sm flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] text-xs font-extrabold whitespace-nowrap">
                    เรือธงที่ 1 • หูจำแม่น (Earworm Effect)
                  </span>
                  <span className="text-xs font-bold text-[#6D28D9] whitespace-nowrap">
                    ซื้อแยก 199 ฿ • หรือรวมในแพ็กคู่หู 390 ฿
                  </span>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Headphones className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                      อัลบั้มเพลงช่วยจำกฎหมายครู Vol.1 (MP3 + เนื้อร้อง PDF)
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-relaxed">
                      เปลี่ยน พ.ร.บ. และตัวเลขวัน/ปีสุดหิน ให้เป็นท่อนฮุกติดหู เปิดฟังตอนขับรถหรืออาบน้ำ แค่ 3 รอบก็จำขึ้นใจ
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F5F3FF]/70 border border-[#DDD6FE] p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#6D28D9]">
                    <Music className="w-4 h-4 shrink-0" />
                    <span>ครอบคลุมหัวข้อออกสอบซ้ำทุกสนาม สพฐ.</span>
                  </div>
                  <p className="text-xs text-[#334155] leading-relaxed">
                    โทษวินัย 5 สถาน • Backward Design &amp; Bloom&apos;s 6 ขั้น • มาตรฐานวิชาชีพ 3 ด้าน &amp; จรรยาบรรณ 5 ด้าน (ครบ 10 เพลงเต็ม MP3 + สมุดเนื้อร้อง PDF)
                  </p>
                </div>

                <ul className="space-y-2 text-xs sm:text-sm text-[#1E293B]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>ไฟล์ MP3 คุณภาพสตูดิโอ โหลดเก็บในมือถือเปิดฟังออฟไลน์ในรถได้ตลอดชีพ</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>แถมสมุดเนื้อร้อง PDF ไฮไลต์คำสำคัญและจุดที่ข้อสอบชอบออกหลอก</span>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => jumpToSection("simulator")}
                  className="w-full min-h-[44px] px-4 py-3 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Headphones className="w-4 h-4 shrink-0" />
                  <span>ลองฟังเมโลดี้ท่อนฮุกฟรี</span>
                </button>
                <Link
                  href="/music-store"
                  className="w-full min-h-[44px] px-4 py-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#F5F3FF] border border-[#E2E8F0] text-[#0F172A] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Music className="w-4 h-4 text-[#7C3AED] shrink-0" />
                  <span>ดูคลังเพลงใน Music Store</span>
                </Link>
              </div>
            </article>

            {/* FLAGSHIP 2: KRURANK AI (มือกาไว) */}
            <article
              id="pillar-krurank"
              className="scroll-mt-24 rounded-3xl bg-white border border-[#93C5FD] p-6 sm:p-8 shadow-sm flex flex-col justify-between space-y-6 ring-2 ring-[#2563EB]/10"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] text-xs font-extrabold whitespace-nowrap">
                    เรือธงที่ 2 • มือกาไว (KruRank AI)
                  </span>
                  <span className="text-xs font-bold text-[#1D4ED8] whitespace-nowrap">
                    ซ้อมฟรีวันละ 15 ข้อ • ไม่ต้องโหลดแอป
                  </span>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                      KruRank AI เว็บแอปซ้อมสอบสด &amp; ทำเนียบอันดับประเทศ
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-relaxed">
                      ซ้อมดักจุดหลอกวันละ 3 นาทีบนมือถือ มีครูอ้น AI ติวเตอร์ชี้จุดหลอก 24 ชม. + สูตรจำด่วนฟันธง 1 ประโยค
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#EFF6FF]/70 border border-[#BFDBFE] p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#1D4ED8]">
                    <Bot className="w-4 h-4 shrink-0" />
                    <span>ครบ ภาค ก (กฎหมาย/วินัย/จรรยาบรรณ) + 5 วิชาเอกยอดนิยม</span>
                  </div>
                  <p className="text-xs text-[#334155] leading-relaxed">
                    เอกดนตรีสากล • ปฐมวัย • ภาษาไทย • คณิตศาสตร์ • คอมพิวเตอร์ พร้อมโหมด Mock Exam จับเวลาเหมือนห้องสอบจริง
                  </p>
                </div>

                <ul className="space-y-2 text-xs sm:text-sm text-[#1E293B]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>ทำเนียบจัดอันดับระดับประเทศ เทียบความแม่นยำแยกตามวิชาเอก &amp; เขตพื้นที่</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>การ์ดคะแนนสวยพร้อมแชร์ลง TikTok / Reels / IG Story ใน 1 วินาที</span>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <a
                  href="/krurank"
                  className="w-full min-h-[44px] px-4 py-3 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4 shrink-0" />
                  <span>เข้าซ้อม KruRank AI ฟรีเลย</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDetailProduct(KRURANK_AI_PRO_DATA);
                    setIsDetailModalOpen(true);
                  }}
                  className="w-full min-h-[44px] px-4 py-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#0F172A] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>เจาะลึกฟีเจอร์ KruRank PRO</span>
                </button>
              </div>
            </article>
          </div>

          {/* Compact Bonus Strip: Telegram Group */}
          <div className="rounded-2xl bg-[#FEF9EF] border border-[#FDE68A] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#0F172A] flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-[#92400E]">
                  โบนัสแถมฟรีสำหรับสมาชิกแพ็กคู่หูสอบติด (390 ฿)
                </div>
                <p className="text-xs sm:text-sm text-[#1E293B] font-medium leading-relaxed">
                  รับสิทธิ์เข้า <strong>กลุ่ม Telegram อัปเดตแนวข้อสอบเป็นรอบเวลา</strong> (ฝึกทำ Poll ในกลุ่มได้เลย) + <strong>ส่วนลด 50% ระบบแฟ้มประเมินครูผู้ช่วย (AONA08)</strong> เมื่อสอบติด!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => jumpToSection("join-telegram")}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-[#FFFBEB] border border-[#F59E0B] text-[#92400E] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>ดูรายละเอียดแพ็กคู่หู 390 ฿</span>
            </button>
          </div>
        </section>

        {/* =================================================================
            3. INTERACTIVE EXPERIENCE (Reciprocity / Endowment Effect)
            3-Step Studio: ลองซ้อมสอบ + AI เฉลย + ฟังเมโลดี้เพลงช่วยจำ
        ================================================================== */}
        <TeacherPrepJourneyStudio
          onOpenVipDetail={(product) => {
            setSelectedDetailProduct(product);
            setIsDetailModalOpen(true);
          }}
        />

        {/* =================================================================
            4. BEFORE / AFTER COMPARISON + LIFETIME TEACHER JOURNEY
        ================================================================== */}
        <section className="rounded-3xl p-6 sm:p-10 border border-[#E2E8F0] bg-white shadow-sm space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-extrabold tracking-wide text-[#B45309]">
              BEFORE VS AFTER • เปลี่ยนเวลาว่างวันละนิดให้เป็นคะแนนสอบจริง
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              ทำไมคนทำงานประจำถึงเลือกสูตร &quot;หูจำแม่น + มือกาไว&quot;?
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              ไม่ได้แค่ช่วยเตรียมสอบให้ติดในรอบเดียว แต่เตรียมเครื่องมือลดงานเอกสารไว้รอรับตั้งแต่วันแรกที่บรรจุเป็นครูผู้ช่วย
            </p>
          </div>

          {/* Crisp Before vs After Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl p-5 sm:p-6 bg-rose-50/70 border border-rose-200 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-rose-700">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>อ่านชีตแบบเดิม (ไม่มีเวลา แถมจำไม่เข้าหัว)</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#475569]">
                <li>• ทำงานประจำทั้งวัน กลับมาหมดแรง ไม่มีเวลาเปิดชีตเป็นปึกๆ</li>
                <li>• คอร์สติวทั่วไป 3,500–8,000 ฿ คลิปยาวเป็นชั่วโมงจนเรียนไม่จบ</li>
                <li>• ท่องมาตรากฎหมายแบบเดิม พอเจอชอยส์ดักหลอกก็สับสนเสียคะแนน</li>
              </ul>
            </div>

            <div className="rounded-2xl p-5 sm:p-6 bg-emerald-50/70 border border-emerald-200 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>สูตรหูจำแม่น + มือกาไว (วันละ 10–15 นาทีก็เอาอยู่)</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#1E293B]">
                <li>• ขับรถเปิดฟังเพลงช่วยจำ พ.ร.บ. ซ้ำๆ จำตัวเลขและมาตราขึ้นใจไม่ลืม</li>
                <li>• พักเที่ยง/ก่อนนอนซ้อม KruRank AI วันละ 3 นาที รู้จุดดักหลอกทันที</li>
                <li>• แพ็กคู่หูจ่ายครั้งเดียว 390 ฿ แถมฟรีกลุ่ม Telegram อัปเดตแนวข้อสอบ</li>
              </ul>
            </div>
          </div>

          {/* 3-Stage Lifetime Journey */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            {[
              {
                stage: "STAGE 1 • ช่วงเตรียมสอบบรรจุ",
                title: "หูจำแม่น (เพลง พ.ร.บ.) + มือกาไว (KruRank AI)",
                desc: "ฟังเพลงช่วยจำตอนขับรถ + ซ้อมดักจุดหลอกบน KruRank AI ทุกวัน พร้อมกลุ่ม Telegram อัปเดตแนวข้อสอบจนมั่นใจเต็มร้อย",
                badge: "KruRank + เพลงช่วยจำ",
                textColor: "text-[#1D4ED8]",
              },
              {
                stage: "STAGE 2 • ครูผู้ช่วย 2 ปีแรก (ประเมิน 4 ครั้ง)",
                title: "ผ่านประเมินเข้มข้นแบบไม่เหนื่อย",
                desc: "เมื่อสอบติด รับสิทธิ์ส่วนลด 50% ระบบแฟ้มประเมินครูผู้ช่วย E-Portfolio [AONA08] เก็บหลักฐานครบทุกตัวชี้วัด",
                badge: "ส่วนลด 50% AONA08",
                textColor: "text-[#6D28D9]",
              },
              {
                stage: "STAGE 3 • ครู ค.ศ.2 – ค.ศ.3 & งานโรงเรียน",
                title: "เสกงาน ว.PA & SAR เสร็จในคลิกเดียว",
                desc: "ต่อยอดสู่ระบบเช็คชื่อ LINE [AONE01] และระบบเล่ม ว.PA & SAR 15 ตัวชี้วัดอัตโนมัติ [AONA07] คืนเวลาให้ชีวิตครู",
                badge: "AONA07 + 20 ระบบครู",
                textColor: "text-[#B45309]",
              },
            ].map((step, sIdx) => (
              <div
                key={sIdx}
                className="rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] bg-[#FAF8F5] flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-xs font-extrabold ${step.textColor}`}>
                      {step.stage}
                    </span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[#475569] font-semibold whitespace-nowrap">
                      {step.badge}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =================================================================
            5. 3-CARD PRICING GRID + PRICE ANCHOR + 3-LAYER RISK REVERSAL
        ================================================================== */}
        <section className="space-y-10 scroll-mt-24" id="join-telegram">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF9EF] border border-[#FDE68A] text-xs font-extrabold text-[#92400E]">
              <Crown className="w-3.5 h-3.5 text-[#D97706]" />
              <span>เลือกง่าย 3 แพ็กเกจชัดเจน • ไม่มีรายเดือนแอบแฝง</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A]">
              เลือกแผนเตรียมสอบ{" "}
              <span className="text-[#D97706]">KruRank AI &amp; เพลงช่วยจำ</span>{" "}
              ที่ใช่สำหรับคุณ
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              เริ่มซ้อมฟรี 0 ฿ ได้เลยวันนี้ หรือจัดเต็มแพ็กคู่หูสอบติดโปรเปิดตัว 390 ฿ คุ้มกว่าคอร์สติวหลายพันบาท
            </p>
          </div>

          {/* Price Comparison Anchor Strip */}
          <div className="max-w-4xl mx-auto rounded-2xl bg-[#FEF9EF] border border-[#F59E0B]/60 px-5 py-3.5 text-center shadow-2xs">
            <p className="text-xs sm:text-sm font-extrabold text-[#92400E] leading-relaxed">
              💡 เทียบความคุ้มค่า: คอร์สติวทั่วไป{" "}
              <span className="line-through text-[#B45309]/80">3,500–8,000 ฿</span>{" "}
              • ชุดคู่หู KruRank AI + เพลงช่วยจำ{" "}
              <span className="text-[#0F172A] underline decoration-amber-400 decoration-2 underline-offset-2">
                จ่ายครั้งเดียว 390 ฿ (ตกวันละไม่ถึง 2 บาท)
              </span>
            </p>
          </div>

          {/* 3 Clean Cards (grid-cols-1 lg:grid-cols-3) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
            {PREP_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-3xl p-6 sm:p-7 bg-white shadow-sm border ${tier.borderClass} flex flex-col justify-between space-y-6 transition-all`}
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
                    <h3
                      onClick={() => {
                        if (tier.productData) {
                          setSelectedDetailProduct(tier.productData);
                          setIsDetailModalOpen(true);
                        }
                      }}
                      className={`text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug ${
                        tier.productData
                          ? "cursor-pointer hover:text-[#2563EB] transition-colors"
                          : ""
                      }`}
                    >
                      {tier.name}
                    </h3>

                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-black text-[#0F172A]">
                        {tier.price}
                      </span>
                      {tier.originalPrice && (
                        <span className="text-base font-bold text-[#94A3B8] line-through">
                          {tier.originalPrice}
                        </span>
                      )}
                      <span className="text-xs text-[#64748B] font-medium">
                        {tier.period}
                      </span>
                    </div>

                    {/* Unit-Price Anchor Pill */}
                    <div className="inline-flex items-center px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] text-xs font-bold text-[#0F766E]">
                      {tier.unitAnchor}
                    </div>

                    {/* Price Anchor Banner for Recommended Duo Pack */}
                    {tier.priceAnchorBanner && (
                      <div className="rounded-xl bg-[#FEF9EF] border border-[#FDE68A] p-3 text-xs font-bold text-[#92400E] leading-relaxed">
                        🔥 {tier.priceAnchorBanner}
                      </div>
                    )}
                  </div>

                  <ul className="space-y-2.5 pt-3 border-t border-[#F1F5F9]">
                    {tier.features.map((feat, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1E293B] leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {tier.isFreeStarter ? (
                  <div className="space-y-2.5 pt-2">
                    <a
                      href="/krurank"
                      className="w-full min-h-[48px] py-3 px-4 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                    >
                      <Gamepad2 className="w-4 h-4 shrink-0" />
                      <span>{tier.ctaText}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </a>
                    <button
                      type="button"
                      onClick={() => jumpToSection("simulator")}
                      className="w-full min-h-[44px] py-2.5 px-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#EFF6FF] text-[#0F172A] font-bold text-xs flex items-center justify-center gap-1.5 border border-[#E2E8F0] transition-all cursor-pointer"
                    >
                      <Headphones className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                      <span>ลองฟังตัวอย่างเพลงช่วยจำด้านบน</span>
                    </button>
                  </div>
                ) : (
                  tier.productData && (
                    <div className="space-y-2.5 pt-2">
                      <a
                        href={getLineOrderUrl(tier.productData.lineOrderMsg)}
                        onClick={(e) =>
                          handleProductOrderClick(e, tier.productData!)
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        data-line-title={tier.productData.title}
                        data-line-price={tier.productData.price}
                        data-line-code={tier.productData.id}
                        className="w-full min-h-[48px] py-3 px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer bg-[#06C755] hover:bg-[#05b34c] text-[#052E16]"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>{tier.ctaText}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          if (tier.productData)
                            setSelectedDetailProduct(tier.productData);
                          setIsDetailModalOpen(true);
                        }}
                        className="w-full min-h-[44px] py-2.5 px-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#F1ECE4] text-[#0F172A] font-bold text-xs flex items-center justify-center gap-1.5 border border-[#E2E8F0] transition-all cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                        <span>เจาะลึก 7 ข้อ &amp; FAQ แพ็กนี้</span>
                      </button>
                    </div>
                  )
                )}
              </div>
            ))}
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
                  🎁 ยังไม่รีบซื้อ? รับฟรี! ชีตสรุป 10 จุดดักหลอก พ.ร.บ. (1 หน้า A4 พร้อมปริ้นต์)
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  สรุปเทียบชัดๆ <strong className="text-[#0F172A]">&quot;ข้อสอบชอบหลอก vs คำตอบที่ถูกฟันธง&quot;</strong> ครบ 10 เรื่องออกสอบทุกปี
                  (โทษวินัย 5 สถาน, ใบประกอบวิชาชีพ 5 ปี/180 วัน, ประเมินครูผู้ช่วย 2 ปี 4 ครั้ง, Backward Design, จรรยาบรรณ 5 ด้าน, ระเบียบการลา ฯลฯ)
                  พร้อม QR Code สแกนเข้าซ้อม KruRank AI ฟรีวันละ 15 ข้อ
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
                    ออกแบบโดยครูตัวจริงที่เข้าใจหัวอกคนทำงานประจำเตรียมสอบ ไม่มีค่าใช้จ่ายแอบแฝง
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
                <span>ทัก LINE ถามครูอ้นก่อนสมัคร</span>
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  num: "ชั้นที่ 1",
                  title: "จ่ายครั้งเดียว ไม่มีรายเดือน 100%",
                  desc: "ไฟล์เพลง MP3 + สมุดเนื้อร้อง PDF โหลดเก็บฟังออฟไลน์ตลอดชีพ และสิทธิ์ KruRank AI PRO ดูแลยาวตลอดฤดูกาลสอบ ไม่มีการตัดบัตรซ้ำรายเดือน",
                },
                {
                  num: "ชั้นที่ 2",
                  title: "ลองใช้จริงได้ฟรีก่อนเสียเงิน",
                  desc: "เข้าซ้อม KruRank AI ฟรีวันละ 15 ข้อได้ทันทีโดยไม่ต้องโหลดแอป และลองทำข้อสอบพร้อมฟังตัวอย่างเมโลดี้เพลงช่วยจำบนหน้านี้ได้เลย",
                },
                {
                  num: "ชั้นที่ 3",
                  title: "อัปเดตตามกฎหมาย ก.ค.ศ. ล่าสุด",
                  desc: "ตรวจสอบข้อสอบและเนื้อหาเพลงโดยครูอ้น (ค.ศ.2 รร.หาดใหญ่วิทยาลัย) พร้อมรับไฟล์/เปิดสิทธิ์ไวทาง LINE OA @deu6776s",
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
