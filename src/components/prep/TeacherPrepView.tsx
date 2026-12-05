"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap,
  Music,
  Send,
  CheckCircle2,
  Clock,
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
  X,
} from "lucide-react";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import {
  PREP_VIP_DATA,
  PREP_BOT_ONLY_DATA,
  KRURANK_AI_PRO_DATA,
  PrepVipProduct,
} from "@/components/prep/prepDataHelper";
import { TeacherPrepDetailSection } from "@/components/prep/TeacherPrepDetailSection";
import { TeacherPrepJourneyStudio } from "@/components/prep/TeacherPrepJourneyStudio";
import { getLineOrderUrl } from "@/lib/line";

const PREP_TIERS = [
  {
    id: "free-channel",
    name: "Telegram กลุ่มติวฟรี (Public Channel)",
    price: "ฟรี 0 ฿",
    unitAnchor: "เฉลี่ย 0 ฿ / วัน • ลองระบบก่อนตัดสินใจ",
    period: "เข้ากลุ่มได้ทันที ไม่มีค่าใช้จ่าย",
    badge: "🟢 เปิดรับสมาชิกใหม่",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    borderClass: "border-[#E2E8F0] hover:border-emerald-400",
    isPopular: false,
    productData: null,
    features: [
      "รับโจทย์ Daily Quiz ส่งตรงเข้า Telegram วันละ 1 ข้อ (กดทำ Poll เช็กคำตอบได้ทันที)",
      "สรุปเก็งจุดออกสอบซ้ำ (High-Yield One-Page Summary) รายสัปดาห์",
      "ทดลองฟังตัวอย่างเพลงช่วยจำกฎหมายครู (Mnemonic Songs Preview)",
      "แจ้งเตือนข่าวประกาศรับสมัครสอบครูผู้ช่วย สพฐ. / กทม. / อปท. ก่อนใคร",
    ],
    ctaText: "เข้ากลุ่ม Telegram ติวฟรี",
    isVip: false,
  },
  {
    id: "bot-only-pass",
    name: "AiAon Prep VIP Bot Pass (เฉพาะกลุ่ม & บอท AI)",
    price: "290 ฿",
    unitAnchor: "เฉลี่ยเพียง 0.19 ฿ / ข้อ (คลัง 1,500+ ข้อ • ตลอดชีพ)",
    period: "จ่ายครั้งเดียว • ดูแลยาวจนกว่าจะสอบติด",
    badge: "🎯 สั่งซื้อแยก • เน้นฝึกทำข้อสอบ",
    badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-200 font-bold",
    borderClass: "border-[#E2E8F0] hover:border-cyan-400",
    isPopular: false,
    productData: PREP_BOT_ONLY_DATA,
    features: [
      "🤖 บอทส่งข้อสอบ Telegram Daily Quiz ครบ 3 รอบทุกวัน (07:30 / 12:15 / 20:00 น.) กดทำในกลุ่มได้เลย + AI อธิบายเฉลยละเอียด",
      "📚 คลังข้อสอบคู่ขนานจำลองกว่า 1,500 ข้อ สังเคราะห์จากจุดออกสอบจริง ปลอดลิขสิทธิ์ 100%",
      "🎙️ ระบบ AI ซ้อมสัมภาษณ์ ภาค ค: เก็งคำถามกรรมการ + วิเคราะห์จุดแข็งในการตอบรายบุคคล",
      "🎁 โบนัสเมื่อสอบติด: ฟรี E-Book [EB30] คู่มือครูบรรจุใหม่ + ส่วนลด 50% ระบบแฟ้ม [AONA08]",
      "💡 หมายเหตุ: แพ็กนี้ไม่รวมเพลงช่วยจำ (แนะนำดู All-in-One ด้านขวาเพื่อรับครบ 10 เพลงคุ้มกว่า)",
    ],
    ctaText: "สมัครเฉพาะกลุ่ม VIP บอท AI",
    isVip: true,
  },
  {
    id: "vip-bundle-pass",
    name: "All-in-One VIP + เพลงช่วยจำ 10 เพลง",
    price: "390 ฿",
    unitAnchor: "เฉลี่ยเพียง 1.07 ฿ / วัน (กลุ่ม 290฿ + เพลง 199฿ • ประหยัด 99 ฿)",
    period: "จ่ายครั้งเดียว • กลุ่มติว + เพลง MP3 ตลอดชีพ",
    badge: "👑 แนะนำอันดับ 1 • คุ้มที่สุด",
    badgeClass: "bg-amber-400 text-[#0F172A] border-amber-500 font-black",
    borderClass: "border-amber-400 shadow-md ring-2 ring-amber-400/25 xl:scale-[1.02]",
    isPopular: true,
    productData: PREP_VIP_DATA,
    features: [
      "🤖 กลุ่ม Telegram บอท AI ส่งข้อสอบ 3 รอบเวลา + กดทำ Poll ฝึกทำผ่านในกลุ่มเลย พร้อมเฉลยละเอียดตลอดชีพ",
      "🎵 แถมฟรีทันที! อัลบั้มเพลงช่วยจำกฎหมายครู Vol.1 รวม 10 เพลงเต็ม MP3 + สมุดเนื้อร้อง PDF (มูลค่า 199 ฿)",
      "📚 คลังข้อสอบคู่ขนาน 1,500 ข้อ + ไฟล์ข้อสอบย้อนหลัง 5 ปีครบทุกวิชา",
      "🎙️ ระบบ AI ซ้อมสัมภาษณ์ ภาค ค รายบุคคล",
      "🎁 ฟรี E-Book [EB30] คู่มือครูบรรจุใหม่ + ส่วนลด 50% ระบบแฟ้ม [AONA08]",
    ],
    ctaText: "สมัคร All-in-One (390 ฿)",
    isVip: true,
  },
  {
    id: "krurank-ai-pass",
    name: "ทำเนียบว่าที่ครูผู้ช่วย (KruRank AI PRO)",
    price: "499 ฿",
    unitAnchor: "เฉลี่ยเพียง 1.37 ฿ / วัน (ซ้อมไม่อั้น ภาค ก + 5 วิชาเอก • ตลอดชีพ)",
    period: "จ่ายครั้งเดียว ตลอดชีพ • เว็บแอปซ้อมสอบสด",
    badge: "🔥 เว็บแอปซ้อมสอบ AI บนมือถือ",
    badgeClass: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] font-black",
    borderClass: "border-[#BFDBFE] hover:border-[#2563EB]",
    isPopular: false,
    productData: KRURANK_AI_PRO_DATA,
    features: [
      "🎮 Web Application ซ้อมสอบ Gamified เปิดผ่านมือถือได้ทันที ไม่ต้องโหลดแอป (ลองฟรีวันละ 15 ข้อ)",
      "🤖 ครูอ้น AI ติวเตอร์ ชี้จุดดักหลอก 24 ชม. พร้อมสูตรจำด่วนฟันธง 1 ประโยค (PRO ทำไม่อั้นตลอดชีพ)",
      "📜 ครอบคลุม ภาค ก (กฎหมาย วินัย จรรยาบรรณ) และ ภาค ข ครบ 5 วิชาเอกยอดนิยม (ดนตรี, ปฐมวัย, ไทย, คณิต, คอมฯ)",
      "🏆 ทำเนียบจัดอันดับระดับประเทศ (National Leaderboard) เทียบความแม่นยำรายวิชาเอก & เขตพื้นที่",
      "📸 การ์ดคะแนน 1080×1920 พร้อมปุ่มแชร์สถิติจริงลง TikTok / Reels / Story ใน 1 วินาที",
    ],
    ctaText: "เปิดสิทธิ์ KruRank PRO",
    isVip: true,
  },
];

export function TeacherPrepView() {
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  const [selectedDetailProduct, setSelectedDetailProduct] =
    useState<PrepVipProduct>(PREP_VIP_DATA);
  const { openLineModal } = useLineModal();

  const consultLineMsg =
    "สวัสดีครับครูอ้น สนใจเตรียมสอบครูผู้ช่วย (กลุ่ม Telegram / KruRank AI / เพลงช่วยจำ) รบกวนช่วยแนะนำแผนติวที่เหมาะกับผมหน่อยครับ 🙏";

  const getLinePrepUrl = (isVip: boolean) => {
    const msg = isVip
      ? `สวัสดีครับครูอ้น สนใจสมัคร "👑 All-in-One VIP + เพลงช่วยจำ (390 ฿)" เข้ากลุ่ม Telegram บอทติวสอบครูผู้ช่วย + คลังเพลงช่วยจำครับ รบกวนขอเลขบัญชี/QR พร้อมเพย์ด้วยครับ 🙏`
      : `สวัสดีครับครูอ้น ขอรับลิงก์เข้ากลุ่ม "🟢 Telegram ติวสอบครูผู้ช่วยฟรี (AiAon Prep)" ครับ 🙏`;
    return getLineOrderUrl(msg);
  };

  const handleVipOrderClick = (
    e: React.MouseEvent,
    product?: PrepVipProduct
  ) => {
    const targetProduct = product || PREP_VIP_DATA;
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: targetProduct.title,
        price: targetProduct.price,
        message: targetProduct.lineOrderMsg,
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
            1. ABOVE-THE-FOLD HERO (0-3s Outcome + 3 Micro-Trust + LINE + Identity Mirroring)
        ================================================================== */}
        <section className="text-center max-w-5xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs sm:text-sm font-bold"
          >
            <GraduationCap className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>
              AIAON PREP ECOSYSTEM • 3 อาวุธติวสอบครูผู้ช่วย (Telegram + KruRank AI + เพลงช่วยจำ)
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-[#0F172A]"
          >
            สอบติดครูผู้ช่วยในรอบเดียว แบบไม่ต้องอ่านจนดึกดื่น{" "}
            <span className="text-[#2563EB]">
              ด้วยกลุ่ม Telegram + KruRank AI + เพลงช่วยจำ
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-sm sm:text-base lg:text-lg text-[#475569] max-w-3xl mx-auto leading-relaxed"
          >
            ออกแบบโดย{" "}
            <strong className="text-[#0F172A]">
              ครูอ้น (ครูดนตรีสากล ค.ศ.2 รร.หาดใหญ่วิทยาลัย &amp; ผู้พัฒนาระบบ AI)
            </strong>{" "}
            ครบ 3 เครื่องมือช่วยจำ: บอทส่งข้อสอบตามรอบเวลาให้ฝึกทำผ่านในกลุ่ม Telegram เลย,
            เว็บแอปซ้อมสอบสด <strong className="text-[#1D4ED8]">KruRank AI</strong>{" "}
            พร้อมอันดับประเทศ และคลัง <strong className="text-[#6D28D9]">เพลงช่วยจำ พ.ร.บ.</strong>{" "}
            ที่ฟังแค่ 3 รอบก็จำขึ้นใจ
          </motion.p>

          {/* 3 Micro-Trust Badges */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap items-center justify-center gap-2.5 pt-1"
          >
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A] shadow-2xs">
              <Clock className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span>บอทส่งข้อสอบ 3 เวลา ฝึกทำใน Telegram เลย</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A] shadow-2xs">
              <Gamepad2 className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
              <span>KruRank AI ซ้อมฟรีวันละ 15 ข้อ • ไม่ต้องโหลดแอป</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#0F172A] shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
              <span>จ่ายครั้งเดียว ตลอดชีพ • ดูแลจนกว่าจะสอบติด</span>
            </span>
          </motion.div>

          {/* Primary + Secondary + Zero-Friction LINE OA CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2"
          >
            <a
              href={getLinePrepUrl(false)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>เข้ากลุ่ม Telegram ติวฟรี 0 ฿</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>

            <a
              href="/krurank"
              className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-2xl bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] hover:border-[#2563EB] text-[#1D4ED8] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-2xs cursor-pointer"
            >
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>เข้าซ้อมสอบสดบน KruRank AI</span>
            </a>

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
                🎯 คุณอยากเริ่มจากจุดไหน? จิ้มตรงปัญหา:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => jumpToSection("pillar-telegram")}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB] text-xs font-bold text-[#334155] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                >
                  📱 ไม่มีเวลาอ่าน → กลุ่ม Telegram 3 เวลา
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection("pillar-krurank")}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB] text-xs font-bold text-[#334155] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                >
                  🎮 อยากซ้อมจับเวลา + เช็กอันดับ → KruRank AI
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection("pillar-songs")}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#F5F3FF] border border-[#E2E8F0] hover:border-[#7C3AED] text-xs font-bold text-[#334155] hover:text-[#6D28D9] transition-colors cursor-pointer"
                >
                  🎧 ท่อง พ.ร.บ. ไม่จำ → เพลงช่วยจำ
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection("join-telegram")}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#FEF9EF] hover:bg-[#FEF3C7] border border-[#FDE68A] text-xs font-extrabold text-[#92400E] transition-colors cursor-pointer"
                >
                  👑 เทียบราคา &amp; แพ็กคุ้มสุด
                </button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* =================================================================
            2. 3 FLAGSHIP PILLARS SHOWCASE (Telegram / KruRank AI / เพลงช่วยจำ)
        ================================================================== */}
        <section className="space-y-8" aria-labelledby="pillars-heading">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-extrabold text-[#2563EB]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>3 ตัวเอกช่วยสอบติดครูผู้ช่วย • ทำงานประสานกันครบวงจร</span>
            </span>
            <h2
              id="pillars-heading"
              className="text-2xl sm:text-4xl font-extrabold text-[#0F172A]"
            >
              เลือกฝึกได้ตามสไตล์ หรือใช้คู่กันทั้ง 3 ระบบ
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              ไม่ว่าจะฝึกทำข้อสอบผ่านกลุ่ม Telegram ตามรอบเวลา, ซ้อมสอบจับเวลาบน KruRank AI หรือเปิดฟังเพลงช่วยจำตอนขับรถ
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* PILLAR 1: TELEGRAM SCHEDULED QUIZ GROUP */}
            <article
              id="pillar-telegram"
              className="scroll-mt-24 rounded-3xl bg-white border border-[#BFDBFE] p-6 sm:p-7 shadow-sm flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-extrabold whitespace-nowrap">
                    ตัวเอกที่ 1 • กลุ่ม Telegram
                  </span>
                  <span className="text-xs font-bold text-[#059669] whitespace-nowrap">
                    มีกลุ่มฟรี 0 ฿
                  </span>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Send className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] leading-snug">
                      กลุ่ม Telegram ส่งข้อสอบตามรอบเวลา (ฝึกทำในกลุ่มเลย)
                    </h3>
                    <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                      ไม่ต้องเปิดหนังสือหนาๆ บอทเด้งส่งโจทย์เก็งเข้ากลุ่มวันละ 3 รอบ กดตอบผ่าน Poll ใน Telegram รู้ผล+เฉลยทันที
                    </p>
                  </div>
                </div>

                {/* 3 Time Slots Visual Strip */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {[
                    { time: "07:30 น.", label: "กฎหมาย/พ.ร.บ." },
                    { time: "12:15 น.", label: "วิชาการศึกษา" },
                    { time: "20:00 น.", label: "วินัย/จรรยาบรรณ" },
                  ].map((slot) => (
                    <div
                      key={slot.time}
                      className="rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] p-2.5 text-center"
                    >
                      <div className="text-xs font-black text-[#1D4ED8]">
                        {slot.time}
                      </div>
                      <div className="text-[11px] font-medium text-[#475569] mt-0.5">
                        {slot.label}
                      </div>
                    </div>
                  ))}
                </div>

                <ul className="space-y-2 text-xs text-[#1E293B]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>ฝึกทำผ่าน Telegram Poll ในกลุ่มได้เลย รอบละ 1–2 นาที</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>ตอบเสร็จมี AI อธิบายจุดหลอกทุกชอยส์ + ย้อนทำคลัง 1,500+ ข้อ</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>กลุ่มฟรี 0 ฿ หรืออัปเกรด VIP ตลอดชีพเริ่มต้น 290 ฿</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5 pt-2">
                <a
                  href={getLinePrepUrl(false)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-4 py-3 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>รับลิงก์เข้ากลุ่ม Telegram ฟรี 0 ฿</span>
                </a>
                <button
                  type="button"
                  onClick={() => jumpToSection("simulator")}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#FAF8F5] hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#0F172A] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>ลองกดทำข้อสอบ 3 รอบเวลาด้านล่าง</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>

            {/* PILLAR 2: KRURANK AI */}
            <article
              id="pillar-krurank"
              className="scroll-mt-24 rounded-3xl bg-white border border-[#93C5FD] p-6 sm:p-7 shadow-sm flex flex-col justify-between space-y-6 ring-2 ring-[#2563EB]/10"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] text-xs font-extrabold whitespace-nowrap">
                    ตัวเอกที่ 2 • KruRank AI
                  </span>
                  <span className="text-xs font-bold text-[#1D4ED8] whitespace-nowrap">
                    ลองฟรี 15 ข้อ/วัน
                  </span>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] leading-snug">
                      KruRank AI เว็บแอปซ้อมสอบสด &amp; ทำเนียบอันดับประเทศ
                    </h3>
                    <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                      เปลี่ยนการซ้อมสอบเป็นเกมประลองความแม่นยำ เปิดเล่นบนมือถือได้เลย ไม่ต้องโหลดแอป พร้อม AI ชี้จุดดักหลอก 24 ชม.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#EFF6FF]/70 border border-[#BFDBFE] p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#1D4ED8]">
                    <Bot className="w-4 h-4 shrink-0" />
                    <span>ครบ ภาค ก + 5 วิชาเอกยอดนิยม</span>
                  </div>
                  <p className="text-xs text-[#334155] leading-relaxed">
                    ดนตรีสากล • ปฐมวัย • ภาษาไทย • คณิตศาสตร์ • คอมพิวเตอร์ พร้อมโหมด Mock Exam จับเวลาเหมือนห้องสอบจริง
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-[#1E293B]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>ครูอ้น AI ติวเตอร์ชี้จุดหลอก + สูตรจำด่วนฟันธง 1 ประโยค</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>เทียบอันดับความแม่นยำระดับประเทศแยกตามวิชาเอก &amp; เขตพื้นที่</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>ซ้อมฟรีวันละ 15 ข้อ • อัปเกรด PRO 499 ฿ ทำไม่อั้นตลอดชีพ</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5 pt-2">
                <a
                  href="/krurank"
                  className="w-full min-h-[44px] px-4 py-3 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4 shrink-0" />
                  <span>เข้าสนามสอบสด KruRank AI ฟรี</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDetailProduct(KRURANK_AI_PRO_DATA);
                    setIsDetailModalOpen(true);
                  }}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#FAF8F5] hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#0F172A] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>เจาะลึกฟีเจอร์ KruRank PRO (499 ฿)</span>
                </button>
              </div>
            </article>

            {/* PILLAR 3: MNEMONIC SONGS */}
            <article
              id="pillar-songs"
              className="scroll-mt-24 rounded-3xl bg-white border border-[#DDD6FE] p-6 sm:p-7 shadow-sm flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] text-xs font-extrabold whitespace-nowrap">
                    ตัวเอกที่ 3 • เพลงช่วยจำ
                  </span>
                  <span className="text-xs font-bold text-[#6D28D9] whitespace-nowrap">
                    แถมฟรีในแพ็ก 390 ฿
                  </span>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Headphones className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] leading-snug">
                      อัลบั้มเพลงช่วยจำกฎหมายครู (Earworm Effect)
                    </h3>
                    <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                      เปลี่ยน พ.ร.บ. และตัวเลขวัน/ปีสุดหิน ให้เป็นท่อนฮุกติดหู เปิดฟังตอนขับรถหรือก่อนนอน แค่ 3 รอบก็จำแม่น
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F5F3FF]/70 border border-[#DDD6FE] p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#6D28D9]">
                    <Music className="w-4 h-4 shrink-0" />
                    <span>ตัวอย่างเพลงฮิตออกสอบทุกสนาม</span>
                  </div>
                  <p className="text-xs text-[#334155] leading-relaxed">
                    โทษวินัย 5 สถาน • Backward Design &amp; Bloom&apos;s 6 ขั้น • มาตรฐานวิชาชีพ 3 ด้าน &amp; จรรยาบรรณ 5 ด้าน (ครบ 10 เพลงเต็ม)
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-[#1E293B]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>ไฟล์ MP3 คุณภาพสตูดิโอ 10 เพลงเต็ม โหลดฟังออฟไลน์ตลอดชีพ</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>แถมสมุดเนื้อร้อง PDF ไฮไลต์คำสำคัญและจุดออกสอบซ้ำ</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>ซื้อแยก 199 ฿ หรือรับฟรีทันทีในแพ็ก All-in-One (390 ฿)</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => jumpToSection("simulator")}
                  className="w-full min-h-[44px] px-4 py-3 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Headphones className="w-4 h-4 shrink-0" />
                  <span>ลองฟังเมโลดี้ท่อนฮุกช่วยจำด้านล่าง</span>
                </button>
                <Link
                  href="/music-store"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#FAF8F5] hover:bg-[#F5F3FF] border border-[#E2E8F0] text-[#0F172A] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Music className="w-3.5 h-3.5 text-[#7C3AED]" />
                  <span>ดูคลังเพลงช่วยจำทั้งหมดใน Music Store</span>
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* =================================================================
            3. INTERACTIVE EXPERIENCE (Reciprocity / Endowment Effect)
            3-Step Studio: Telegram Quiz -> AI + Mnemonic Song -> Unlock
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
              BEFORE VS AFTER • เปลี่ยนวิธีอ่านสอบแบบเดิมให้ได้ผลจริง
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              ทำไมว่าที่ครูผู้ช่วยยุคใหม่ถึงเลือกใช้ระบบ AiAon Prep?
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              ไม่ได้แค่ช่วยเตรียมสอบให้ติดในรอบเดียว แต่ปูทางเครื่องมือช่วยลดงานเอกสารไว้รอรับตั้งแต่วันแรกที่บรรจุ
            </p>
          </div>

          {/* Crisp Before vs After Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl p-5 sm:p-6 bg-rose-50/70 border border-rose-200 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-rose-700">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>อ่านสอบแบบเดิม (เหนื่อยแต่จำไม่ได้)</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#475569]">
                <li>• ซื้อหนังสือกองท่วมโต๊ะ อ่านไม่ทัน ทำงานประจำกลับมาหมดแรง</li>
                <li>• ท่องมาตรากฎหมายแบบนกแก้วนกขุนทอง พอเจอชอยส์หลอกก็สับสน</li>
                <li>• อ่านคนเดียวไม่รู้จุดอ่อน ไม่เคยซ้อมจับเวลาเทียบคู่แข่งจริง</li>
              </ul>
            </div>

            <div className="rounded-2xl p-5 sm:p-6 bg-emerald-50/70 border border-emerald-200 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>ใช้ระบบ 3 เสา AiAon Prep (สะสมวันละนิดแต่แม่นยำ)</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#1E293B]">
                <li>• กลุ่ม Telegram ส่งข้อสอบ 3 เวลา กดทำ Poll ในกลุ่มวันละ 2 นาที</li>
                <li>• ซ้อมสอบสดบน KruRank AI รู้จุดหลอก + เห็นอันดับประเทศทันที</li>
                <li>• เปิดเพลงช่วยจำตอนขับรถ จำตัวเลขวัน/ปี/บทลงโทษขึ้นใจไม่ลืม</li>
              </ul>
            </div>
          </div>

          {/* 3-Stage Lifetime Journey */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            {[
              {
                stage: "STAGE 1 • ช่วงเตรียมสอบบรรจุ",
                title: "สอบติดด้วย Telegram + KruRank + เพลงจำ",
                desc: "ฝึกทำโจทย์ Telegram 3 รอบ + ซ้อมสนามจริงบน KruRank AI + ฟังเพลงจำกฎหมาย จนมั่นใจทั้ง ภาค ก / ข / ค",
                badge: "AiAon Prep & KruRank",
                textColor: "text-[#1D4ED8]",
              },
              {
                stage: "STAGE 2 • ครูผู้ช่วย 2 ปีแรก (ประเมิน 4 ครั้ง)",
                title: "ผ่านประเมินเข้มข้นแบบไม่เหนื่อย",
                desc: "เมื่อสอบติด รับฟรีคู่มือครูบรรจุใหม่ [EB30] และสิทธิ์ลด 50% ระบบแฟ้ม E-Portfolio [AONA08] สำหรับประเมินครูผู้ช่วย",
                badge: "EB30 + ระบบ AONA08",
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
            5. PRICING & UNIT-PRICE ANCHORING + 3-LAYER RISK REVERSAL
        ================================================================== */}
        <section className="space-y-10 scroll-mt-24" id="join-telegram">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF9EF] border border-[#FDE68A] text-xs font-extrabold text-[#92400E]">
              <Crown className="w-3.5 h-3.5 text-[#D97706]" />
              <span>จ่ายครั้งเดียว ตลอดชีพ • ไม่มีรายเดือนแอบแฝง</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A]">
              เลือกแผนติวสอบ{" "}
              <span className="text-[#D97706]">Telegram • เพลงช่วยจำ • KruRank AI</span>{" "}
              ที่เหมาะกับคุณ
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              เริ่มจากกลุ่มติวฟรี 0 ฿ หรือเลือกแพ็กเกจจ่ายครั้งเดียว ดูแลยาวจนกว่าจะสอบบรรจุติด
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 max-w-7xl mx-auto items-stretch">
            {PREP_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-3xl p-6 bg-white shadow-sm border ${tier.borderClass} flex flex-col justify-between space-y-5 transition-all`}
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
                      className={`text-lg sm:text-xl font-extrabold text-[#0F172A] leading-snug ${
                        tier.isVip
                          ? "cursor-pointer hover:text-[#2563EB] transition-colors"
                          : ""
                      }`}
                    >
                      {tier.name}
                    </h3>

                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-black text-[#0F172A]">
                        {tier.price}
                      </span>
                      <span className="text-xs text-[#64748B] font-medium">
                        {tier.period}
                      </span>
                    </div>

                    {/* Unit-Price Anchor Pill */}
                    <div className="inline-flex items-center px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] text-xs font-bold text-[#0F766E]">
                      {tier.unitAnchor}
                    </div>
                  </div>

                  <ul className="space-y-2.5 pt-3 border-t border-[#F1F5F9]">
                    {tier.features.map((feat, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-start gap-2 text-xs text-[#1E293B] leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {tier.isVip && tier.productData ? (
                  <div className="space-y-2.5 pt-2">
                    {tier.id === "krurank-ai-pass" && (
                      <a
                        href="/krurank"
                        className="w-full min-h-[44px] py-2.5 px-3 rounded-2xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] font-extrabold text-xs flex items-center justify-center gap-1.5 border border-[#BFDBFE] transition-all cursor-pointer"
                      >
                        <Gamepad2 className="w-4 h-4 shrink-0" />
                        <span>เข้าซ้อมฟรี 15 ข้อ/วัน (/krurank)</span>
                      </a>
                    )}

                    <a
                      href={getLineOrderUrl(tier.productData.lineOrderMsg)}
                      onClick={(e) => handleVipOrderClick(e, tier.productData!)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-line-title={tier.productData.title}
                      data-line-price={tier.productData.price}
                      data-line-code={tier.productData.id}
                      className="w-full min-h-[44px] py-3 px-4 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer bg-[#06C755] hover:bg-[#05b34c] text-[#052E16]"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>{tier.ctaText}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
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
                ) : (
                  <a
                    href={getLinePrepUrl(false)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] py-3 px-4 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>{tier.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                )}
              </div>
            ))}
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
                    ออกแบบโดยครูตัวจริงที่เข้าใจหัวอกคนเตรียมสอบ ไม่มีค่าใช้จ่ายแอบแฝง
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
                  title: "จ่ายครั้งเดียว ตลอดชีพ 100%",
                  desc: "ไม่มีรายเดือน ไม่มีบังคับต่ออายุปีหน้า หากปีนี้ยังไม่เปิดสอบหรือรอลงสนามรอบถัดไป สิทธิ์กลุ่ม Telegram / เพลง MP3 / KruRank PRO ยังอยู่ครบจนกว่าจะสอบติด",
                },
                {
                  num: "ชั้นที่ 2",
                  title: "ลองฟรีก่อนตัดสินใจได้ครบทุกตัว",
                  desc: "เข้ากลุ่ม Telegram ติวฟรี 0 ฿, ทดลองซ้อมสอบบน KruRank AI ฟรีวันละ 15 ข้อ และกดทำข้อสอบพร้อมฟังเมโลดี้เพลงช่วยจำบนหน้านี้ได้เลยก่อนเสียเงิน",
                },
                {
                  num: "ชั้นที่ 3",
                  title: "อัปเดตตามกฎหมาย ก.ค.ศ. ล่าสุด",
                  desc: "ตรวจสอบข้อสอบและเนื้อหาโดยครูอ้น (ค.ศ.2 รร.หาดใหญ่วิทยาลัย) พร้อมรับลิงก์เข้ากลุ่มทันทีหลังโอน และมีทีมดูแลผ่าน LINE OA @deu6776s ตลอดเส้นทาง",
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
