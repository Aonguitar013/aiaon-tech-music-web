"use client";

import React, { useRef, useState } from "react";
import {
  Bot,
  CheckCircle2,
  ChevronRight,
  Crown,
  Gamepad2,
  Headphones,
  Lightbulb,
  Music,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import { PREP_DUO_BUNDLE_DATA, PrepVipProduct } from "@/components/prep/prepDataHelper";
import { getLineOrderUrl } from "@/lib/line";

interface PrepJourneyItem {
  id: string;
  slotShort: string;
  timeSlot: string;
  category: string;
  badgeClass: string;
  question: string;
  options: string[];
  correctIndex: number;
  aiExplanation: string;
  songTitle: string;
  songTopic: string;
  songGenre: string;
  songFreq: string;
  songLyrics: string[];
  melodyNotes: number[];
}

const PREP_JOURNEY_ITEMS: PrepJourneyItem[] = [
  {
    id: "q-morning",
    slotShort: "07:30 กฎหมายวินัย",
    timeSlot: "🌅 รอบเช้า 07:30 น. • กฎหมายการศึกษา & พ.ร.บ.",
    category: "ภาค ข • กฎหมายการศึกษา",
    badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-200",
    question:
      "ข้อใดคือ 'โทษทางวินัยอย่างไม่ร้ายแรง' ตาม พ.ร.บ.ระเบียบข้าราชการครูและบุคลากรทางการศึกษา?",
    options: [
      "ก. ภาคทัณฑ์, ตัดเงินเดือน, ลดขั้นเงินเดือน",
      "ข. ว่ากล่าวตักเตือน, ภาคทัณฑ์, ตัดเงินเดือน",
      "ค. ภาคทัณฑ์, ลดเงินเดือน, ปลดออก",
      "ง. ตัดเงินเดือน, ลดเงินเดือน, ไล่ออก",
    ],
    correctIndex: 0,
    aiExplanation:
      "โทษทางวินัยมี 5 สถาน แบ่งเป็น 'ไม่ร้ายแรง 3 สถาน' ได้แก่ ภาคทัณฑ์, ตัดเงินเดือน, ลดเงินเดือน ส่วน 'ร้ายแรง 2 สถาน' คือ ปลดออก และ ไล่ออก! ข้อ ข. หลอกคำว่า 'ว่ากล่าวตักเตือน' (ไม่นับเป็น 1 ใน 5 สถานโทษ)",
    songTitle: "เพลง: โทษวินัย 5 สถาน (ไม่ร้ายแรง 3 • ร้ายแรง 2)",
    songTopic: "พ.ร.บ.ระเบียบข้าราชการครูฯ มาตรา 96",
    songGenre: "Acoustic Pop สดใส 110 BPM",
    songFreq: "🔥 ออกสอบทุกสนาม 100%",
    songLyrics: [
      "วินัยครูมีห้าสถาน... จำให้ขึ้นใจในห้องสอบหนา",
      "ไม่ร้ายแรงสามงาน คือ ภาคทัณฑ์ - ตัดเงินเดือน - ลดเงินเดือน!",
      "ถ้าร้ายแรงสองข้อเตือน... ปลดออกได้บำนาญ ไล่ออกไม่เหลือสักบาทเดียว!",
    ],
    melodyNotes: [523.25, 587.33, 659.25, 783.99, 659.25, 1046.5],
  },
  {
    id: "q-noon",
    slotShort: "12:15 วิชาการศึกษา",
    timeSlot: "☀️ รอบเที่ยง 12:15 น. • การออกแบบการเรียนรู้",
    category: "ภาค ข • มาตรฐานวิชาการศึกษา",
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
    question:
      "การออกแบบการจัดการเรียนรู้แบบ Backward Design ขั้นตอนแรกสุดที่ครูต้องทำคือข้อใด?",
    options: [
      "ก. ออกแบบกิจกรรมการเรียนรู้แบบ Active Learning",
      "ข. กำหนดเป้าหมายการเรียนรู้ หรือผลลัพธ์ที่ต้องการให้เกิดกับผู้เรียน",
      "ค. สร้างเครื่องมือวัดและประเมินผลตามสภาพจริง (Rubrics)",
      "ง. สำรวจสื่อเทคโนโลยีและแหล่งเรียนรู้ในชุมชน",
    ],
    correctIndex: 1,
    aiExplanation:
      "Backward Design มี 3 ขั้นตอนเสมอ: 1. กำหนดเป้าหมาย/ผลลัพธ์ (Desired Results) → 2. กำหนดหลักฐานการประเมิน (Acceptable Evidence) → 3. วางแผนจัดกิจกรรม (Learning Experiences) ข้อสอบชอบหลอกให้เลือกทำกิจกรรมก่อน!",
    songTitle: "เพลง: Backward Design & Bloom's 6 ขั้น",
    songTopic: "วิชาการศึกษา • การออกแบบและวัดผล",
    songGenre: "Groove R&B Chill 95 BPM",
    songFreq: "🎯 จุดตัดคะแนน ภาค ข",
    songLyrics: [
      "Backward Design ย้อนศรสามขั้น... หนึ่งตั้งเป้าหมาย สองสร้างเกณฑ์วัด สามจัดกิจกรรม!",
      "จำ - เข้าใจ - ประยุกต์ใช้... สามขั้นแรกก้าวไปในระดับฐาน",
      "วิเคราะห์ - ประเมินค่า - สร้างสรรค์ตระการ... ขั้นสูงสุดของงานสร้างนวัตกรรม!",
    ],
    melodyNotes: [440, 523.25, 659.25, 587.33, 659.25, 880],
  },
  {
    id: "q-night",
    slotShort: "20:00 จรรยาบรรณ",
    timeSlot: "🌙 รอบค่ำ 20:00 น. • มาตรฐานวิชาชีพ & จรรยาบรรณ",
    category: "ภาค ข • วินัยและจรรยาบรรณ",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    question:
      "ครูนำผลงานของนักเรียนไปตีพิมพ์เผยแพร่เป็นผลงานของตนเองเพื่อขอเลื่อนวิทยฐานะ ผิดจรรยาบรรณต่อสิ่งใดโดยตรงที่สุด?",
    options: [
      "ก. จรรยาบรรณต่อตนเอง",
      "ข. จรรยาบรรณต่อวิชาชีพ",
      "ค. จรรยาบรรณต่อผู้รับบริการ",
      "ง. จรรยาบรรณต่อสังคม",
    ],
    correctIndex: 2,
    aiExplanation:
      "นักเรียนคือ 'ผู้รับบริการ' โดยตรงของครู การแสวงหาประโยชน์ส่วนตนโดยมิชอบจากผลงานผู้เรียน ถือเป็นความผิดจรรยาบรรณต่อผู้รับบริการ และเข้าข่ายลอกเลียนผลงานทางวิชาการอีกด้วย!",
    songTitle: "เพลง: คุรุสภา & มาตรฐานวิชาชีพ 3 ด้าน",
    songTopic: "พ.ร.บ.สภาครูและบุคลากรทางการศึกษา 2546",
    songGenre: "Bright Indie Folk 120 BPM",
    songFreq: "⭐ ออกสอบซ้ำกว่า 8 รอบ",
    songLyrics: [
      "จรรยาบรรณห้าด้านท่องไว้... ตนเอง วิชาชีพ ผู้รับบริการ ร่วมวิชาชีพ และ สังคมไทย!",
      "มาตรฐานวิชาชีพมีสามประการ... ความรู้ประสบการณ์ ปฏิบัติงาน และจรรยาบรรณ!",
      "ใบอนุญาตประกอบวิชาชีพมีอายุห้าปี... ต่อล่วงหน้าดีๆ ร้อยแปดสิบวัน!",
    ],
    melodyNotes: [392, 493.88, 587.33, 659.25, 783.99, 659.25],
  },
];

interface TeacherPrepJourneyStudioProps {
  onOpenVipDetail?: (product: PrepVipProduct) => void;
}

/**
 * 3-Step Progressive Reveal Studio for /teacher-prep:
 * Step 1: Answer a real Daily Exam Question (with instant chime feedback)
 * Step 2: AI Trap Breakdown + Paired Mnemonic Song Hook auto-lights up (with melody preview)
 * Step 3: Unlock VIP All-in-One Bundle / KruRank AI Web App / Free Telegram Group
 */
export function TeacherPrepJourneyStudio({
  onOpenVipDetail,
}: TeacherPrepJourneyStudioProps) {
  const { openLineModal } = useLineModal();

  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [unlockedStep, setUnlockedStep] = useState<1 | 2 | 3>(1);
  const [isPlayingMelody, setIsPlayingMelody] = useState(false);

  const step3Ref = useRef<HTMLDivElement | null>(null);
  const currentItem = PREP_JOURNEY_ITEMS[activeIdx];
  const selectedOption = answers[currentItem.id] ?? null;
  const isAnswered = selectedOption !== null;
  const isCorrectAnswer = selectedOption === currentItem.correctIndex;

  const answeredCount = Object.keys(answers).length;
  const correctCount = PREP_JOURNEY_ITEMS.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  const playTone = (type: "correct" | "wrong" | "melody", notes?: number[]) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      if (type === "correct") {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.14, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.24);
        });
      } else if (type === "wrong") {
        [300, 240].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now + idx * 0.11);
          gain.gain.setValueAtTime(0.09, now + idx * 0.11);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.11);
          osc.stop(now + idx * 0.11 + 0.2);
        });
      } else {
        const seq = notes || [523.25, 587.33, 659.25, 783.99, 659.25, 1046.5];
        seq.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.17);
          gain.gain.setValueAtTime(0.12, now + idx * 0.17);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.17 + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.17);
          osc.stop(now + idx * 0.17 + 0.28);
        });
      }
    } catch {
      // Ignore audio errors on restricted devices
    }
  };

  const handleSelectOption = (optionIdx: number) => {
    if (isAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentItem.id]: optionIdx }));
    playTone(optionIdx === currentItem.correctIndex ? "correct" : "wrong");
    setUnlockedStep((prev) => (prev < 2 ? 2 : prev));
  };

  const handlePlayMelody = () => {
    if (isPlayingMelody) {
      setIsPlayingMelody(false);
      return;
    }
    playTone("melody", currentItem.melodyNotes);
    setIsPlayingMelody(true);
    setUnlockedStep(3);
    setTimeout(() => setIsPlayingMelody(false), 1350);
  };

  const handleUnlockStep3 = () => {
    setUnlockedStep(3);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setTimeout(() => {
        step3Ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 100);
    }
  };

  const handleResetCurrent = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentItem.id];
      return next;
    });
  };

  const freeGroupUrl = getLineOrderUrl(
    `สวัสดีครับครูอ้น สนใจทดลองระบบเตรียมสอบครูผู้ช่วย (KruRank AI + อัลบั้มเพลงช่วยจำ พ.ร.บ.) และขอรับลิงก์กลุ่ม Telegram อัปเดตแนวข้อสอบครับ 🙏`
  );
  const vipOrderUrl = getLineOrderUrl(PREP_DUO_BUNDLE_DATA.lineOrderMsg);

  const handleVipClick = (e: React.MouseEvent) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: PREP_DUO_BUNDLE_DATA.title,
        price: PREP_DUO_BUNDLE_DATA.price,
        message: PREP_DUO_BUNDLE_DATA.lineOrderMsg,
      });
    }
  };

  return (
    <section id="simulator" className="scroll-mt-20">
      <div className="rounded-[28px] bg-white border border-[#BFDBFE] shadow-[0_12px_36px_rgba(37,99,235,0.06)] overflow-hidden">
        {/* Top Header + 3-Step Indicator */}
        <div className="px-5 sm:px-7 py-5 sm:py-6 bg-gradient-to-r from-[#EFF6FF] via-[#F5F3FF] to-[#FEF9EF] border-b border-[#E2E8F0]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#DDD6FE] text-[#6D28D9] text-xs font-bold shadow-2xs">
                <Zap className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                <span>ทดลองสูตร &quot;หูจำแม่น + มือกาไว&quot; ฟรีใน 30 วินาที (Interactive Studio)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                ลองซ้อมดักจุดหลอก 1 ข้อ → AI เฉลย + ฟังเมโลดี้เพลงช่วยจำ พ.ร.บ. → ปลดล็อกแพ็กคู่หู
              </h2>
            </div>

            {/* 3-Step Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2563EB] text-white shadow-2xs">
                <span>1</span>
                <span>ลองทำข้อสอบ</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] hidden sm:block" />
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all",
                  unlockedStep >= 2
                    ? "bg-[#7C3AED] text-white border-[#7C3AED] shadow-2xs"
                    : "bg-white text-[#64748B] border-[#CBD5E1]"
                )}
              >
                <span>2</span>
                <span>AI เฉลย &amp; เพลงจำ</span>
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
                <span>ปลดล็อกชุดติว</span>
              </span>
            </div>
          </div>
        </div>

        {/* 3-Column Progressive Reveal Body */}
        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* =====================================================
              STEP 1: ลองทำข้อสอบเก็งจริง (5 cols)
          ===================================================== */}
          <div className="lg:col-span-5 flex flex-col rounded-3xl bg-[#FAF8F5] border border-[#E2E8F0] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-black flex items-center justify-center">
                  1
                </span>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  ลองทำข้อสอบเก็งจริง (3 รอบเวลา)
                </h3>
              </div>
              {isAnswered && (
                <button
                  type="button"
                  onClick={handleResetCurrent}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[11px] font-semibold text-[#475569] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>ทำใหม่</span>
                </button>
              )}
            </div>

            {/* 3 Time-Slot Tabs */}
            <div className="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-[#E2E8F0]">
              {PREP_JOURNEY_ITEMS.map((item, idx) => {
                const isSelectedTab = idx === activeIdx;
                const tabAnswered = answers[item.id] !== undefined;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={cn(
                      "px-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer truncate",
                      isSelectedTab
                        ? "bg-[#2563EB] text-white shadow-2xs"
                        : tabAnswered
                          ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          : "text-[#475569] hover:bg-[#F8FAFC]"
                    )}
                  >
                    {tabAnswered && !isSelectedTab ? "✓ " : ""}
                    {item.slotShort}
                  </button>
                );
              })}
            </div>

            {/* Question Card */}
            <div className="space-y-3 flex-1 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#0E7490]">
                  {currentItem.timeSlot}
                </span>
                <span
                  className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full border font-bold",
                    currentItem.badgeClass
                  )}
                >
                  {currentItem.category}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] text-sm font-bold text-[#0F172A] leading-relaxed shadow-2xs">
                {currentItem.question}
              </div>

              {/* 4 Answer Options */}
              <div className="space-y-2 flex-1">
                {currentItem.options.map((opt, oIdx) => {
                  const isChosen = selectedOption === oIdx;
                  const isRight = oIdx === currentItem.correctIndex;

                  let optStyle =
                    "bg-white border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EFF6FF] text-[#1E293B]";
                  if (isAnswered) {
                    if (isRight) {
                      optStyle =
                        "bg-emerald-50 border-emerald-400 text-emerald-900 font-bold";
                    } else if (isChosen && !isRight) {
                      optStyle =
                        "bg-rose-50 border-rose-400 text-rose-900 font-bold";
                    } else {
                      optStyle =
                        "bg-white/70 border-[#E2E8F0] text-[#94A3B8] opacity-75";
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleSelectOption(oIdx)}
                      disabled={isAnswered}
                      className={cn(
                        "w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 text-xs sm:text-sm cursor-pointer",
                        optStyle
                      )}
                    >
                      <span className="leading-snug">{opt}</span>
                      {isAnswered && (
                        <span className="shrink-0">
                          {isRight ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : isChosen ? (
                            <XCircle className="w-4 h-4 text-rose-600" />
                          ) : null}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={cn(
                    "px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 border",
                    isCorrectAnswer
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-amber-50 border-amber-200 text-amber-900"
                  )}
                >
                  <span>
                    {isCorrectAnswer
                      ? "🎉 ตอบถูกเป๊ะ! ดูเฉลย AI + เพลงจำทางขวาเลย"
                      : "💡 ข้อนี้โดนจุดหลอก! ดูเฉลย AI + เพลงจำทางขวาเพื่อจำแม่น 100%"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* =====================================================
              STEP 2: AI เฉลยละเอียด + เพลงจำเด้งเชื่อมอัตโนมัติ (4 cols)
          ===================================================== */}
          <div
            className={cn(
              "lg:col-span-4 flex flex-col rounded-3xl border p-4 sm:p-5 space-y-4 transition-all",
              isAnswered
                ? "bg-[#F5F3FF]/60 border-[#C4B5FD] ring-2 ring-[#7C3AED]/10"
                : "bg-[#F8FAFC] border-[#E2E8F0]"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "w-6 h-6 rounded-full text-xs font-black flex items-center justify-center",
                    isAnswered
                      ? "bg-[#7C3AED] text-white"
                      : "bg-[#CBD5E1] text-[#334155]"
                  )}
                >
                  2
                </span>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  AI เฉลยจุดหลอก + เพลงช่วยจำ
                </h3>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-[#DDD6FE] text-[#6D28D9] font-bold whitespace-nowrap shrink-0">
                เชื่อมข้อ {activeIdx + 1}
              </span>
            </div>

            {/* AI Explanation Box */}
            <div className="rounded-2xl bg-white border border-[#BFDBFE] p-3.5 space-y-2 shadow-2xs">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#1D4ED8]">
                <Bot className="w-4 h-4 shrink-0" />
                <span>วิเคราะห์จุดออกสอบโดย ครูอ้น AI</span>
              </div>
              {isAnswered ? (
                <p className="text-xs text-[#1E293B] leading-relaxed">
                  {currentItem.aiExplanation}
                </p>
              ) : (
                <p className="text-xs text-[#64748B] leading-relaxed">
                  👈 ลองกดเลือกคำตอบในข้อที่ {activeIdx + 1} ทางซ้ายก่อน แล้วคำอธิบายจุดดักหลอกแบบเจาะลึกจะเด้งขึ้นมาตรงนี้ทันทีครับ!
                </p>
              )}
            </div>

            {/* Paired Mnemonic Song Card */}
            <div className="rounded-2xl bg-white border border-[#DDD6FE] p-3.5 space-y-3 flex-1 flex flex-col justify-between shadow-2xs">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center shrink-0">
                      <Headphones className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#0F172A] leading-snug">
                        {currentItem.songTitle}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {currentItem.songTopic}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#6D28D9]">
                    {currentItem.songGenre}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FEF9EF] border border-[#FDE68A] text-[#92400E] font-bold">
                    {currentItem.songFreq}
                  </span>
                </div>

                {/* Song Hook Lyrics */}
                <div className="space-y-1.5 pt-1">
                  {currentItem.songLyrics.map((line, i) => (
                    <div
                      key={i}
                      className={cn(
                        "text-xs px-3 py-2 rounded-xl border leading-relaxed transition-colors",
                        isPlayingMelody
                          ? "bg-[#F5F3FF] border-[#C4B5FD] text-[#4C1D95] font-semibold"
                          : "bg-[#FAF8F5] border-[#E2E8F0] text-[#1E293B]"
                      )}
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-[#D97706] inline mr-1.5 -mt-0.5" />
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handlePlayMelody}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  {isPlayingMelody ? (
                    <Pause className="w-4 h-4 shrink-0" />
                  ) : (
                    <Play className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {isPlayingMelody
                      ? "กำลังเล่นทำนองช่วยจำ..."
                      : "ฟังเมโลดี้ท่อนฮุกช่วยจำ 🎵"}
                  </span>
                </button>

                {unlockedStep < 3 && (
                  <button
                    type="button"
                    onClick={handleUnlockStep3}
                    className="w-full py-2 text-xs font-bold text-[#6D28D9] hover:text-[#4C1D95] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>ไปดูสิทธิ์ชุดติว &amp; กลุ่มติวฟรี →</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* =====================================================
              STEP 3: ปลดล็อกสิทธิ์ติวสอบ & เพลงจำ (3 cols)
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
                  ปลดล็อกชุดติวสอบ
                </h3>
              </div>
              {unlockedStep >= 3 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[11px] font-bold whitespace-nowrap shrink-0">
                  พร้อมลุย ✓
                </span>
              )}
            </div>

            <div className="space-y-3 flex-1 flex flex-col">
              {/* Live Mini Scoreboard */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#475569]">คะแนนซ้อมรอบนี้</span>
                  <span className="font-prompt tabular-nums font-extrabold text-[#1D4ED8] whitespace-nowrap">
                    {correctCount} / {answeredCount || 3} ข้อ
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full bg-[#2563EB] transition-all duration-300"
                    style={{
                      width: `${Math.round((answeredCount / PREP_JOURNEY_ITEMS.length) * 100)}%`,
                    }}
                  />
                </div>
                <p className="text-[11px] text-[#64748B] leading-snug">
                  {answeredCount === 0
                    ? "ลองตอบข้อสอบ 1 ข้อเพื่อเช็กจุดหลอก + ฟังเพลงช่วยจำได้เลย!"
                    : "ในแพ็กคู่หู 390 ฿ ได้ครบทั้ง KruRank AI PRO ไม่อั้น + อัลบั้มเพลงช่วยจำ 10 เพลงเต็ม"}
                </p>
              </div>

              {/* Best Value Offer Highlight */}
              <div className="p-3.5 rounded-2xl bg-[#FEF9EF] border border-[#FDE68A] space-y-1.5 flex-1">
                <div className="inline-flex items-center gap-1 text-[10px] font-black text-[#92400E] uppercase">
                  <Sparkles className="w-3 h-3 text-[#D97706]" />
                  <span>แนะนำอันดับ 1 • โปรเปิดตัว (ปกติ 499 ฿)</span>
                </div>
                <p className="text-sm font-extrabold text-[#0F172A] leading-snug">
                  แพ็กคู่หูสอบติด: KruRank AI PRO + เพลงช่วยจำเต็มชุด
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-[#0F172A]">390 ฿</span>
                  <span className="text-xs text-[#94A3B8] line-through">499 ฿</span>
                  <span className="text-xs font-semibold text-[#0F766E]">
                    ตกวันละไม่ถึง 2 บาท
                  </span>
                </div>
                <ul className="space-y-1 pt-1 text-[11px] text-[#334155]">
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                    <span>KruRank AI PRO ทำไม่อั้น + AI ชี้จุดหลอก 24 ชม.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Music className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
                    <span>แถมครบ! อัลบั้มเพลงช่วยจำ MP3 + PDF + กลุ่ม Telegram</span>
                  </li>
                </ul>
              </div>

              {/* 3 Clear CTAs */}
              <div className="space-y-2 pt-1">
                <a
                  href={vipOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleVipClick}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <Crown className="w-4 h-4 shrink-0" />
                  <span>สมัครแพ็กคู่หูสอบติด (390 ฿)</span>
                </a>

                <a
                  href="/krurank"
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Gamepad2 className="w-4 h-4 shrink-0" />
                  <span>เข้าซ้อม KruRank AI ฟรี 15 ข้อ/วัน</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={freeGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-2 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] text-[#047857] font-bold text-xs flex items-center justify-center gap-1 transition-all"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>ถามทาง LINE</span>
                  </a>
                  {onOpenVipDetail ? (
                    <button
                      type="button"
                      onClick={() => onOpenVipDetail(PREP_DUO_BUNDLE_DATA)}
                      className="min-h-[44px] px-2 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] font-bold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer"
                    >
                      <span>เจาะลึก 7 ข้อ</span>
                    </button>
                  ) : (
                    <a
                      href="#join-telegram"
                      className="min-h-[44px] px-2 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] font-bold text-xs flex items-center justify-center gap-1 transition-all"
                    >
                      <span>เทียบแพ็กเกจ</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
