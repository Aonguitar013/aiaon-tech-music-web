"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Cat,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Flag,
  Heart,
  PencilLine,
  Radar,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import {
  ARENA_SHORTNOTES,
  type ShortNoteArenaSlug,
} from "@/data/arena-shortnotes";

export type ShowcaseTabId =
  | "omr"
  | "shortnote"
  | "duel-ai"
  | "duel-friend"
  | "boss-raid"
  | "radar-ai";

interface ShowcaseTabMeta {
  id: ShowcaseTabId;
  badge: string;
  label: string;
  shortLabel: string;
  accentHex: string;
  softBgHex: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const SHOWCASE_TABS: ShowcaseTabMeta[] = [
  {
    id: "omr",
    badge: "OMR 2B",
    label: "กระดาษคำตอบ OMR 2B",
    shortLabel: "กระดาษ OMR 2B",
    accentHex: "#166534",
    softBgHex: "#ECFDF5",
    icon: PencilLine,
  },
  {
    id: "shortnote",
    badge: "HANDWRITTEN PDF",
    label: "ชีตสรุปลายมือสมุดสันห่วง",
    shortLabel: "ชีตสรุปลายมือ",
    accentHex: "#C2410C",
    softBgHex: "#FFF7ED",
    icon: BookOpen,
  },
  {
    id: "duel-ai",
    badge: "1V1 RANKED",
    label: "ดวล 1v1 ปะทะ AI ไต่แรงก์",
    shortLabel: "ดวลกับ AI",
    accentHex: "#2563EB",
    softBgHex: "#EFF6FF",
    icon: Swords,
  },
  {
    id: "duel-friend",
    badge: "LIVE ROOM 6-DIGIT",
    label: "ห้องดวลสดกับเพื่อน 6 หลัก",
    shortLabel: "ดวลกับเพื่อน",
    accentHex: "#7C3AED",
    softBgHex: "#F5F3FF",
    icon: Users,
  },
  {
    id: "boss-raid",
    badge: "BOSS RAID",
    label: "โหมดตีบอสจุดหลอก 10 ข้อ",
    shortLabel: "ตีบอสใหญ่",
    accentHex: "#BE123C",
    softBgHex: "#FFF1F2",
    icon: Flame,
  },
  {
    id: "radar-ai",
    badge: "4D + CAT AI",
    label: "เฉลย 4 มิติ • เรดาร์ & แมว AI",
    shortLabel: "4 มิติ & แมว AI",
    accentHex: "#0F766E",
    softBgHex: "#F0FDFA",
    icon: Radar,
  },
];

const OMR_CHOICE_LABELS = ["ก", "ข", "ค", "ง"] as const;
const OMR_ANSWER_KEY: Record<number, number> = {
  1: 1,
  2: 2,
  3: 1,
  4: 3,
  5: 0,
  6: 2,
  7: 1,
  8: 3,
};
const INITIAL_OMR_ANSWERS: Record<number, number> = {
  1: 1,
  2: 2,
  3: 0,
  4: 3,
  5: 0,
  6: 2,
  7: 1,
  8: 3,
};

const SHORTNOTE_SLUGS = Object.keys(
  ARENA_SHORTNOTES
) as ShortNoteArenaSlug[];

const AI_TUTOR_PROMPTS = [
  {
    id: "trap",
    label: "ทำไมข้อ ก ถึงเป็นตัวลวง?",
    reply:
      "ข้อ ก หลอกตรงคำว่า 'ภายใน 15 วัน' จ้า! ถ้าคำสั่งทางปกครองแจ้งสิทธิอุทธรณ์ครบถ้วนจริงถึงจะ 15 วัน แต่โจทย์ข้อนี้บอกว่า 'ไม่ได้แจ้งสิทธิ' กฎหมายขยายเวลาให้เป็น 1 ปีเต็มทันทีเลยลูก!",
  },
  {
    id: "trick",
    label: "ขอทริคจำด่วน 3 วิ!",
    reply:
      "จำสูตรแม่ใหญ่ 3 วิ: 'แจ้งครบ = 15 วัน • ลืมแจ้ง = 1 ปี' ท่องคู่กัน 2 รอบ เจอในห้องสอบ ก.พ. หรือครูผู้ช่วยเมื่อไร กาได้ภายใน 5 วินาทีแน่นอน!",
  },
  {
    id: "freq",
    label: "เรื่องนี้ออกสอบบ่อยไหม?",
    reply:
      "ออกแทบทุกรอบเลยจ้า! ทั้งสนาม ก.พ. ภาค ก, ครูผู้ช่วย และสอบท้องถิ่น เพราะตัวเลข 15 วัน / 30 วัน / 90 วัน / 1 ปี คนจำสลับกันเยอะมาก แนะนำกดซ้อมหมวดวิปกครองเพิ่มอีก 10 ข้อนะ!",
  },
] as const;

interface ArenaFeatureShowcaseProps {
  activeTab: ShowcaseTabId;
  onTabChange: (tab: ShowcaseTabId) => void;
  onScrollToArenas: () => void;
}

export function ArenaFeatureShowcase({
  activeTab,
  onTabChange,
  onScrollToArenas,
}: ArenaFeatureShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();

  // --- Tab 1: Interactive OMR 2B State ---
  const [omrAnswers, setOmrAnswers] =
    useState<Record<number, number>>(INITIAL_OMR_ANSWERS);
  const [omrFlagged, setOmrFlagged] = useState<number[]>([3, 5]);
  const [omrGraded, setOmrGraded] = useState<boolean>(true);

  const omrCorrectCount = Object.entries(OMR_ANSWER_KEY).reduce(
    (acc, [numStr, keyIdx]) => {
      const qNum = Number(numStr);
      return acc + (omrAnswers[qNum] === keyIdx ? 1 : 0);
    },
    0
  );
  const omrPercent = Math.round((omrCorrectCount / 8) * 100);

  const handleOmrBubble = (qNum: number, choiceIdx: number) => {
    setOmrGraded(false);
    setOmrAnswers((prev) => ({ ...prev, [qNum]: choiceIdx }));
  };

  const toggleOmrFlag = (qNum: number) => {
    setOmrFlagged((prev) =>
      prev.includes(qNum) ? prev.filter((n) => n !== qNum) : [...prev, qNum]
    );
  };

  const resetOmr = () => {
    setOmrAnswers(INITIAL_OMR_ANSWERS);
    setOmrFlagged([3, 5]);
    setOmrGraded(false);
  };

  // --- Tab 2: Real Handwritten ShortNote Gallery State ---
  const [selectedNoteSlug, setSelectedNoteSlug] =
    useState<ShortNoteArenaSlug>("krurank");
  const [notePageIdx, setNotePageIdx] = useState<0 | 1>(0);
  const activeShortNote = ARENA_SHORTNOTES[selectedNoteSlug];

  // --- Tab 3: Interactive 1v1 vs AI Duel State ---
  const [duelPicked, setDuelPicked] = useState<number | null>(null);
  const duelCorrectIdx = 2; // "1 ปี"
  const duelPlayerHp =
    duelPicked === null ? 80 : duelPicked === duelCorrectIdx ? 80 : 50;
  const duelAiHp =
    duelPicked === null ? 65 : duelPicked === duelCorrectIdx ? 25 : 65;

  // --- Tab 4: Interactive Friend 6-Digit Room State ---
  const [roomTimer, setRoomTimer] = useState<20 | 30 | 45>(30);
  const [roomCodeCopied, setRoomCodeCopied] = useState(false);

  const handleCopyRoomCode = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("849206").catch(() => undefined);
    }
    setRoomCodeCopied(true);
    window.setTimeout(() => setRoomCodeCopied(false), 2000);
  };

  // --- Tab 5: Interactive Boss Raid State ---
  const [bossPicked, setBossPicked] = useState<number | null>(null);
  const bossCorrectIdx = 1; // "เกิน 15 วัน"
  const bossHpPercent =
    bossPicked === null ? 40 : bossPicked === bossCorrectIdx ? 0 : 40;
  const bossPlayerHearts =
    bossPicked === null ? 3 : bossPicked === bossCorrectIdx ? 3 : 2;

  // --- Tab 6: Interactive Cat Tutor AI State ---
  const [activePromptId, setActivePromptId] =
    useState<(typeof AI_TUTOR_PROMPTS)[number]["id"]>("trap");
  const activePrompt =
    AI_TUTOR_PROMPTS.find((p) => p.id === activePromptId) ??
    AI_TUTOR_PROMPTS[0];

  const activeMeta =
    SHOWCASE_TABS.find((t) => t.id === activeTab) ?? SHOWCASE_TABS[0];

  return (
    <section
      id="arena-feature-stage"
      className="py-14 sm:py-20 bg-[#F8FAFC] border-b border-[#E2E8F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl space-y-3 mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-bold text-[#2563EB] shadow-[0_2px_8px_rgba(15,23,42,0.03)]">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            INTERACTIVE ARENA STAGE • ลองกดเล่นทุกเมนูได้จริงตรงนี้
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt leading-tight">
            เจาะลึกครบทุกโหมดว้าวในสนามสอบจริง
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            ไม่ใช่แค่เว็บคลิกช้อยส์ธรรมดา — กดสลับแท็บด้านล่างเพื่อทดลอง{" "}
            <strong className="text-[#0F172A]">
              ฝนกระดาษ OMR 2B, เปิดดูชีตสรุปลายมือจริง, ดวล 1v1 AI, ห้องเพื่อน 6 หลัก, ตีบอสจุดหลอก
            </strong>{" "}
            และ{" "}
            <strong className="text-[#0F172A]">แชทถามแมวติวเตอร์ AI</strong>{" "}
            ได้เลยตอนนี้
          </p>
        </div>

        {/* 6-Mode Interactive Tab Bar */}
        <div
          role="tablist"
          aria-label="เลือกดูตัวอย่างเมนูและฟีเจอร์ในสนามสอบจริง"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5 mb-7"
        >
          {SHOWCASE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`showcase-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`showcase-panel-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`min-h-[52px] px-3 py-2.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  isActive
                    ? "bg-[#0F172A] text-white border-[#0F172A] shadow-[0_10px_24px_rgba(15,23,42,0.14)]"
                    : "bg-white text-[#1E293B] border-[#E2E8F0] hover:border-[#94A3B8] hover:bg-[#FAF8F5]"
                }`}
              >
                <span
                  className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center border"
                  style={
                    isActive
                      ? {
                          backgroundColor: "rgba(255,255,255,0.14)",
                          borderColor: "rgba(255,255,255,0.22)",
                          color: "#FFFFFF",
                        }
                      : {
                          backgroundColor: tab.softBgHex,
                          borderColor: "#E2E8F0",
                          color: tab.accentHex,
                        }
                  }
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-[11px] font-bold tracking-wide uppercase truncate ${
                      isActive ? "text-[#CBD5E1]" : "text-[#64748B]"
                    }`}
                  >
                    {tab.badge}
                  </span>
                  <span className="block text-xs sm:text-sm font-bold truncate">
                    {tab.shortLabel}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Showcase Stage Container */}
        <div className="rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_16px_44px_rgba(15,23,42,0.06)] overflow-hidden">
          {/* Top Accent Strip */}
          <div
            className="h-1.5 w-full transition-colors duration-300"
            style={{ backgroundColor: activeMeta.accentHex }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              role="tabpanel"
              id={`showcase-panel-${activeTab}`}
              aria-labelledby={`showcase-tab-${activeTab}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24 }}
              className="p-5 sm:p-8"
            >
              {/* ==========================================================
                  TAB 1: INTERACTIVE OMR 2B OBJECTIVE ANSWER SHEET
              ========================================================== */}
              {activeTab === "omr" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
                  {/* Left Narrative */}
                  <div className="lg:col-span-5 space-y-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-bold text-[#065F46]">
                      <PencilLine className="w-3.5 h-3.5" />
                      SIMULATED EXAM SHEET • กดฝนลองเล่นได้เลย!
                    </span>
                    <div className="space-y-2.5">
                      <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-prompt">
                        กระดาษคำตอบ OMR 2B ซิงก์สด 2 ทาง เสมือนห้องสอบจริง
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        ฝึกบริหารเวลาและสมาธิเหมือนถือดินสอ 2B ฝนในสนามจริง รองรับทั้งโหมด{" "}
                        <strong className="text-[#0F172A]">Full Mock 100–200 ข้อ</strong>{" "}
                        ปักธงข้ามข้อที่ลังเล และตรวจใบกระดาษคำตอบสีเขียว/แดงให้ครบทุกข้อทันทีหลังส่ง
                      </p>
                    </div>
                    <ul className="space-y-2.5 text-sm text-[#1E293B]">
                      {[
                        "กดฝนวงกลม ก–ง จากแผงกระดาษคำตอบได้โดยตรง ซิงก์ 2 ทางกับหน้าโจทย์",
                        "ปุ่มปักธงทบทวน (🚩) + ตัวกรองดูเฉพาะข้อที่ยังไม่ทำหรือข้อที่ปักธง",
                        "ตรวจเกณฑ์ผ่านจริงเฉพาะสนาม (เช่น Dual-Cutoff ก.ล.ต. ≥70% / ก.พ. แยกหมวด)",
                        "สลับลำดับโจทย์ & สลับช้อยส์ ก–ง อัตโนมัติ (มีเกราะกันสลับข้อ 'ถูกทุกข้อ')",
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={onScrollToArenas}
                        className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <span>เลือกสนามเพื่อลงสอบ OMR 2B ฟรี</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Right Interactive OMR 2B Mockup */}
                  <div className="lg:col-span-7">
                    <div className="rounded-3xl bg-[#FAF8F5] border-2 border-[#CBD5E1] shadow-[0_12px_30px_rgba(15,23,42,0.06)] overflow-hidden">
                      {/* Official OMR Paper Top Header */}
                      <div className="bg-[#0F172A] text-white px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="text-[11px] font-mono tracking-wider text-[#93C5FD]">
                            AIAON-OMR-FORM-2569 • 2B OPTICAL MARK SHEET
                          </div>
                          <div className="text-sm font-bold font-prompt">
                            กระดาษคำตอบจำลอง OMR 2B (กดฝนวงกลมทดสอบได้!)
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FEF3C7] text-[#78350F] text-xs font-bold tabular-nums">
                            <Clock className="w-3.5 h-3.5" /> 84:12
                          </span>
                          <span className="px-2.5 py-1 rounded-xl bg-white/15 text-white text-xs font-semibold tabular-nums">
                            8/8 ข้อ
                          </span>
                        </div>
                      </div>

                      {/* OMR Legend + Interactive Grid */}
                      <div className="p-4 sm:p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569] pb-2 border-b border-dashed border-[#CBD5E1]">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-3.5 h-3.5 rounded-full bg-[#0F172A]" />
                              ฝนดินสอ 2B
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-3.5 h-3.5 rounded-full bg-[#166534]" />
                              ตอบถูก
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-3.5 h-3.5 rounded-full bg-[#BE123C]" />
                              ตอบผิด
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#B45309] font-semibold">
                              <Flag className="w-3 h-3" /> ปักธง ({omrFlagged.length})
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-[#64748B]">
                            แตะ ก–ง เพื่อเปลี่ยนคำตอบ
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((qNum) => {
                            const selected = omrAnswers[qNum];
                            const keyIdx = OMR_ANSWER_KEY[qNum];
                            const isFlagged = omrFlagged.includes(qNum);
                            const isCorrect = omrGraded && selected === keyIdx;
                            const isWrong =
                              omrGraded &&
                              selected !== undefined &&
                              selected !== keyIdx;

                            return (
                              <div
                                key={qNum}
                                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border bg-white transition-colors ${
                                  isWrong
                                    ? "border-[#FECDD3] bg-[#FFF1F2]/60"
                                    : isCorrect
                                    ? "border-[#A7F3D0] bg-[#ECFDF5]/50"
                                    : "border-[#E2E8F0]"
                                }`}
                              >
                                <div className="flex items-center gap-1.5">
                                  <span className="w-6 text-xs font-bold font-mono text-[#0F172A] tabular-nums">
                                    {String(qNum).padStart(2, "0")}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => toggleOmrFlag(qNum)}
                                    aria-label={`ปักธงทบทวนข้อ ${qNum}`}
                                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                                      isFlagged
                                        ? "bg-[#FEF3C7] text-[#B45309]"
                                        : "text-[#94A3B8] hover:bg-[#F1F5F9]"
                                    }`}
                                  >
                                    <Flag className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  {OMR_CHOICE_LABELS.map((ch, idx) => {
                                    const isPicked = selected === idx;
                                    const isKey = omrGraded && idx === keyIdx;

                                    let bubbleClass =
                                      "bg-white border-[#CBD5E1] text-[#475569] hover:border-[#0F172A]";
                                    if (omrGraded) {
                                      if (isPicked && isKey) {
                                        bubbleClass =
                                          "bg-[#166534] border-[#166534] text-white";
                                      } else if (isPicked && !isKey) {
                                        bubbleClass =
                                          "bg-[#BE123C] border-[#BE123C] text-white";
                                      } else if (!isPicked && isKey) {
                                        bubbleClass =
                                          "bg-[#ECFDF5] border-2 border-[#166534] text-[#065F46] font-extrabold";
                                      }
                                    } else if (isPicked) {
                                      bubbleClass =
                                        "bg-[#0F172A] border-[#0F172A] text-white shadow-xs";
                                    }

                                    return (
                                      <button
                                        key={ch}
                                        type="button"
                                        onClick={() => handleOmrBubble(qNum, idx)}
                                        aria-label={`ข้อ ${qNum} ตัวเลือก ${ch}`}
                                        className={`w-8 h-8 rounded-full border text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${bubbleClass}`}
                                      >
                                        {ch}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Grading Action & Live Score Bar */}
                        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                          {omrGraded ? (
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`inline-flex items-center justify-center px-3 py-1.5 rounded-xl text-xs font-bold tabular-nums border ${
                                  omrPercent >= 60
                                    ? "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]"
                                    : "bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]"
                                }`}
                              >
                                {omrCorrectCount}/8 ({omrPercent}%) •{" "}
                                {omrPercent >= 60 ? "ผ่านเกณฑ์ ≥60%" : "ยังไม่ผ่าน"}
                              </span>
                              <span className="text-xs text-[#475569] hidden sm:inline">
                                แตะวงกลมใหม่เพื่อลองฝนอีกรอบ
                              </span>
                            </div>
                          ) : (
                            <div className="text-xs font-semibold text-[#475569]">
                              พร้อมตรวจกระดาษคำตอบ OMR 2B แล้ว!
                            </div>
                          )}

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setOmrGraded(true)}
                              className="flex-1 sm:flex-initial min-h-[40px] px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>ตรวจกระดาษทันที</span>
                            </button>
                            <button
                              type="button"
                              onClick={resetOmr}
                              aria-label="รีเซ็ตกระดาษคำตอบ"
                              className="min-h-[40px] px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#E2E8F0] text-[#475569] border border-[#CBD5E1] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>รีเซ็ต</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==========================================================
                  TAB 2: REAL HANDWRITTEN SHORTNOTE SPIRAL NOTEBOOK GALLERY
              ========================================================== */}
              {activeTab === "shortnote" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
                  {/* Left Controls & Copy */}
                  <div className="lg:col-span-5 space-y-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-xs font-bold text-[#9A3412]">
                      <BookOpen className="w-3.5 h-3.5" />
                      REAL SPIRAL SHORTNOTE • ภาพหน้าจริง 100%
                    </span>
                    <div className="space-y-2.5">
                      <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-prompt">
                        ชีตสรุปลายมือสมุดสันห่วง A4 &amp; GoodNotes พร้อมโพย 5 นาทีสุดท้าย
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        สรุปทุกจุดหลอก ตัวเลขเดดไลน์ และตารางเปรียบเทียบมาตราออกบ่อยลงใน{" "}
                        <strong className="text-[#0F172A]">สมุดสันห่วงลายมือ 9–10 หน้าเต็ม</strong>{" "}
                        คมระดับเวกเตอร์ 0 สระลอย อ่านทวนก่อนเข้าห้องสอบจบใน 15 นาที!
                      </p>
                    </div>

                    {/* 6 Real ShortNote Arena Selector */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#475569]">
                        เลือกดูตัวอย่างชีตจริง ({SHORTNOTE_SLUGS.length} สนามพร้อมโหลด):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {SHORTNOTE_SLUGS.map((slug) => {
                          const item = ARENA_SHORTNOTES[slug];
                          const isSelected = slug === selectedNoteSlug;
                          return (
                            <button
                              key={slug}
                              type="button"
                              onClick={() => {
                                setSelectedNoteSlug(slug);
                                setNotePageIdx(0);
                              }}
                              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                isSelected
                                  ? "text-white shadow-xs"
                                  : "bg-white text-[#1E293B] border-[#E2E8F0] hover:bg-[#FAF8F5]"
                              }`}
                              style={
                                isSelected
                                  ? {
                                      backgroundColor: item.accentColor,
                                      borderColor: item.accentColor,
                                    }
                                  : undefined
                              }
                            >
                              {item.arenaName}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Active Note Highlights */}
                    <div
                      className="rounded-2xl border p-4 space-y-2.5"
                      style={{
                        backgroundColor: activeShortNote.accentSoftBg,
                        borderColor: activeShortNote.accentBorder,
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={activeShortNote.mascotImage}
                          alt={activeShortNote.mascotName}
                          className="w-10 h-10 rounded-full object-cover object-top border-2 border-white shadow-xs shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#0F172A] truncate">
                            {activeShortNote.shortTitle}
                          </div>
                          <div className="text-xs text-[#475569]">
                            {activeShortNote.badge} • จดบน iPad / ปริ้นต์ A4 ได้
                          </div>
                        </div>
                      </div>
                      <ul className="space-y-1.5 text-xs text-[#1E293B]">
                        {activeShortNote.highlights.slice(0, 3).map((hl) => (
                          <li key={hl} className="flex items-start gap-2">
                            <CheckCircle2
                              className="w-3.5 h-3.5 shrink-0 mt-0.5"
                              style={{ color: activeShortNote.accentColor }}
                            />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Pricing + Direct Arena Link */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div>
                        <div className="text-xs text-[#475569]">
                          ราคาปกติ{" "}
                          <span className="line-through tabular-nums">
                            {activeShortNote.standardPriceThb}฿
                          </span>
                        </div>
                        <div
                          className="text-lg font-bold tabular-nums"
                          style={{ color: activeShortNote.accentColor }}
                        >
                          สมาชิก PRO เหลือ {activeShortNote.proPriceThb}฿{" "}
                          <span className="text-xs font-medium text-[#475569]">
                            (ผูกบัญชีตลอดชีพ)
                          </span>
                        </div>
                      </div>
                      <a
                        href={activeShortNote.arenaUrl}
                        className="min-h-[44px] px-5 py-2.5 rounded-2xl text-white text-sm font-semibold inline-flex items-center gap-2 shadow-xs hover:opacity-95 transition-opacity"
                        style={{ backgroundColor: activeShortNote.accentColor }}
                      >
                        <span>เปิดดูใน {activeShortNote.arenaName}</span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>

                  {/* Right Real Spiral Notebook Preview Mockup */}
                  <div className="lg:col-span-7">
                    <div className="rounded-3xl bg-[#FAF8F5] border border-[#E2E8F0] p-4 sm:p-5 space-y-4">
                      {/* Mockup iPad / GoodNotes Top Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                          <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A]">
                            GoodNotes Ready
                          </span>
                          <span className="text-[#475569] hidden sm:inline">
                            {activeShortNote.pagesCount} หน้าเต็ม • A4 300 DPI
                          </span>
                        </div>
                        <div className="inline-flex items-center rounded-xl bg-white border border-[#E2E8F0] p-1">
                          <button
                            type="button"
                            onClick={() => setNotePageIdx(0)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              notePageIdx === 0
                                ? "bg-[#0F172A] text-white"
                                : "text-[#475569] hover:text-[#0F172A]"
                            }`}
                          >
                            หน้า 1 (ปกสรุป)
                          </button>
                          <button
                            type="button"
                            onClick={() => setNotePageIdx(1)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              notePageIdx === 1
                                ? "bg-[#0F172A] text-white"
                                : "text-[#475569] hover:text-[#0F172A]"
                            }`}
                          >
                            หน้า 2 (สารบัญเช็กลิสต์)
                          </button>
                        </div>
                      </div>

                      {/* Real High-Res A4 Spiral Notebook Image Frame */}
                      <div className="relative mx-auto max-w-[440px]">
                        <div className="rounded-2xl bg-white border-2 border-[#E2E8F0] shadow-[0_18px_40px_rgba(15,23,42,0.12)] overflow-hidden">
                          <img
                            src={activeShortNote.previewImages[notePageIdx]}
                            alt={`${activeShortNote.title} — หน้า ${notePageIdx + 1}`}
                            className="w-full h-auto block"
                          />
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#475569]">
                          <span>
                            ตัวอย่างหน้าจริง {notePageIdx + 1}/{activeShortNote.pagesCount}
                          </span>
                          <span className="font-semibold text-[#0F172A]">
                            + อีก {activeShortNote.lockedPageTitles.length} หน้าเนื้อหาตารางเทียบ &amp; โพย 5 นาทีสุดท้าย
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==========================================================
                  TAB 3: INTERACTIVE 1V1 RANKED DUEL VS AI BOT
              ========================================================== */}
              {activeTab === "duel-ai" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
                  {/* Left Narrative */}
                  <div className="lg:col-span-5 space-y-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-bold text-[#1D4ED8]">
                      <Swords className="w-3.5 h-3.5" />
                      1V1 RANKED BATTLE • ลองกดตอบตี HP ได้เลย!
                    </span>
                    <div className="space-y-2.5">
                      <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-prompt">
                        ดวล 1v1 ปะทะ AI บอทไต่แรงก์ 5 ดิวิชั่นสุดมันส์
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        เปลี่ยนการฝึกสปีดทำโจทย์ให้น่าตื่นเต้นเหมือนเล่นเกม E-Sports แข่งตอบเร็วในเวลา{" "}
                        <strong className="text-[#0F172A]">30 วินาที/ข้อ</strong> พร้อมหลอดเลือด{" "}
                        <strong className="text-[#0F172A]">Duel HP Bars</strong>, จังหวะ{" "}
                        <strong className="text-[#0F172A]">CRITICAL HIT</strong> และข้อตัดสิน{" "}
                        <strong className="text-[#0F172A]">FINAL ×2</strong>!
                      </p>
                    </div>

                    {/* 5-Tier Division Ladder */}
                    <div className="rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] p-4 space-y-2.5">
                      <div className="text-xs font-bold text-[#0F172A]">
                        5 ดิวิชั่นเมทัลลิก + โบนัสไต่แรงก์
                      </div>
                      <div className="grid grid-cols-5 gap-1.5 text-center text-[11px] font-bold">
                        {[
                          { emoji: "🥉", name: "Bronze" },
                          { emoji: "🥈", name: "Silver" },
                          { emoji: "🥇", name: "Gold" },
                          { emoji: "💎", name: "Plat" },
                          { emoji: "👑", name: "GM" },
                        ].map((div) => (
                          <div
                            key={div.name}
                            className="rounded-xl bg-white border border-[#E2E8F0] py-2 px-1"
                          >
                            <div className="text-base">{div.emoji}</div>
                            <div className="text-[#0F172A] mt-0.5 truncate">
                              {div.name}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1 text-xs font-semibold">
                        <span className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                          +5 RP Giant Killer
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A]">
                          ⏳ นาฬิกาทราย +10 วิ
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                          🛡️ โล่กันตกแรงก์
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onScrollToArenas}
                      className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>ลงสนามดวล 1v1 ไต่แรงก์เลย</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Right Interactive 1v1 Duel Arena Mockup */}
                  <div className="lg:col-span-7">
                    <div className="rounded-3xl bg-[#FAF8F5] border-2 border-[#BFDBFE] shadow-[0_14px_34px_rgba(37,99,235,0.10)] overflow-hidden">
                      {/* Arena Top HUD */}
                      <div className="bg-[#0F172A] text-white px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#78350F] text-xs font-extrabold">
                            ข้อ 5/5 • FINAL ×2
                          </span>
                          <span className="text-xs font-semibold text-[#CBD5E1]">
                            1v1 Ranked Arena
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 text-white text-xs font-bold tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#FCD34D]" /> 24 วิ
                        </span>
                      </div>

                      <div className="p-4 sm:p-5 space-y-4">
                        {/* Dual HP Bars */}
                        <div className="grid grid-cols-2 gap-3">
                          {/* Player Card */}
                          <div className="rounded-2xl bg-white border border-[#BFDBFE] p-3 space-y-2">
                            <div className="flex items-center justify-between gap-1.5">
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#0F172A] truncate">
                                  🥇 คุณ (Gold II)
                                </div>
                                <div className="text-[11px] font-semibold text-[#2563EB] tabular-nums">
                                  1,280 RP
                                </div>
                              </div>
                              <span className="text-xs font-extrabold text-[#166534] tabular-nums">
                                {duelPlayerHp} HP
                              </span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#2563EB] transition-all duration-500"
                                style={{ width: `${duelPlayerHp}%` }}
                              />
                            </div>
                          </div>

                          {/* AI Bot Card */}
                          <div className="rounded-2xl bg-white border border-[#FECDD3] p-3 space-y-2">
                            <div className="flex items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <img
                                  src="/krurank/assets/cat-tutor.webp"
                                  alt="แม่ใหญ่ AI Rival"
                                  className="w-7 h-7 rounded-full object-cover object-top border border-[#CBD5E1] shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#0F172A] truncate">
                                    💎 แม่ใหญ่ AI
                                  </div>
                                  <div className="text-[11px] font-semibold text-[#BE123C] tabular-nums">
                                    1,450 RP
                                  </div>
                                </div>
                              </div>
                              <span className="text-xs font-extrabold text-[#BE123C] tabular-nums">
                                {duelAiHp} HP
                              </span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#BE123C] transition-all duration-500"
                                style={{ width: `${duelAiHp}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Sample Live Question */}
                        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 space-y-3">
                          <div className="text-xs font-bold text-[#2563EB]">
                            โจทย์ดวลจริง (ลองกดตอบเพื่อยิงดาเมจใส่ AI!):
                          </div>
                          <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
                            ตาม พ.ร.บ.วิธีปฏิบัติราชการทางปกครอง หากคำสั่งทางปกครอง{" "}
                            <span className="underline decoration-[#D97706] decoration-2">
                              ไม่ได้แจ้งสิทธิอุทธรณ์
                            </span>{" "}
                            ผู้รับคำสั่งมีสิทธิอุทธรณ์ภายในกี่วัน?
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              "ก. 15 วัน",
                              "ข. 30 วัน",
                              "ค. 1 ปี",
                              "ง. 90 วัน",
                            ].map((opt, idx) => {
                              const isPicked = duelPicked === idx;
                              const isRight = idx === duelCorrectIdx;
                              let btnStyle =
                                "bg-[#F8FAFC] hover:bg-[#EFF6FF] border-[#CBD5E1] text-[#0F172A]";
                              if (duelPicked !== null) {
                                if (isRight) {
                                  btnStyle =
                                    "bg-[#ECFDF5] border-[#166534] text-[#065F46]";
                                } else if (isPicked) {
                                  btnStyle =
                                    "bg-[#FFF1F2] border-[#BE123C] text-[#9F1239]";
                                }
                              }
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setDuelPicked(idx)}
                                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs sm:text-sm font-bold transition-all cursor-pointer ${btnStyle}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Live Combat Result Banner */}
                        {duelPicked !== null ? (
                          <div
                            className={`rounded-2xl p-3.5 border flex flex-wrap items-center justify-between gap-3 ${
                              duelPicked === duelCorrectIdx
                                ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
                                : "bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]"
                            }`}
                          >
                            <div className="text-xs sm:text-sm font-bold">
                              {duelPicked === duelCorrectIdx
                                ? "⚡ CRITICAL HIT! AI เสีย -40 HP • คุณชนะรับ +24 RP (+5 Giant Killer)!"
                                : "💥 โดนจุดหลอก! คุณเสีย -30 HP (เฉลย ค. 1 ปี — ถ้าแจ้งครบถึงจะ 15 วัน)"}
                            </div>
                            <button
                              type="button"
                              onClick={() => setDuelPicked(null)}
                              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>ดวลใหม่</span>
                            </button>
                          </div>
                        ) : (
                          <div className="text-xs text-[#475569] text-center">
                            👆 กดเลือกช้อยส์ ก–ง ด้านบนเพื่อดูแอนิเมชันหลอดเลือด HP &amp; คะแนน RP
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==========================================================
                  TAB 4: LIVE 6-DIGIT FRIEND DUEL ROOM
              ========================================================== */}
              {activeTab === "duel-friend" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
                  {/* Left Narrative */}
                  <div className="lg:col-span-5 space-y-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] text-xs font-bold text-[#6D28D9]">
                      <Users className="w-3.5 h-3.5" />
                      REAL-TIME 6-DIGIT ROOM • ซ้อมกับเพื่อนสดๆ
                    </span>
                    <div className="space-y-2.5">
                      <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-prompt">
                        สร้างห้องดวลสดรหัส 6 หลัก ชวนเพื่อนติวแข่งกันแบบเรียลไทม์
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        อ่านหนังสือคนเดียวมันเหงา — กดสร้างห้องรับ{" "}
                        <strong className="text-[#0F172A]">รหัสห้อง 6 หลัก</strong>{" "}
                        ส่งให้เพื่อนในกลุ่ม LINE กดเข้าดวลโจทย์ชุดเดียวกันพร้อมกันสดๆ ตั้งเวลาเองได้{" "}
                        <strong className="text-[#0F172A]">20 / 30 / 45 วินาที</strong> พร้อมการ์ดผลดวล 9:16 ไว้แชร์ขิงเพื่อน!
                      </p>
                    </div>
                    <ul className="space-y-2.5 text-sm text-[#1E293B]">
                      {[
                        "สร้างห้อง 1 คลิก ได้รหัส 6 หลักส่งเข้า LINE/แชทได้ทันที (Guest ก็ลองเล่นได้!)",
                        "เลือกสปีดเวลาต่อข้อได้ 3 ระดับ (20 วิ สายสปีด / 30 วิ มาตรฐาน / 45 วิ สายวิเคราะห์)",
                        "ซิงก์ข้อสอบชุดเดียวกันสดๆ พร้อมเวลาอ่านเฉลย 6 วิ + ปุ่มกดข้ามไปข้อถัดไป",
                        "จบเกมรับสรุปทบทวนข้อที่พลาด 4 มิติ + การ์ดผลดวล 9:16 พร้อมแชร์ทันที",
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={onScrollToArenas}
                      className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>เลือกสนามแล้วสร้างห้องชวนเพื่อนเลย</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Right Interactive Friend Room Mockup */}
                  <div className="lg:col-span-7">
                    <div className="rounded-3xl bg-[#FAF8F5] border-2 border-[#DDD6FE] shadow-[0_14px_34px_rgba(124,58,237,0.09)] overflow-hidden">
                      {/* Room Header */}
                      <div className="bg-[#4C1D95] text-white px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80]" />
                          <span className="text-xs sm:text-sm font-bold">
                            LIVE FRIEND ROOM • ซิงก์สด 2 ผู้เล่น
                          </span>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-white/15 text-xs font-bold tabular-nums">
                          {roomTimer} วิ / ข้อ
                        </span>
                      </div>

                      <div className="p-4 sm:p-5 space-y-4">
                        {/* Room Code + Timer Preset Selector */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="rounded-2xl bg-white border border-[#DDD6FE] p-3.5 flex items-center justify-between gap-2">
                            <div>
                              <div className="text-[11px] font-bold text-[#6D28D9] uppercase">
                                รหัสห้องดวล 6 หลัก
                              </div>
                              <div className="text-2xl font-extrabold tracking-[0.18em] text-[#0F172A] font-mono tabular-nums">
                                849206
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={handleCopyRoomCode}
                              className="min-h-[40px] px-3 py-2 rounded-xl bg-[#F5F3FF] hover:bg-[#EDE9FE] text-[#5B21B6] border border-[#DDD6FE] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              {roomCodeCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#166534]" />
                                  <span>คัดลอกแล้ว</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>คัดลอกรหัส</span>
                                </>
                              )}
                            </button>
                          </div>

                          <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5 space-y-2">
                            <div className="text-[11px] font-bold text-[#475569]">
                              ตั้งเวลาตอบต่อข้อ (ลองกดสลับ):
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              {([20, 30, 45] as const).map((sec) => (
                                <button
                                  key={sec}
                                  type="button"
                                  onClick={() => setRoomTimer(sec)}
                                  className={`min-h-[36px] rounded-xl text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                                    roomTimer === sec
                                      ? "bg-[#6D28D9] text-white border-[#6D28D9]"
                                      : "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:bg-white"
                                  }`}
                                >
                                  {sec} วิ
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Live Head-to-Head Scoreboard */}
                        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 space-y-3">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[#0F172A]">
                              📊 กระดานคะแนนสด (ข้อ 4/5)
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A]">
                              ข้อหน้า FINAL ×2!
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Host */}
                            <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-3 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#1E3A8A]">
                                  👑 คุณ (หัวห้อง)
                                </span>
                                <span className="text-sm font-extrabold text-[#2563EB] tabular-nums">
                                  420 แต้ม
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {["✓", "✓", "✕", "✓", "?"].map((st, i) => (
                                  <span
                                    key={i}
                                    className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
                                      st === "✓"
                                        ? "bg-[#166534] text-white"
                                        : st === "✕"
                                        ? "bg-[#BE123C] text-white"
                                        : "bg-white border border-[#93C5FD] text-[#2563EB]"
                                    }`}
                                  >
                                    {st}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Friend */}
                            <div className="rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] p-3 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#5B21B6]">
                                  ⚡ แพรว (เพื่อนสายติว)
                                </span>
                                <span className="text-sm font-extrabold text-[#7C3AED] tabular-nums">
                                  380 แต้ม
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {["✓", "✕", "✓", "✓", "?"].map((st, i) => (
                                  <span
                                    key={i}
                                    className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
                                      st === "✓"
                                        ? "bg-[#166534] text-white"
                                        : st === "✕"
                                        ? "bg-[#BE123C] text-white"
                                        : "bg-white border border-[#C4B5FD] text-[#7C3AED]"
                                    }`}
                                  >
                                    {st}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#1E293B]">
                              🏆 จบเกมสร้างการ์ดผลดวล 9:16 แชร์อวดเพื่อนได้ใน 1 คลิก
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-[#6D28D9]">
                              <Trophy className="w-3.5 h-3.5" /> เฉลย 4 มิติครบทุกข้อ
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==========================================================
                  TAB 5: INTERACTIVE BOSS RAID MODE (10 TRAP QUESTIONS)
              ========================================================== */}
              {activeTab === "boss-raid" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
                  {/* Left Narrative */}
                  <div className="lg:col-span-5 space-y-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF1F2] border border-[#FECDD3] text-xs font-bold text-[#9F1239]">
                      <Flame className="w-3.5 h-3.5" />
                      BOSS RAID MODE • ลองกดตีบอสจุดหลอกได้เลย!
                    </span>
                    <div className="space-y-2.5">
                      <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-prompt">
                        โหมดตีบอสจุดหลอก 10 ข้อ 3 หัวใจ — ฝึกฆ่าข้อสอบสายกับดัก!
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        คัดเฉพาะ{" "}
                        <strong className="text-[#0F172A]">
                          ข้อสอบจุดหลอกอันดับ 1 ที่คนตอบผิดเกิน 80%
                        </strong>{" "}
                        มารวมเป็นบอสใหญ่ 10 ข้อ! ตอบถูกตี{" "}
                        <strong className="text-[#0F172A]">Boss HP ลดทันที</strong>{" "}
                        ตอบผิดเสียหัวใจ 1 ดวง (มี 3 ดวง) พร้อมเฉลย 4 มิติชี้จุดหลอกแบบไม่ให้พลาดซ้ำในวันสอบจริง
                      </p>
                    </div>
                    <ul className="space-y-2.5 text-sm text-[#1E293B]">
                      {[
                        "หลอดเลือด Boss HP 100% → 0% พร้อมระบบหัวใจ 3 ดวง ❤️❤️❤️",
                        "รวมจุดหลอกตัวเลขเดดไลน์ คำว่า 'ต้อง/อาจ' และข้อยกเว้นมาตราสำคัญ",
                        "เปิดให้สายฟรีลงตีบอสได้ฟรีทุกวัน — สมาชิก PRO ตีซ้ำไม่อั้น!",
                        "เฉลย 4 มิติทุกช็อต: ทำไมถูก / จุดหลอกตรงไหน / มาตราอ้างอิง / ทริคจำ 3 วิ",
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#BE123C] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={onScrollToArenas}
                      className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#BE123C] hover:bg-[#9F1239] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>เลือกสนามแล้วไปลุยตีบอสเลย</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Right Interactive Boss Raid Mockup */}
                  <div className="lg:col-span-7">
                    <div className="rounded-3xl bg-[#FAF8F5] border-2 border-[#FECDD3] shadow-[0_14px_34px_rgba(190,18,60,0.10)] overflow-hidden">
                      {/* Boss Top Banner */}
                      <div className="bg-[#881337] text-white px-4 sm:px-5 py-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-xl">
                              👹
                            </span>
                            <div>
                              <div className="text-[11px] font-bold text-[#FDE68A] tracking-wide uppercase">
                                BOSS RAID • STAGE 10/10
                              </div>
                              <div className="text-sm sm:text-base font-bold font-prompt">
                                จอมมารสลับคำกฎหมาย (Lv.99)
                              </div>
                            </div>
                          </div>

                          {/* Player 3 Hearts */}
                          <div
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/15"
                            aria-label={`หัวใจคงเหลือ ${bossPlayerHearts} จาก 3 ดวง`}
                          >
                            {[1, 2, 3].map((h) => (
                              <Heart
                                key={h}
                                className={`w-4 h-4 transition-all ${
                                  h <= bossPlayerHearts
                                    ? "fill-[#FDA4AF] text-[#FDA4AF]"
                                    : "text-white/30"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Boss HP Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                            <span className="text-[#FECDD3]">
                              {bossHpPercent === 0
                                ? "🏆 BOSS DEFEATED! ตีบอสจุดหลอกแตกแล้ว!"
                                : "BOSS HP คงเหลือ"}
                            </span>
                            <span className="text-[#FDE68A]">
                              {bossHpPercent}%
                            </span>
                          </div>
                          <div className="h-3 w-full rounded-full bg-black/30 overflow-hidden p-0.5">
                            <div
                              className="h-full rounded-full bg-linear-to-r from-[#FB7185] to-[#F59E0B] transition-all duration-500"
                              style={{ width: `${bossHpPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Boss Interactive Attack Question */}
                      <div className="p-4 sm:p-5 space-y-4">
                        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#BE123C]">
                              ⚡ กดตอบให้ถูกเพื่อปิดฉากตีบอส!
                            </span>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A]">
                              คนตอบผิด 78%
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
                            ข้าราชการครูละทิ้งหน้าที่ราชการติดต่อกันในคราวเดียวกันเป็นเวลาเท่าใดโดยไม่มีเหตุอันสมควร
                            จึงเป็นความผิดวินัยอย่างร้ายแรง?
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              "ก. ตั้งแต่ 15 วันขึ้นไป",
                              "ข. เกินกว่า 15 วัน",
                              "ค. เกินกว่า 7 วัน",
                              "ง. เกินกว่า 30 วัน",
                            ].map((opt, idx) => {
                              const isPicked = bossPicked === idx;
                              const isRight = idx === bossCorrectIdx;
                              let cls =
                                "bg-[#F8FAFC] hover:bg-[#FFF1F2] border-[#CBD5E1] text-[#0F172A]";
                              if (bossPicked !== null) {
                                if (isRight) {
                                  cls =
                                    "bg-[#ECFDF5] border-[#166534] text-[#065F46]";
                                } else if (isPicked) {
                                  cls =
                                    "bg-[#FFF1F2] border-[#BE123C] text-[#9F1239]";
                                }
                              }
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setBossPicked(idx)}
                                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs sm:text-sm font-bold transition-all cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {bossPicked !== null ? (
                          <div className="rounded-2xl bg-white border border-[#FDE68A] p-4 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs sm:text-sm font-bold text-[#0F172A]">
                                {bossPicked === bossCorrectIdx
                                  ? "💥 CRITICAL KO! ตีบอสแตก 0% HP — จับจุดหลอกได้เป๊ะ!"
                                  : "💔 เสียหัวใจ 1 ดวง! โดนกับดักคำว่า 'ตั้งแต่' vs 'เกินกว่า'"}
                              </span>
                              <button
                                type="button"
                                onClick={() => setBossPicked(null)}
                                className="min-h-[34px] px-3 py-1 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>ลองใหม่</span>
                              </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-2.5 text-[#065F46]">
                                <strong>✓ เฉลย ข:</strong> ต้อง &ldquo;เกินกว่า 15 วัน&rdquo; (คือ 16 วันขึ้นไป!)
                              </div>
                              <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] p-2.5 text-[#9F1239]">
                                <strong>✕ จุดหลอก ก:</strong> ถ้าขาดครบ 15 วันพอดี ยังไม่เป็นวินัยร้ายแรง!
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-[#475569] text-center">
                            👆 เลือกคำตอบเพื่อทดลองระบบตีบอสจุดหลอก + เฉลย 4 มิติ
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==========================================================
                  TAB 6: 4D EXPLANATION + WEAKNESS RADAR + CAT TUTOR AI
              ========================================================== */}
              {activeTab === "radar-ai" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
                  {/* Left Narrative */}
                  <div className="lg:col-span-5 space-y-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDFA] border border-[#99F6E4] text-xs font-bold text-[#0F766E]">
                      <Radar className="w-3.5 h-3.5" />
                      4D TRAP ENGINE + WEAKNESS RADAR + CAT AI
                    </span>
                    <div className="space-y-2.5">
                      <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-prompt">
                        เฉลย 4 มิติ + เรดาร์เจาะจุดอ่อน + แก๊ง 11 แมวติวเตอร์ AI 24 ชม.
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        ระบบวิเคราะห์ให้ทันทีว่าคุณอ่อนบทไหนที่สุด จะได้ไม่ต้องเสียเวลาอ่านวนเรื่องที่เก่งแล้ว
                        พร้อม{" "}
                        <strong className="text-[#0F172A]">แมวติวเตอร์ AI ประจำแต่ละสนาม</strong>{" "}
                        ให้กดถามซ้ำได้ตลอด 24 ชม.
                      </p>
                    </div>

                    {/* 4-Dimension Pills */}
                    <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                      <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-[#065F46]">
                        1. เหตุผลข้อถูกชัดเจน
                      </div>
                      <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-3 text-[#9F1239]">
                        2. ชี้จุดตัวลวงทุกช้อยส์
                      </div>
                      <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-3 text-[#1E3A8A]">
                        3. อ้างอิงมาตรา / สูตรจริง
                      </div>
                      <div className="rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] p-3 text-[#78350F]">
                        4. ทริคจำด่วนใน 3 วิ
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onScrollToArenas}
                      className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>ลองคุยกับแมวติวเตอร์ AI</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>

                  {/* Right Interactive Radar + Cat Tutor Chat Mockup */}
                  <div className="lg:col-span-7 space-y-4">
                    {/* Weakness Radar & Study Streak Card */}
                    <div className="rounded-3xl bg-[#FAF8F5] border border-[#E2E8F0] p-4 sm:p-5 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                          <Radar className="w-4 h-4 text-[#0F766E]" />
                          เรดาร์วิเคราะห์จุดอ่อนรายวิชา
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-xs font-bold text-[#78350F] tabular-nums">
                          <Flame className="w-3.5 h-3.5 text-[#EA580C]" />
                          Study Streak 14 วันติด
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {[
                          {
                            subject: "กฎหมายการศึกษา & วิปกครอง",
                            pct: 52,
                            tag: "ต้องซ่อมด่วน!",
                            barColor: "#BE123C",
                            tagBg: "#FFF1F2",
                            tagText: "#9F1239",
                          },
                          {
                            subject: "คิดวิเคราะห์ & เงื่อนไขสัญลักษณ์",
                            pct: 74,
                            tag: "ใกล้ผ่านเกณฑ์",
                            barColor: "#D97706",
                            tagBg: "#FEF3C7",
                            tagText: "#78350F",
                          },
                          {
                            subject: "ภาษาไทย & ความเข้าใจบทความ",
                            pct: 89,
                            tag: "แม่นยำสูง ✓",
                            barColor: "#166534",
                            tagBg: "#ECFDF5",
                            tagText: "#065F46",
                          },
                        ].map((row) => (
                          <div
                            key={row.subject}
                            className="rounded-2xl bg-white border border-[#E2E8F0] p-3 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-[#0F172A]">
                                {row.subject}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <span
                                  className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                                  style={{
                                    backgroundColor: row.tagBg,
                                    color: row.tagText,
                                  }}
                                >
                                  {row.tag}
                                </span>
                                <span className="font-extrabold text-[#0F172A] tabular-nums">
                                  {row.pct}%
                                </span>
                              </div>
                            </div>
                            <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${row.pct}%`,
                                  backgroundColor: row.barColor,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Interactive Cat Tutor AI Chat */}
                    <div className="rounded-3xl bg-white border-2 border-[#99F6E4] shadow-[0_10px_28px_rgba(15,118,110,0.08)] p-4 sm:p-5 space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            src="/krurank/assets/cat-tutor.webp"
                            alt="แม่ใหญ่ AI ติวเตอร์"
                            className="w-10 h-10 rounded-full object-cover object-top border-2 border-[#2563EB] shrink-0"
                          />
                          <div>
                            <div className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                              <Cat className="w-3.5 h-3.5 text-[#0F766E]" />
                              พี่เหมียวติวเตอร์ AI (ลองกดถามดู!)
                            </div>
                            <div className="text-xs text-[#0F766E] font-semibold">
                              ● ออนไลน์ 24 ชม. • อธิบายใจเย็นไม่มีเบื่อ
                            </div>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#F0FDFA] border border-[#99F6E4] text-[11px] font-bold text-[#0F766E] whitespace-nowrap shrink-0">
                          Interactive Demo
                        </span>
                      </div>

                      {/* Quick Question Buttons */}
                      <div className="flex flex-wrap gap-2">
                        {AI_TUTOR_PROMPTS.map((item) => {
                          const selected = item.id === activePromptId;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setActivePromptId(item.id)}
                              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                selected
                                  ? "bg-[#0F766E] text-white border-[#0F766E]"
                                  : "bg-[#F8FAFC] text-[#1E293B] border-[#CBD5E1] hover:bg-[#F0FDFA]"
                              }`}
                            >
                              &ldquo;{item.label}&rdquo;
                            </button>
                          );
                        })}
                      </div>

                      {/* Tutor Reply Bubble */}
                      <div className="rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] p-3.5 text-sm text-[#1E293B] leading-relaxed">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E] mb-1">
                          <Zap className="w-3.5 h-3.5" /> แม่ใหญ่ AI ตอบกลับทันที:
                        </span>
                        <p>{activePrompt.reply}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Complete 5-Tab Bottom Nav + Extra Modules Strip */}
        <div className="mt-6 rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_8px_22px_rgba(15,23,42,0.04)] p-4 sm:p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#2563EB] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                ครบทุกเมนูใน 1 แอป (5-Tab Navigation + Extra Power Modules)
              </div>
              <p className="text-xs sm:text-sm text-[#475569]">
                ทุกสนามทั้ง 11 สนามมาพร้อมโครงสร้างเมนูครบชุด — แตะเมนูใดก็ได้เพื่อดูตัวอย่างสดด้านบน
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "🏠 ล็อบบี้ 5 โซน", target: "duel-ai" as ShowcaseTabId },
                { label: "✏️ OMR 2B & ซ้อมข้อสอบ", target: "omr" as ShowcaseTabId },
                { label: "⚔️ ดวล 1v1 AI", target: "duel-ai" as ShowcaseTabId },
                { label: "👥 ห้องเพื่อน 6 หลัก", target: "duel-friend" as ShowcaseTabId },
                { label: "👹 ตีบอสจุดหลอก", target: "boss-raid" as ShowcaseTabId },
                { label: "📒 ชีตสรุปลายมือ", target: "shortnote" as ShowcaseTabId },
                { label: "🏆 ทำเนียบ Dual-Tab", target: "duel-ai" as ShowcaseTabId },
                { label: "📊 เรดาร์ & แมว AI", target: "radar-ai" as ShowcaseTabId },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => onTabChange(chip.target)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    activeTab === chip.target
                      ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#93C5FD]"
                      : "bg-[#F8FAFC] text-[#1E293B] border-[#E2E8F0] hover:bg-[#FAF8F5]"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
