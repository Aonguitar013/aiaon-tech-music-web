"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  FileText,
  Palette,
  Pause,
  PawPrint,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from "lucide-react";
import { InstantPreviewDrawer } from "@/components/preview/InstantPreviewDrawer";

type SandboxTabId = "systems" | "arenas" | "edu" | "studio";

interface MiniQuestion {
  id: string;
  arena: string;
  question: string;
  choices: string[];
  answerIndex: number;
  explanation4D: string;
  trapNote: string;
}

const MINI_EXAM_QUESTIONS: MiniQuestion[] = [
  {
    id: "q1",
    arena: "ก.พ. ภาค ก 2570 • กฎหมายใหม่",
    question:
      "ตาม พ.ร.บ. วิธีปฏิบัติราชการทางปกครอง หากผู้รับคำสั่งทางปกครองไม่เห็นด้วยและไม่มีกฎหมายกำหนดระยะเวลาอุทธรณ์ไว้โดยเฉพาะ ต้องยื่นอุทธรณ์ภายในกี่วัน?",
    choices: ["7 วัน", "15 วัน", "30 วัน", "90 วัน"],
    answerIndex: 1,
    explanation4D:
      "มาตรา 44 กำหนดให้ยื่นอุทธรณ์คำสั่งทางปกครองต่อเจ้าหน้าที่ผู้ทำคำสั่งภายใน 15 วัน นับแต่วันที่ได้รับแจ้งคำสั่ง",
    trapNote: "จุดหลอกยอดฮิต: ข้อสอบชอบหลอกสลับกับ 90 วัน (ระยะเวลาฟ้องศาลปกครอง)",
  },
  {
    id: "q2",
    arena: "ครูผู้ช่วย 2570 • ว.PA / ก.ค.ศ.",
    question:
      "การจัดทำข้อตกลงในการพัฒนางาน (PA) ของข้าราชการครู รอบการประเมิน 1 ปีงบประมาณ เริ่มและสิ้นสุดเมื่อใด?",
    choices: [
      "1 ม.ค. – 31 ธ.ค.",
      "16 พ.ค. – 15 พ.ค. ปีถัดไป",
      "1 ต.ค. – 30 ก.ย. ปีถัดไป",
      "1 เม.ย. – 31 มี.ค. ปีถัดไป",
    ],
    answerIndex: 2,
    explanation4D:
      "รอบการประเมิน PA ยึดตามปีงบประมาณของทางราชการ คือ 1 ตุลาคม ถึง 30 กันยายน ของปีถัดไป",
    trapNote: "จุดหลอกยอดฮิต: อย่าสับสนกับปีการศึกษา (16 พ.ค.) หรือปีปฏิทิน (1 ม.ค.)",
  },
  {
    id: "q3",
    arena: "สอบ สพฐ. / พัสดุโรงเรียน",
    question:
      "การจัดซื้อจัดจ้างสื่อดิจิทัลหรือวัสดุการศึกษาที่วงเงินไม่เกิน 5,000 บาท ข้อใดถูกต้องตามแนวปฏิบัติพัสดุ?",
    choices: [
      "ต้องจัดทำประกาศ e-Bidding ทุกครั้ง",
      "ใช้วิธีเฉพาะเจาะจงและทำบันทึกขอซื้อ/ใบเสร็จรับเงินตามระเบียบฯ ได้โดยไม่ต้องลงระบบ e-GP",
      "ห้ามเบิกจ่ายจากเงินอุดหนุนรายหัวทุกกรณี",
      "ต้องตั้งคณะกรรมการกำหนดราคากลาง 5 คน",
    ],
    answerIndex: 1,
    explanation4D:
      "วงเงินไม่เกิน 5,000 บาท สามารถจัดซื้อโดยวิธีเฉพาะเจาะจง (ข้อ 22) และจัดทำเอกสารเบิกจ่ายภายในสถานศึกษาได้คล่องตัวโดยไม่ต้องบันทึกรายการในระบบ e-GP",
    trapNote: "จุดหลอกยอดฮิต: e-GP บังคับบันทึกเมื่อวงเงินจัดซื้อจัดจ้างตั้งแต่ 5,000 บาทขึ้นไป",
  },
];

const EDU_SANDBOX_PAGES = [
  {
    src: "/edu/ef01/mockup-01-cover.webp",
    label: "หน้า 1 • ปกชุดฝึก EF แก๊ง 6 แมว",
  },
  {
    src: "/edu/ef01/mockup-02-missions.webp",
    label: "หน้า 2 • ภารกิจลากเส้น & ฝึกสมาธิ",
  },
  {
    src: "/edu/ef01/mockup-03-color-bw.webp",
    label: "หน้า 3 • ได้ทั้งไฟล์สี + ขาวดำประหยัดหมึก",
  },
  {
    src: "/edu/ef01/mockup-05-flatlay.webp",
    label: "หน้า 4 • พิมพ์ A4 เล่นจริงบนโต๊ะ ไร้จอ 100%",
  },
];

const STUDIO_STICKERS = [
  { id: "st1", src: "/images/stickers/set1/01.png", label: "พร้อมลุยสอน!" },
  { id: "st2", src: "/images/stickers/set1/02.png", label: "เยี่ยมมากครับ" },
  { id: "st3", src: "/images/stickers/set1/03.png", label: "ขอบคุณมาก" },
  { id: "st4", src: "/images/stickers/set1/04.png", label: "ส่งงานแล้วนะ" },
];

const STUDIO_TRACKS = [
  {
    id: "bgm-1",
    title: "ตัวอย่างเพลงจังหวะสดใส • แก๊ง 6 แมว (EF01)",
    src: "/audio/kids-preview/mus-ef01.mp3",
    tag: "Hybrid QR Music",
  },
  {
    id: "bgm-2",
    title: "ตัวอย่างเพลงกิจกรรม • ปลอดลิขสิทธิ์ (AC01)",
    src: "/audio/kids-preview/mus-ac01.mp3",
    tag: "Classroom / ว.PA",
  },
];

const TABS: {
  id: SandboxTabId;
  icon: React.ComponentType<{ className?: string }>;
  shortTitle: string;
  audience: string;
  badge: string;
}[] = [
  {
    id: "systems",
    icon: Building2,
    shortTitle: "ครู & ผอ. สพฐ.",
    audience: "คำนวณเวลาที่ลดได้ + เช็กงบ ≤ 5,000฿",
    badge: "ระบบ GAS",
  },
  {
    id: "arenas",
    icon: Trophy,
    shortTitle: "คนเตรียมสอบ 11 สนาม",
    audience: "ลองทำข้อสอบจริง 3 ข้อ + เฉลย 4 มิติ",
    badge: "ซ้อมสอบฟรี",
  },
  {
    id: "edu",
    icon: PawPrint,
    shortTitle: "แม่ลูกเล็ก & อนุบาล",
    audience: "ปัดดูใบงานแก๊ง 6 แมว 4 หน้า + ฟังเพลง",
    badge: "ไร้จอ 100%",
  },
  {
    id: "studio",
    icon: Palette,
    shortTitle: "ครีเอเตอร์ & ทำสื่อ",
    audience: "ฟังตัวอย่างเสียง + ลองส่งสติกเกอร์ 3D",
    badge: "สตูดิโอ 3D",
  },
];

const STORAGE_KEY = "aiaon_home_mini_exam_v1";

export function PillarSandboxSwitcher() {
  const [activeTab, setActiveTab] = useState<SandboxTabId>("systems");

  // Tab 1: Systems ROI Calculator
  const [systemCount, setSystemCount] = useState(2);
  const [teacherCount, setTeacherCount] = useState(35);
  const savedHoursPerTerm = systemCount * teacherCount * 4;
  const estBudget = systemCount === 1 ? 1490 : systemCount === 2 ? 2900 : systemCount === 3 ? 4900 : 9900;
  const isUnder5000 = estBudget <= 5000;

  // Tab 2: Mini-Exam 3 Questions (localStorage persisted)
  const [answers, setAnswers] = useState<Record<string, number>>({});
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, number>;
        if (parsed && typeof parsed === "object") setAnswers(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSelectAnswer = (qId: string, choiceIdx: number) => {
    setAnswers((prev) => {
      const next = { ...prev, [qId]: choiceIdx };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const resetMiniExam = () => {
    setAnswers({});
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const answeredCount = Object.keys(answers).length;
  const correctCount = MINI_EXAM_QUESTIONS.filter(
    (q) => answers[q.id] === q.answerIndex
  ).length;

  // Tab 3 & 4: Lightweight native Audio preview (loads only on Play click)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingSrc, setPlayingSrc] = useState<string | null>(null);

  const toggleAudio = (src: string) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playingSrc === src && !audio.paused) {
      audio.pause();
      setPlayingSrc(null);
      return;
    }
    audio.src = src;
    audio
      .play()
      .then(() => setPlayingSrc(src))
      .catch(() => setPlayingSrc(null));
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnded = () => setPlayingSrc(null);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("ended", onEnded);
      audio.pause();
    };
  }, []);

  // Tab 4: Interactive LINE Sticker Chat Simulator
  const [chatStickers, setChatStickers] = useState<typeof STUDIO_STICKERS>([
    STUDIO_STICKERS[0],
  ]);

  const sendStickerToChat = (sticker: (typeof STUDIO_STICKERS)[number]) => {
    setChatStickers((prev) => [...prev.slice(-2), sticker]);
  };

  return (
    <section
      id="interactive-sandbox"
      aria-labelledby="sandbox-heading"
      data-theme={activeTab}
      className="py-10 sm:py-14 bg-[#FAF8F5] border-b border-[#E7E2DA] transition-colors duration-300"
    >
      <audio ref={audioRef} preload="none" className="hidden" />

      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5">
            <span className="chameleon-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>ลองเล่นของจริงใน 15 วินาที • ไม่ต้องสมัครสมาชิก</span>
            </span>
            <h2
              id="sandbox-heading"
              className="font-prompt text-2xl font-black text-[#1C1917] sm:text-3xl"
            >
              เลือกบทบาทของคุณ แล้วทดสอบเครื่องมือจริงตรงนี้ได้เลย
            </h2>
          </div>
          <p className="text-xs font-medium text-[#57534E] sm:text-sm">
            แตะสลับ 1 ใน 4 กลุ่มด้านล่าง — โทนสีและเดโมจะปรับตามงานของคุณทันที
          </p>
        </div>

        {/* 4-Pillar Self-Segmentation Selector Tabs */}
        <div
          role="tablist"
          aria-label="เลือกกลุ่มผู้ใช้งานเพื่อทดลองเดโม"
          className="grid grid-cols-2 gap-2.5 lg:grid-cols-4"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`sandbox-tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`sandbox-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`group flex min-h-[68px] flex-col justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-[var(--chameleon-primary)] bg-white shadow-md ring-2 ring-[var(--chameleon-border)]"
                    : "border-[#E7E2DA] bg-white/80 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isSelected
                        ? "bg-[var(--chameleon-primary)] text-white"
                        : "bg-[#FAF8F5] text-[#57534E] group-hover:text-[#1C1917]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      isSelected
                        ? "chameleon-badge"
                        : "bg-slate-100 text-[#57534E]"
                    }`}
                  >
                    {tab.badge}
                  </span>
                </div>
                <div className="mt-2.5">
                  <div className="font-prompt text-sm font-extrabold text-[#1C1917]">
                    {tab.shortTitle}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-[#57534E] line-clamp-1">
                    {tab.audience}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Demo Stage */}
        <div
          id={`sandbox-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`sandbox-tab-${activeTab}`}
          className="overflow-hidden rounded-3xl border border-[#E7E2DA] bg-white shadow-[0_12px_30px_rgba(28,25,23,0.06)]"
        >
          <div className="chameleon-ribbon" aria-hidden="true" />

          {/* ==========================================================
              PANEL 1: ครู & ผอ. สพฐ. (ROI Slider + งบ ≤ 5,000฿)
          ========================================================== */}
          {activeTab === "systems" && (
            <div className="grid grid-cols-1 gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-5 lg:col-span-7">
                <div>
                  <span className="chameleon-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold">
                    <span>🏛️ เครื่องคำนวณลดภาระงานเอกสารโรงเรียน</span>
                  </span>
                  <h3 className="mt-2 font-prompt text-xl font-black text-[#1C1917] sm:text-2xl">
                    ลองเลื่อนปรับจำนวนครูและระบบ เพื่อดูเวลาที่โรงเรียนประหยัดได้ต่อเทอม
                  </h3>
                </div>

                <div className="space-y-4 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-4 sm:p-5">
                  <div>
                    <div className="flex items-center justify-between text-sm font-bold text-[#1C1917]">
                      <label htmlFor="slider-teachers">จำนวนครูและบุคลากรในโรงเรียน</label>
                      <span className="score-num text-[#1E40AF]">{teacherCount} คน</span>
                    </div>
                    <input
                      id="slider-teachers"
                      type="range"
                      min={10}
                      max={120}
                      step={5}
                      value={teacherCount}
                      onChange={(e) => setTeacherCount(Number(e.target.value))}
                      className="mt-2 h-2 w-full cursor-pointer accent-[#1E40AF]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm font-bold text-[#1C1917]">
                      <label htmlFor="slider-systems">จำนวนระบบ GAS ที่นำมาใช้ (เช่น เช็กชื่อ/แจ้งซ่อม/จองรถ)</label>
                      <span className="score-num text-[#1E40AF]">{systemCount} ระบบ</span>
                    </div>
                    <input
                      id="slider-systems"
                      type="range"
                      min={1}
                      max={4}
                      step={1}
                      value={systemCount}
                      onChange={(e) => setSystemCount(Number(e.target.value))}
                      className="mt-2 h-2 w-full cursor-pointer accent-[#1E40AF]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/systems#b2b-school-kit"
                    className="chameleon-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold shadow-xs transition"
                  >
                    <FileText className="h-4 w-4 shrink-0" />
                    <span>ออกใบเสนอราคา PDF สพฐ.</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>

                  <InstantPreviewDrawer
                    presetId="gas-systems"
                    triggerLabel="พรีวิวหน้าจอระบบ GAS (3 จอ)"
                    triggerClassName="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2.5 text-sm font-extrabold text-[#1E40AF] transition hover:bg-[#DBEAFE] cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/65 p-5 sm:p-6 lg:col-span-5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#1E40AF]">
                  ผลประเมินเบื้องต้นของโรงเรียนคุณ
                </div>
                <div className="rounded-2xl bg-white p-4 border border-[#BFDBFE]/80 shadow-2xs">
                  <div className="text-xs font-semibold text-[#57534E]">
                    ลดชั่วโมงงานเอกสารซ้ำซ้อนได้ประมาณ
                  </div>
                  <div className="score-num mt-1 font-prompt text-3xl font-black text-[#1E40AF] sm:text-4xl">
                    {savedHoursPerTerm.toLocaleString("th-TH")} ชม./เทอม
                  </div>
                  <div className="mt-1 text-xs text-[#57534E]">
                    ≈ คืนเวลาสอนและดูแลนักเรียนให้ครูทั้งโรงเรียน
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-4 border border-[#BFDBFE]/80 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#57534E]">งบประมาณซื้อขาดแนะนำ</span>
                    <span className="price-num font-prompt text-lg font-black text-[#1C1917]">
                      {estBudget.toLocaleString("th-TH")}฿
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-xs font-bold text-[#1E40AF]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {isUnder5000
                        ? "เข้าเกณฑ์งบ สพฐ. ≤ 5,000฿ — จัดซื้อวิธีเฉพาะเจาะจง ไม่ต้องลง e-GP"
                        : "แพ็กเหมาทั้งโรงเรียน 20+ ระบบ — มีเอกสาร TOR & บันทึกขอซื้อให้ครบ"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================================
              PANEL 2: คนเตรียมสอบ 11 สนาม (Mini-Exam 3 ข้อ + เฉลย 4 มิติ)
          ========================================================== */}
          {activeTab === "arenas" && (
            <div className="p-5 sm:p-8 space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="chameleon-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold">
                    <span>🏆 Mini-Arena 3 ข้อ • ไม่ต้องล็อกอิน</span>
                  </span>
                  <h3 className="mt-2 font-prompt text-xl font-black text-[#1C1917] sm:text-2xl">
                    ลองทำข้อสอบจริง 3 ข้อ พร้อมเฉลย 4 มิติชี้จุดหลอกทันที
                  </h3>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="score-num rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-3.5 py-2 text-sm font-black text-[#C2410C]">
                    คะแนน: {correctCount}/{MINI_EXAM_QUESTIONS.length}
                  </div>
                  {answeredCount > 0 && (
                    <button
                      type="button"
                      onClick={resetMiniExam}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E7E2DA] bg-white px-3 py-2 text-xs font-bold text-[#57534E] hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>ทำใหม่</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {MINI_EXAM_QUESTIONS.map((q, qIdx) => {
                  const selected = answers[q.id];
                  const isAnswered = selected !== undefined;
                  const isCorrect = selected === q.answerIndex;

                  return (
                    <div
                      key={q.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-4 space-y-3"
                    >
                      <div className="space-y-2.5">
                        <span className="inline-block rounded-full bg-white border border-[#FED7AA] px-2.5 py-0.5 text-[11px] font-extrabold text-[#C2410C]">
                          ข้อ {qIdx + 1} • {q.arena}
                        </span>
                        <p className="thai-exam-body text-sm font-bold text-[#1C1917]">
                          {q.question}
                        </p>

                        <div className="space-y-1.5 pt-1">
                          {q.choices.map((choice, cIdx) => {
                            const isPicked = selected === cIdx;
                            const isRightChoice = cIdx === q.answerIndex;
                            let btnStyle =
                              "border-[#E7E2DA] bg-white text-[#1C1917] hover:border-[#C2410C]";
                            if (isAnswered) {
                              if (isRightChoice) {
                                btnStyle =
                                  "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold";
                              } else if (isPicked && !isRightChoice) {
                                btnStyle =
                                  "border-rose-400 bg-rose-50 text-rose-950";
                              } else {
                                btnStyle =
                                  "border-[#E7E2DA] bg-white/60 text-[#57534E]";
                              }
                            }

                            return (
                              <button
                                key={choice}
                                type="button"
                                onClick={() => handleSelectAnswer(q.id, cIdx)}
                                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer ${btnStyle}`}
                              >
                                <span>
                                  {["ก.", "ข.", "ค.", "ง."][cIdx]} {choice}
                                </span>
                                {isAnswered && isRightChoice && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                )}
                                {isAnswered && isPicked && !isRightChoice && (
                                  <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {isAnswered && (
                        <div className="rounded-xl border border-[#FED7AA] bg-white p-3 text-xs leading-relaxed space-y-1">
                          <div
                            className={`font-extrabold ${
                              isCorrect ? "text-emerald-700" : "text-[#C2410C]"
                            }`}
                          >
                            {isCorrect ? "✅ ตอบถูกเป๊ะ!" : "💡 เฉลยละเอียด 4 มิติ:"}
                          </div>
                          <p className="text-[#1C1917]">{q.explanation4D}</p>
                          <p className="font-semibold text-[#C2410C]">{q.trapNote}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E2DA] pt-4">
                <p className="text-xs font-medium text-[#57534E]">
                  มีครบ 11 สนาม (ก.พ., ครูผู้ช่วย, นสต., ท้องถิ่น, TGAT, ม.1/ม.4) รวม 5,540 ข้อ + กระดาษ OMR 2B
                </p>
                <Link
                  href="/arenas"
                  className="chameleon-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold shadow-xs transition"
                >
                  <span>เข้าซ้อมต่อฟรีครบ 11 สนาม</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </div>
          )}

          {/* ==========================================================
              PANEL 3: แม่ลูกเล็ก & ครูอนุบาล (ปัดดูใบงานแก๊ง 6 แมว + ฟังเพลง)
          ========================================================== */}
          {activeTab === "edu" && (
            <div className="grid grid-cols-1 gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-4 lg:col-span-5">
                <span className="chameleon-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold">
                  <span>🐾 แก๊ง 6 แมว • สื่อไร้จอ 100% วัย 3–7 ปี</span>
                </span>
                <h3 className="font-prompt text-xl font-black text-[#1C1917] sm:text-2xl">
                  ปัดดูตัวอย่างใบงานจริง &amp; กดฟังเพลงประกอบท่าทาง
                </h3>
                <p className="text-sm leading-[1.7] text-[#57534E]">
                  ออกแบบให้ลูกวางมือถือแล้วมาทำภารกิจบนกระดาษ A4 คู่กับเพลงจังหวะสนุก สอดคล้องแนวทางราชวิทยาลัยกุมารแพทย์
                </p>

                {/* Real Kids Song Audio Preview */}
                <button
                  type="button"
                  onClick={() => toggleAudio("/audio/kids-preview/mus-ef01.mp3")}
                  className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border border-[#FDE68A] bg-[#FEF3E2] px-4 py-3 text-left transition hover:bg-[#FDE68A]/70 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B45309] text-white shadow-xs">
                      {playingSrc === "/audio/kids-preview/mus-ef01.mp3" ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4 ml-0.5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="font-prompt text-sm font-extrabold text-[#1C1917] truncate">
                        กดฟังตัวอย่างเพลงแก๊ง 6 แมว (EF01)
                      </div>
                      <div className="text-xs text-[#57534E]">
                        {playingSrc === "/audio/kids-preview/mus-ef01.mp3"
                          ? "กำลังเล่นเสียงตัวอย่าง..."
                          : "โหลดเสียงเฉพาะเมื่อกดเล่น (ประหยัดเน็ต)"}
                      </div>
                    </div>
                  </div>
                  <Volume2 className="h-5 w-5 shrink-0 text-[#B45309]" />
                </button>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <InstantPreviewDrawer
                    presetId="edu-6cats"
                    triggerLabel="เปิดดูใบงานเต็ม 6 หน้า"
                    triggerClassName="chameleon-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold shadow-xs transition cursor-pointer"
                  />
                  <Link
                    href="/edu"
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#FDE68A] bg-white px-4 py-2.5 text-sm font-extrabold text-[#9A3412] transition hover:bg-[#FEF3E2]"
                  >
                    <span>เข้าโลก Edu-Verse</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                </div>
              </div>

              {/* Horizontal Scroll-Snap 4 Pages */}
              <div className="lg:col-span-7 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#57534E]">
                  <span>ปัดซ้าย-ขวาเพื่อดูตัวอย่าง 4 หน้า</span>
                  <span className="text-[#B45309]">WebP คมชัด โหลดไว</span>
                </div>
                <div
                  className="aiaon-snap-track gap-3 pb-1"
                  role="region"
                  aria-label="ตัวอย่างใบงานแก๊ง 6 แมว 4 หน้า"
                >
                  {EDU_SANDBOX_PAGES.map((page) => (
                    <div
                      key={page.src}
                      className="w-[78%] shrink-0 snap-center overflow-hidden rounded-2xl border border-[#E7E2DA] bg-[#FFFDF7] sm:w-[48%]"
                    >
                      <div className="relative aspect-[4/3] w-full bg-[#FEF3E2]/40">
                        <Image
                          src={page.src}
                          alt={page.label}
                          fill
                          sizes="(max-width: 640px) 75vw, 320px"
                          className="object-contain p-1.5"
                        />
                      </div>
                      <div className="border-t border-[#E7E2DA] bg-white px-3 py-2 text-xs font-bold text-[#1C1917] truncate">
                        {page.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================================
              PANEL 4: ครีเอเตอร์ & ทำสื่อ (ฟังเพลง BGM + แตะลองสติกเกอร์ LINE)
          ========================================================== */}
          {activeTab === "studio" && (
            <div className="grid grid-cols-1 gap-6 p-5 sm:p-8 lg:grid-cols-12">
              {/* Left: Audio BGM Preview */}
              <div className="space-y-4 lg:col-span-6">
                <span className="chameleon-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold">
                  <span>🎨 สตูดิโอ 3D &amp; เพลงประกอบปลอดลิขสิทธิ์</span>
                </span>
                <h3 className="font-prompt text-xl font-black text-[#1C1917] sm:text-2xl">
                  ลองฟังตัวอย่างเสียง &amp; แตะส่งสติกเกอร์ 3D ในแชทจำลอง
                </h3>
                <div className="space-y-2.5">
                  {STUDIO_TRACKS.map((track) => {
                    const isPlaying = playingSrc === track.src;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => toggleAudio(track.src)}
                        className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition cursor-pointer ${
                          isPlaying
                            ? "border-[#6D28D9] bg-[#F5F0FF]"
                            : "border-[#E7E2DA] bg-[#FAF8F5] hover:border-[#DDD6FE]"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#6D28D9] text-white">
                            {isPlaying ? (
                              <Pause className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4 ml-0.5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="font-prompt text-sm font-extrabold text-[#1C1917] truncate">
                              {track.title}
                            </div>
                            <div className="text-[11px] font-semibold text-[#6D28D9]">
                              {track.tag}
                            </div>
                          </div>
                        </div>
                        <Volume2 className="h-4 w-4 shrink-0 text-[#6D28D9]" />
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Link
                    href="/line-stickers"
                    className="chameleon-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold shadow-xs transition"
                  >
                    <span>สั่งปั้นสติกเกอร์ LINE 3D</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                  <Link
                    href="/music-store"
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-white px-4 py-2.5 text-sm font-extrabold text-[#6D28D9] transition hover:bg-[#F5F0FF]"
                  >
                    <span>ร้านเพลง BGM ว.PA</span>
                  </Link>
                </div>
              </div>

              {/* Right: Mini LINE Chat Sticker Simulator */}
              <div className="rounded-2xl border border-[#DDD6FE] bg-[#F5F0FF]/55 p-4 sm:p-5 lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#6D28D9]">
                  <span>💬 แชทจำลอง LINE — แตะสติกเกอร์ด้านล่างเพื่อลองส่ง</span>
                  <span className="inline-flex items-center gap-1">
                    <Send className="h-3.5 w-3.5" />
                    Live
                  </span>
                </div>

                <div className="min-h-[150px] rounded-2xl border border-[#E7E2DA] bg-[#8CABD9]/25 p-3.5 flex flex-col justify-end gap-2.5">
                  <div className="self-start rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-xs font-medium text-[#1C1917] shadow-2xs">
                    ครูครับ วันนี้มีส่งงานไหมครับ? 😊
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    {chatStickers.map((st, idx) => (
                      <div
                        key={`${st.id}-${idx}`}
                        className="flex flex-col items-end"
                      >
                        <div className="relative h-20 w-20 overflow-hidden rounded-2xl bg-white/85 p-1 shadow-xs">
                          <Image
                            src={st.src}
                            alt={st.label}
                            fill
                            sizes="80px"
                            className="object-contain"
                          />
                        </div>
                        <span className="mt-1 text-[10px] font-bold text-[#57534E]">
                          อ่านแล้ว • {st.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {STUDIO_STICKERS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => sendStickerToChat(st)}
                      className="flex flex-col items-center gap-1 rounded-xl border border-[#DDD6FE] bg-white p-2 transition hover:-translate-y-0.5 hover:border-[#6D28D9] cursor-pointer"
                    >
                      <div className="relative h-12 w-12">
                        <Image
                          src={st.src}
                          alt={st.label}
                          fill
                          sizes="48px"
                          className="object-contain"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-[#1C1917] truncate w-full text-center">
                        {st.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Instant Preview Shortcut Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E2DA] bg-white px-4 py-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#1C1917]">
            <Eye className="h-4 w-4 text-[var(--chameleon-primary)] shrink-0" />
            <span>อยากส่องตัวอย่างสินค้าแบบเร็วๆ บนหน้านี้เลยไหม?</span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <InstantPreviewDrawer
              presetId="edu-6cats"
              triggerLabel="พรีวิวใบงานแก๊ง 6 แมว (6 หน้า)"
            />
            <InstantPreviewDrawer
              presetId="gas-systems"
              triggerLabel="พรีวิวระบบโรงเรียน GAS (3 จอ)"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
