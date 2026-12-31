"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Gift,
  Layers,
  Send,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Wrench,
  Zap,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import {
  buildSystemOrderMessage,
  buildVipSetupOrderMessage,
  getLineOrderUrl,
} from "@/lib/line";

export interface VaultJourneyProduct {
  id: string;
  title: string;
  description: string;
  price: string;
  category: string;
  image_url?: string;
}

interface PainScenario {
  id: string;
  code: string;
  emoji: string;
  painTitle: string;
  painSub: string;
  timeSaved: string;
  systemShortName: string;
  fallbackTitle: string;
  fallbackPrice: string;
  vipPrice: string;
  mockupImage: string;
  browserPath: string;
  beforeText: string;
  afterText: string;
  telegramBotName: string;
  telegramIncomingTitle: string;
  telegramIncomingLines: string[];
  telegramActionLabel: string;
  telegramDoneReply: string;
  highlights: string[];
}

const PAIN_SCENARIOS: PainScenario[] = [
  {
    id: "repair",
    code: "AONA09",
    emoji: "🔧",
    painTitle: "แจ้งซ่อมช้า ตามช่างไม่เจอ",
    painSub: "ของพังในห้องเรียน แจ้งไลน์กลุ่มแล้วตกหล่น ไม่รู้ซ่อมหรือยัง",
    timeSaved: "ลดเวลาตามงาน 90%",
    systemShortName: "ระบบแจ้งซ่อมอาคารสถานที่ผ่าน QR + แจ้งเตือนช่างอัตโนมัติ (โรงเรียน & SME)",
    fallbackTitle:
      "AONA09: ระบบแจ้งซ่อมอาคารสถานที่ผ่าน QR + แจ้งเตือนช่างอัตโนมัติ (โรงเรียน & SME) (เชื่อม Telegram 2 ทาง)",
    fallbackPrice: "690 ฿",
    vipPrice: "+350 ฿",
    mockupImage: "/images/mockups/aona09_repair_telegram_mockup.jpg",
    browserPath: "script.google.com/aiaon/aona09-smart-repair",
    beforeText: "เดินแจ้งธุรการ / ทักไลน์กลุ่มจนข้อความตกหล่น",
    afterText: "สแกน QR หน้าห้อง → เด้ง Telegram ช่างกดรับ-ปิดงานใน 15 วิ",
    telegramBotName: "AiAon Smart Repair Bot",
    telegramIncomingTitle: "🚨 แจ้งซ่อมใหม่ #RP-2026-084",
    telegramIncomingLines: [
      "📍 จุดเกิดเหตุ: อาคาร 3 ห้อง 324 (โปรเจกเตอร์เปิดไม่ติด)",
      "👤 ผู้แจ้ง: ครูสมชาย (แนบรูปถ่ายแล้ว 1 รูป)",
      "⚡ ความเร่งด่วน: ด่วนมาก (มีคาบสอน 10:30 น.)",
    ],
    telegramActionLabel: "✅ ช่างกดรับงาน & ปิดจ๊อบ",
    telegramDoneReply:
      "🟢 ช่างวิชัย ปิดงานแล้ว (เปลี่ยนสาย HDMI) • อัปเดต Google Sheets + แจ้งกลับผู้แจ้งเรียบร้อย!",
    highlights: [
      "สแกน QR ประจำห้องแจ้งซ่อมพร้อมแนบรูปจากมือถือ",
      "Telegram 2 ทาง กดรับงาน-ปิดงานจากแชทได้ทันที",
      "ใช้ได้ทั้งโรงเรียน & องค์กร/ร้านค้า SME • เบิกงบได้",
    ],
  },
  {
    id: "hygiene",
    code: "AONA10",
    emoji: "🧼",
    painTitle: "ตรวจงานแม่บ้าน-ห้องน้ำไม่ทั่วถึง",
    painSub: "ใบเซ็นกระดาษหน้าห้องน้ำเปียกน้ำ ไม่รู้จุดไหนยังไม่ตรวจ",
    timeSaved: "เช็กครบ 3 เวลา 100%",
    systemShortName: "ระบบตรวจงานแม่บ้านและสุขาภิบาล 3 เวลา ผ่าน QR (แจ้งเตือนเรียลไทม์)",
    fallbackTitle:
      "AONA10: ระบบตรวจงานแม่บ้านและสุขาภิบาล 3 เวลา ผ่าน QR (แจ้งเตือนเรียลไทม์) (QR Matrix + Telegram)",
    fallbackPrice: "590 ฿",
    vipPrice: "+350 ฿",
    mockupImage: "/images/mockups/aona10_hygiene_matrix_mockup.jpg",
    browserPath: "script.google.com/aiaon/aona10-hygiene-matrix",
    beforeText: "ใบเซ็นกระดาษเปียกขาด ผู้บริหารไม่เห็นภาพรวมรายวัน",
    afterText: "สแกน QR ถ่ายรูป Before-After → ขึ้น Heatmap + PDF 1 คลิก",
    telegramBotName: "AiAon Hygiene Monitor Bot",
    telegramIncomingTitle: "🧼 รายงานตรวจความสะอาดรอบเช้า (08:15 น.)",
    telegramIncomingLines: [
      "📍 โซน: ห้องน้ำนักเรียนหญิง อาคาร 2 ชั้น 1",
      "📸 หลักฐาน: แนบภาพ Before-After ครบ 2 รูป",
      "📊 สถานะตาราง Matrix: ตรวจแล้ว 11/12 จุด (เหลืออาคาร 4)",
    ],
    telegramActionLabel: "✅ ยืนยันผ่านมาตรฐาน & ออก PDF",
    telegramDoneReply:
      "🟢 หัวหน้าอาคารอนุมัติครบ 12/12 จุด • บันทึกลง Live Heatmap + พร้อมพิมพ์รายงาน PDF เสนอ ผอ.!",
    highlights: [
      "สแกน QR ตรวจครบ 3 รอบ (เช้า / เที่ยง / เย็น) ไร้กระดาษ",
      "หน้าจอ Live Matrix Heatmap เห็นจุดค้างตรวจทันที",
      "พิมพ์รายงาน PDF สรุปประจำเดือนใน 1 คลิก",
    ],
  },
  {
    id: "attendance",
    code: "AONE01",
    emoji: "📋",
    painTitle: "เช็คชื่อ-พฤติกรรม & แจ้งผู้ปกครองช้า",
    painSub: "จดใส่สมุดแล้วต้องมานั่งคีย์ซ้ำ กว่าผู้ปกครองจะรู้ลูกขาดเรียนก็เย็นแล้ว",
    timeSaved: "ประหยัด 20+ ชม./เดือน",
    systemShortName: "ระบบเช็คชื่อเข้าแถว & บันทึกพฤติกรรม",
    fallbackTitle:
      "AONE01: ระบบเช็คชื่อเข้าแถว & บันทึกพฤติกรรมนักเรียน (แจ้งเตือน LINE/Telegram)",
    fallbackPrice: "490 ฿",
    vipPrice: "+350 ฿",
    mockupImage: "/images/mockups/system_attendance_line_1779443112798.png",
    browserPath: "script.google.com/aiaon/aone01-attendance-pro",
    beforeText: "เช็คชื่อในกระดาษแล้วมานั่งนับสถิติปลายเทอมทีละคน",
    afterText: "ติ๊กบนมือถือ 30 วิ → สรุปสถิติอัตโนมัติ + เด้งแจ้งเตือนทันที",
    telegramBotName: "AiAon Classroom Alert Bot",
    telegramIncomingTitle: "📋 สรุปเช็คชื่อหน้าเสาธง ม.3/1 (08:05 น.)",
    telegramIncomingLines: [
      "✅ มาเรียน: 38 คน | 🟡 สาย: 1 คน | 🔴 ขาด/ลา: 1 คน",
      "📝 บันทึกพฤติกรรม: ตรวจระเบียบเรียบร้อยครบ 100%",
      "☁️ ซิงค์ข้อมูลลง Google Sheets รายบุคคลอัตโนมัติ",
    ],
    telegramActionLabel: "✅ ส่งสรุปให้ครูที่ปรึกษา/ฝ่ายปกครอง",
    telegramDoneReply:
      "🟢 บันทึกสถิติประจำวันสำเร็จ! พร้อมกราฟสรุป % การเข้าเรียนส่งงานทะเบียนทันที",
    highlights: [
      "ใช้ได้ทุกระดับชั้น ป.1–ม.6 รันบน Google Drive โรงเรียนเอง",
      "เก็บประวัติเข้าแถว ระเบียบเครื่องแต่งกาย และคะแนนพฤติกรรมครบ",
      "ปลอดค่ารายเดือน ปลอดภัยตามกฎหมาย PDPA 100%",
    ],
  },
  {
    id: "whiteclass",
    code: "AONE09",
    emoji: "📑",
    painTitle: "ทำเล่มรายงานห้องเรียนสีขาว 37 หน้าไม่ทัน",
    painSub: "ต้องนั่งจัดหน้า Word แปะรูปแกนนำ 4 ฝ่าย ผังโครงสร้าง ทีละหน้าจนดึก",
    timeSaved: "จาก 3 วัน เหลือ 5 นาที",
    systemShortName: "ระบบห้องเรียนสีขาว 4 ฝ่าย + เสก PDF 37 หน้า",
    fallbackTitle:
      "AONE09: ระบบห้องเรียนสีขาว 4 ฝ่าย + เสกเล่มรายงาน 37 หน้า PDF อัตโนมัติ",
    fallbackPrice: "590 ฿",
    vipPrice: "+690 ฿",
    mockupImage: "/images/mockups/admin_dashboard_pro.png",
    browserPath: "script.google.com/aiaon/aone09-white-classroom",
    beforeText: "จัดรูปลง Word ทีละหน้า 37 หน้า ผิดฟอร์แมตต้องแก้ใหม่หมด",
    afterText: "กรอกชื่อแกนนำ 4 ฝ่าย 25 ตำแหน่ง → กด 1 คลิกเสก PDF 37 หน้า!",
    telegramBotName: "AiAon White Classroom Bot",
    telegramIncomingTitle: "📑 สร้างเล่มรายงานห้องเรียนสีขาวสำเร็จ!",
    telegramIncomingLines: [
      "🏫 ห้อง: ม.3/5 (ครบทั้ง 4 ฝ่าย 25 ตำแหน่ง + ผัง Tree Chart)",
      "📄 ไฟล์ PDF: จัดหน้าครบ 37 หน้าตามเกณฑ์ สพฐ. 100%",
      "📁 เก็บไฟล์อัตโนมัติใน Google Drive พร้อมสั่งพิมพ์ส่งประเมิน",
    ],
    telegramActionLabel: "✅ เปิดตรวจเล่ม PDF 37 หน้า",
    telegramDoneReply:
      "🟢 ส่งลิงก์ PDF ลง Drive สำเร็จ! พร้อมเข้าเล่มส่งกรรมการประเมินระดับเพชรทันที",
    highlights: [
      "รองรับแกนนำ 4 ฝ่าย 25 ตำแหน่ง + ผังองค์กร Tree Chart อัตโนมัติ",
      "กดปุ่มเดียวสร้างเล่มรายงาน PDF 37 หน้าตามเกณฑ์ สพฐ.",
      "ลดงานเอกสารครูที่ปรึกษาได้จริงทั้งระดับชั้น",
    ],
  },
  {
    id: "vehicle",
    code: "AONA02",
    emoji: "🚐",
    painTitle: "คุมรถโรงเรียน-ค่าน้ำมัน-ซ่อมบำรุงวุ่นวาย",
    painSub: "คิวขอใช้รถชนกัน บิลค่าน้ำมันหาย หาประวัติซ่อมบำรุงย้อนหลังไม่เจอ",
    timeSaved: "คุมครบ 100% ในจอเดียว",
    systemShortName: "ระบบบริหารยานพาหนะโรงเรียนครบวงจร",
    fallbackTitle:
      "AONA02: ระบบบริหารยานพาหนะโรงเรียน (ขอใช้รถ + ค่าน้ำมัน + ซ่อมบำรุง + PDF)",
    fallbackPrice: "690 ฿",
    vipPrice: "+690 ฿",
    mockupImage: "/images/mockups/booking_schedule_ui.png",
    browserPath: "script.google.com/aiaon/aona02-vehicle-manager",
    beforeText: "จดคิวรถบนกระดาน ใบเสร็จน้ำมันซ้อนกันเป็นตั้ง",
    afterText: "จองคิวออนไลน์ + แนบบิลน้ำมัน + ออกรายงาน PDF เสนอ ผอ. 1 คลิก",
    telegramBotName: "AiAon Fleet Control Bot",
    telegramIncomingTitle: "🚐 คำขอใช้รถยนต์ส่วนกลาง #VH-2026-112",
    telegramIncomingLines: [
      "🗓️ วันเดินทาง: 12 ธ.ค. 69 (07:30–16:30 น.) • รถตู้ ผธ 9822",
      "🎯 ภารกิจ: พานักเรียนแข่งขันทักษะวิชาการ ศูนย์ฯ สงขลา",
      "⛽ ไมล์ล่าสุด: 142,850 กม. • เอกสารครบพร้อมอนุมัติ",
    ],
    telegramActionLabel: "✅ อนุมัติคิวรถ & แจ้งพนักงานขับรถ",
    telegramDoneReply:
      "🟢 อนุมัติคิวรถเรียบร้อย! ลงปฏิทินอัตโนมัติกันจองซ้ำ + แจ้งคนขับรถทาง Telegram แล้ว",
    highlights: [
      "จองคิวใช้รถกันวันชน + แจ้งเตือนหัวหน้าฝ่ายและคนขับรถทันที",
      "บันทึกเติมน้ำมันแนบรูปบิล + ประวัติซ่อมบำรุงรายคันครบ",
      "ออกรายงานสรุป PDF 1 คลิกเสนอผู้อำนวยการได้ทันที",
    ],
  },
];

function extractNumericPrice(priceStr: string): number {
  const num = parseInt((priceStr || "").replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(num) ? num : 0;
}

/**
 * 3-Step Progressive Reveal Studio for /digital-vault:
 * Step 1: Pick your real school/SME pain point (1-tap card)
 * Step 2: Inspect the real GAS system UI & trigger a live interactive Telegram 2-way simulation
 * Step 3: Unlock instant Order / VIP Setup / Full Screen Preview + Freebie fallback
 */
export function DigitalVaultJourneyStudio({
  products,
}: {
  products: VaultJourneyProduct[];
}) {
  const { openLineModal } = useLineModal();

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [unlockedStep, setUnlockedStep] = useState<1 | 2 | 3>(1);
  const [telegramPhase, setTelegramPhase] = useState<"idle" | "incoming" | "done">("idle");
  const [pulseKey, setPulseKey] = useState(0);

  const step3Ref = useRef<HTMLDivElement | null>(null);
  const scenario = PAIN_SCENARIOS[selectedIdx];

  // Match live product from Supabase / catalogVisibility overrides by code (Single Source of Truth)
  const matchedProduct = useMemo(() => {
    const codeUpper = scenario.code.toUpperCase();
    return products.find((p) =>
      `${p.id} ${p.title}`.toUpperCase().includes(codeUpper)
    );
  }, [products, scenario.code]);

  const resolvedTitle = matchedProduct?.title || scenario.fallbackTitle;
  const resolvedRawPrice = matchedProduct?.price || scenario.fallbackPrice;
  const numericPrice = extractNumericPrice(resolvedRawPrice);
  const cleanPrice =
    numericPrice > 0
      ? `${numericPrice.toLocaleString("th-TH")} ฿`
      : scenario.fallbackPrice;
  const detailHref = matchedProduct?.id
    ? `/dashboard/marketplace/${matchedProduct.id}`
    : "#vault-catalog";

  const lineOrderMessage = buildSystemOrderMessage({
    title: resolvedTitle,
    code: scenario.code,
    price: cleanPrice,
    vipPrice: scenario.vipPrice,
    isFree: false,
  });
  const vipOrderMessage = buildVipSetupOrderMessage({
    title: resolvedTitle,
    code: scenario.code,
    price: cleanPrice,
    vipPrice: scenario.vipPrice,
  });

  const lineOrderUrl = getLineOrderUrl(lineOrderMessage);
  const vipOrderUrl = getLineOrderUrl(vipOrderMessage);

  const handleSelectScenario = (idx: number) => {
    setSelectedIdx(idx);
    setTelegramPhase("idle");
    setUnlockedStep((prev) => (prev < 2 ? 2 : prev));
    setPulseKey((k) => k + 1);
  };

  const handleTriggerTelegram = () => {
    setTelegramPhase("incoming");
    setUnlockedStep(3);
  };

  const handleCompleteTelegramAction = () => {
    setTelegramPhase("done");
    setUnlockedStep(3);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setTimeout(() => {
        step3Ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 120);
    }
  };

  const handleOrderClick = (e: React.MouseEvent) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: resolvedTitle,
        price: cleanPrice,
        itemCode: scenario.code,
        message: lineOrderMessage,
      });
    }
  };

  const handleVipClick = (e: React.MouseEvent) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: `ระบบ ${resolvedTitle} (VIP Setup)`,
        price: `${cleanPrice} + ${scenario.vipPrice}`,
        itemCode: scenario.code,
        message: vipOrderMessage,
      });
    }
  };

  return (
    <section
      aria-label="3-Step Interactive School System Finder"
      className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-10"
    >
      <div className="rounded-[28px] bg-white border border-[#BFDBFE] shadow-[0_12px_36px_rgba(37,99,235,0.06)] overflow-hidden">
        {/* Top Studio Header + 3-Step Progress Pills */}
        <div className="px-5 sm:px-7 py-5 sm:py-6 bg-gradient-to-r from-[#EFF6FF] via-[#F8FAFC] to-[#ECFEFF] border-b border-[#E2E8F0]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>ทดลองจับคู่ระบบแก้ปัญหาใน 3 ขั้นตอน (Interactive Studio)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                เลือกงานที่ปวดหัว → กดจำลองแจ้งเตือนจริง → พร้อมรับระบบไปใช้ใน 3 นาที
              </h2>
            </div>

            {/* Step Indicator Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1D4ED8] text-white shadow-2xs">
                <span>1</span>
                <span>เลือกงานที่ปวดหัว</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] hidden sm:block" />
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all",
                  unlockedStep >= 2
                    ? "bg-[#0284C7] text-white border-[#0284C7] shadow-2xs"
                    : "bg-white text-[#64748B] border-[#CBD5E1]"
                )}
              >
                <span>2</span>
                <span>จำลอง Telegram จริง</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] hidden sm:block" />
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all",
                  unlockedStep >= 3
                    ? "bg-[#0F766E] text-white border-[#0F766E] shadow-2xs"
                    : "bg-white text-[#64748B] border-[#CBD5E1]"
                )}
              >
                <span>3</span>
                <span>ปลดล็อกสิทธิ์ติดตั้ง</span>
              </span>
            </div>
          </div>
        </div>

        {/* Main 3-Column Progressive Reveal Body */}
        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* =====================================================
              STEP 1: เลือกงานที่ปวดหัวอยู่ตอนนี้ (4 cols)
          ===================================================== */}
          <div className="lg:col-span-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-black flex items-center justify-center">
                  1
                </span>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  เลือกงานที่ปวดหัวอยู่ตอนนี้
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-[#64748B]">
                แตะเลือก 1 ข้อ
              </span>
            </div>

            <div className="space-y-2.5 flex-1">
              {PAIN_SCENARIOS.map((item, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectScenario(idx)}
                    className={cn(
                      "w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 min-h-[44px]",
                      isSelected
                        ? "bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/15 shadow-xs"
                        : "bg-[#F8FAFC] hover:bg-white border-[#E2E8F0] hover:border-[#93C5FD]"
                    )}
                  >
                    <span className="w-9 h-9 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-lg shrink-0 shadow-2xs">
                      {item.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "text-xs sm:text-sm font-extrabold leading-snug",
                            isSelected ? "text-[#1D4ED8]" : "text-[#0F172A]"
                          )}
                        >
                          {item.painTitle}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[#475569] shrink-0">
                          {item.code}
                        </span>
                      </div>
                      <p className="text-xs text-[#475569] mt-0.5 line-clamp-2 leading-relaxed">
                        {item.painSub}
                      </p>
                      <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#0F766E]">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>{item.timeSaved}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* =====================================================
              STEP 2: เห็นหน้าจอระบบ + ลองกดจำลอง Telegram จริง (5 cols)
          ===================================================== */}
          <div
            key={pulseKey}
            className="lg:col-span-5 flex flex-col rounded-3xl bg-[#F8FAFC] border border-[#CBD5E1] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0284C7] text-white text-xs font-black flex items-center justify-center">
                  2
                </span>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  เห็นหน้าจอระบบ &amp; จำลอง Telegram จริง
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1] text-[11px] font-bold">
                {scenario.code}
              </span>
            </div>

            {/* Clean Light SaaS Browser Window */}
            <div className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden shadow-xs mb-3.5">
              <div className="px-3 py-2 bg-[#F1F5F9] border-b border-[#E2E8F0] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-[10px] font-mono text-[#64748B] truncate">
                  {scenario.browserPath}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0F766E] shrink-0">
                  <ShieldCheck className="w-3 h-3" />
                  PDPA
                </span>
              </div>

              <div className="relative aspect-[16/9] bg-[#F8FAFC] overflow-hidden">
                <img
                  src={scenario.mockupImage}
                  alt={scenario.systemShortName}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-xs border border-[#E2E8F0] shadow-xs">
                  <span className="text-xs font-extrabold text-[#0F172A] truncate">
                    {scenario.systemShortName}
                  </span>
                  <span className="text-[11px] font-bold text-[#1D4ED8] shrink-0">
                    Google Sheets + GAS
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Telegram 2-Way Notification Simulator */}
            <div className="rounded-2xl bg-white border border-[#BAE6FD] p-3.5 sm:p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                    <Send className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#0F172A] truncate">
                      {scenario.telegramBotName}
                    </p>
                    <p className="text-[11px] text-[#0369A1] font-medium">
                      {telegramPhase === "idle"
                        ? "พร้อมทดสอบแจ้งเตือน Real-time"
                        : telegramPhase === "incoming"
                          ? "🔔 มีแจ้งเตือนเข้าใหม่ — ลองกดปุ่มในแชท!"
                          : "✅ ปิดงานและบันทึกลง Google Sheets แล้ว"}
                    </p>
                  </div>
                </div>

                {telegramPhase !== "idle" && (
                  <button
                    type="button"
                    onClick={() => {
                      setTelegramPhase("idle");
                      setUnlockedStep(2);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[11px] font-semibold text-[#64748B] whitespace-nowrap shrink-0 cursor-pointer"
                    title="รีเซ็ตการจำลอง"
                  >
                    <RotateCcw className="w-3 h-3 shrink-0" />
                    <span>เริ่มใหม่</span>
                  </button>
                )}
              </div>

              {telegramPhase === "idle" ? (
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] p-3 text-xs text-[#475569] space-y-1">
                    <p className="font-semibold text-[#0F172A]">
                      ลองกดปุ่มด้านล่างเพื่อดูว่าของจริงเด้งเข้ามือถือครู/ช่างยังไง:
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      • จากเดิม: {scenario.beforeText}
                    </p>
                    <p className="text-[11px] text-[#0F766E] font-semibold">
                      • หลังติดระบบ: {scenario.afterText}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleTriggerTelegram}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                  >
                    <BellRing className="w-4 h-4 shrink-0" />
                    <span>กดจำลองแจ้งเตือน Telegram จริง</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {/* Simulated Telegram Incoming Bubble */}
                  <div className="rounded-2xl rounded-tl-xs bg-[#F0F9FF] border border-[#BAE6FD] p-3 text-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[#0C4A6E] min-w-0">
                        {scenario.telegramIncomingTitle}
                      </span>
                      <span className="text-[10px] font-mono text-[#0369A1] whitespace-nowrap shrink-0">
                        เมื่อสักครู่
                      </span>
                    </div>
                    <ul className="space-y-1 text-[#1E293B]">
                      {scenario.telegramIncomingLines.map((line, i) => (
                        <li key={i} className="leading-snug">
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {telegramPhase === "incoming" ? (
                    <button
                      type="button"
                      onClick={handleCompleteTelegramAction}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                    >
                      <Zap className="w-4 h-4 shrink-0" />
                      <span>{scenario.telegramActionLabel}</span>
                    </button>
                  ) : (
                    <div className="rounded-2xl rounded-tr-xs bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-xs text-[#065F46] font-semibold leading-relaxed flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>{scenario.telegramDoneReply}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* =====================================================
              STEP 3: ปลดล็อกสิทธิ์ติดตั้ง & สั่งซื้อ (3 cols)
          ===================================================== */}
          <div
            ref={step3Ref}
            className={cn(
              "lg:col-span-3 flex flex-col rounded-3xl border p-4 sm:p-5 transition-all",
              unlockedStep >= 3
                ? "bg-[#FFFDF7] border-[#F59E0B] ring-2 ring-[#F59E0B]/15 shadow-sm"
                : "bg-white border-[#E2E8F0]"
            )}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "w-6 h-6 rounded-full text-xs font-black flex items-center justify-center",
                    unlockedStep >= 3
                      ? "bg-[#0F766E] text-white"
                      : "bg-[#CBD5E1] text-[#334155]"
                  )}
                >
                  3
                </span>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  รับระบบไปใช้จริง
                </h3>
              </div>
              {unlockedStep >= 3 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[10px] font-bold whitespace-nowrap shrink-0">
                  ปลดล็อกแล้ว ✓
                </span>
              )}
            </div>

            <div className="space-y-3 flex-1 flex flex-col">
              {/* Matched System Summary Box */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold text-[#1D4ED8] bg-[#EFF6FF] px-2 py-0.5 rounded-md">
                    {scenario.code}
                  </span>
                  <span className="text-[11px] font-semibold text-[#64748B]">
                    จ่ายครั้งเดียว ตลอดชีพ
                  </span>
                </div>
                <p className="text-sm font-extrabold text-[#0F172A] leading-snug">
                  {scenario.systemShortName}
                </p>
                <div className="flex items-baseline gap-2 pt-0.5">
                  <span className="text-2xl font-black text-[#0F172A]">
                    {cleanPrice}
                  </span>
                  <span className="text-xs font-semibold text-[#0F766E]">
                    ไม่มีรายเดือน
                  </span>
                </div>
              </div>

              {/* Bullet Highlights */}
              <ul className="space-y-1.5 flex-1">
                {scenario.highlights.map((hl, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-[#334155] leading-snug"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>

              {/* Action Buttons (All >= 44px touch targets) */}
              <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                <a
                  href={lineOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleOrderClick}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4 shrink-0" />
                  <span>สั่งซื้อซอร์สโค้ด ({cleanPrice})</span>
                </a>

                <a
                  href={vipOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleVipClick}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-[#FEF9EF] hover:bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5 shrink-0" />
                  <span>ให้ครูติดตั้งให้พร้อมใช้ ({scenario.vipPrice})</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={detailHref}
                    className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#0F172A] hover:text-[#1D4ED8] font-bold text-xs flex items-center justify-center gap-1 transition-all"
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>ดูรายละเอียด</span>
                  </Link>
                  <Link
                    href="/freebies"
                    className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] text-[#047857] font-bold text-xs flex items-center justify-center gap-1 transition-all"
                  >
                    <Gift className="w-3.5 h-3.5 shrink-0" />
                    <span>ลองฟรี 0 ฿</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Cross-Link Bar */}
        <div className="px-5 sm:px-7 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#475569]">
            <Layers className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>
              อยากได้ครบทุกฝ่ายในโรงเรียนทีเดียว? ออกใบเสนอราคา/ใบเสร็จเบิกงบโรงเรียนได้ 100%
            </span>
          </div>
          <Link
            href="/bundles"
            className="inline-flex items-center gap-1.5 font-extrabold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap"
          >
            <span>ดูแพ็กเหมา 20 ระบบตลอดชีพ (4,990 ฿)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
