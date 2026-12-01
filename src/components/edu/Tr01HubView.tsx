"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Eraser,
  Pencil,
  Sparkles,
  Star,
  Volume2,
  X,
} from "lucide-react";
import { FaLine } from "react-icons/fa6";
import { getEduOrderLineUrl, type EduLang } from "@/lib/eduCatalog";

type TraceTab = "th" | "en" | "num";

interface TraceItem {
  id: string;
  glyph: string;
  labelTh: string;
  labelEn: string;
  speakTh: string;
  speakEn: string;
}

const TH_ITEMS: TraceItem[] = [
  { id: "th-ก", glyph: "ก", labelTh: "ก ไก่", labelEn: "Ko Kai", speakTh: "กอ ไก่", speakEn: "Ko Kai" },
  { id: "th-ข", glyph: "ข", labelTh: "ข ไข่", labelEn: "Kho Khai", speakTh: "ขอ ไข่", speakEn: "Kho Khai" },
  { id: "th-ค", glyph: "ค", labelTh: "ค ควาย", labelEn: "Kho Khwai", speakTh: "คอ ควาย", speakEn: "Kho Khwai" },
  { id: "th-ง", glyph: "ง", labelTh: "ง งู", labelEn: "Ngo Ngu", speakTh: "งอ งู", speakEn: "Ngo Ngu" },
  { id: "th-จ", glyph: "จ", labelTh: "จ จาน", labelEn: "Cho Chan", speakTh: "จอ จาน", speakEn: "Cho Chan" },
  { id: "th-ช", glyph: "ช", labelTh: "ช ช้าง", labelEn: "Cho Chang", speakTh: "ชอ ช้าง", speakEn: "Cho Chang" },
  { id: "th-ด", glyph: "ด", labelTh: "ด เด็ก", labelEn: "Do Dek", speakTh: "ดอ เด็ก", speakEn: "Do Dek" },
  { id: "th-ต", glyph: "ต", labelTh: "ต เต่า", labelEn: "To Tao", speakTh: "ตอ เต่า", speakEn: "To Tao" },
  { id: "th-น", glyph: "น", labelTh: "น หนู", labelEn: "No Nu", speakTh: "นอ หนู", speakEn: "No Nu" },
  { id: "th-ป", glyph: "ป", labelTh: "ป ปลา", labelEn: "Po Pla", speakTh: "ปอ ปลา", speakEn: "Po Pla" },
  { id: "th-ม", glyph: "ม", labelTh: "ม ม้า", labelEn: "Mo Ma", speakTh: "มอ ม้า", speakEn: "Mo Ma" },
  { id: "th-ฮ", glyph: "ฮ", labelTh: "ฮ นกฮูก", labelEn: "Ho Nokhuk", speakTh: "ฮอ นกฮูก", speakEn: "Ho Nokhuk" },
];

const EN_ITEMS: TraceItem[] = [
  { id: "en-A", glyph: "Aa", labelTh: "A — แอปเปิล", labelEn: "A is for Apple", speakTh: "เอ แอปเปิล", speakEn: "A, Apple" },
  { id: "en-B", glyph: "Bb", labelTh: "B — ลูกบอล", labelEn: "B is for Ball", speakTh: "บี บอล", speakEn: "B, Ball" },
  { id: "en-C", glyph: "Cc", labelTh: "C — น้องแมว", labelEn: "C is for Cat", speakTh: "ซี แคท น้องแมว", speakEn: "C, Cat" },
  { id: "en-D", glyph: "Dd", labelTh: "D — กลอง", labelEn: "D is for Drum", speakTh: "ดี ดรัม กลอง", speakEn: "D, Drum" },
  { id: "en-E", glyph: "Ee", labelTh: "E — ไข่", labelEn: "E is for Egg", speakTh: "อี เอ้ก ไข่", speakEn: "E, Egg" },
  { id: "en-F", glyph: "Ff", labelTh: "F — ปลา", labelEn: "F is for Fish", speakTh: "เอฟ ฟิช ปลา", speakEn: "F, Fish" },
  { id: "en-M", glyph: "Mm", labelTh: "M — ดวงจันทร์", labelEn: "M is for Moon", speakTh: "เอ็ม มูน ดวงจันทร์", speakEn: "M, Moon" },
  { id: "en-S", glyph: "Ss", labelTh: "S — ดวงดาว", labelEn: "S is for Star", speakTh: "เอส สตาร์ ดวงดาว", speakEn: "S, Star" },
  { id: "en-T", glyph: "Tt", labelTh: "T — ต้นไม้", labelEn: "T is for Tree", speakTh: "ที ทรี ต้นไม้", speakEn: "T, Tree" },
  { id: "en-Z", glyph: "Zz", labelTh: "Z — ม้าลาย", labelEn: "Z is for Zebra", speakTh: "ซี ซีบรา ม้าลาย", speakEn: "Z, Zebra" },
];

const NUM_ITEMS: TraceItem[] = [
  { id: "num-1", glyph: "1", labelTh: "1 / ๑ (หนึ่ง)", labelEn: "1 — One", speakTh: "หนึ่ง", speakEn: "One" },
  { id: "num-2", glyph: "2", labelTh: "2 / ๒ (สอง)", labelEn: "2 — Two", speakTh: "สอง", speakEn: "Two" },
  { id: "num-3", glyph: "3", labelTh: "3 / ๓ (สาม)", labelEn: "3 — Three", speakTh: "สาม", speakEn: "Three" },
  { id: "num-4", glyph: "4", labelTh: "4 / ๔ (สี่)", labelEn: "4 — Four", speakTh: "สี่", speakEn: "Four" },
  { id: "num-5", glyph: "5", labelTh: "5 / ๕ (ห้า)", labelEn: "5 — Five", speakTh: "ห้า", speakEn: "Five" },
  { id: "num-6", glyph: "6", labelTh: "6 / ๖ (หก)", labelEn: "6 — Six", speakTh: "หก", speakEn: "Six" },
  { id: "num-7", glyph: "7", labelTh: "7 / ๗ (เจ็ด)", labelEn: "7 — Seven", speakTh: "เจ็ด", speakEn: "Seven" },
  { id: "num-8", glyph: "8", labelTh: "8 / ๘ (แปด)", labelEn: "8 — Eight", speakTh: "แปด", speakEn: "Eight" },
  { id: "num-9", glyph: "9", labelTh: "9 / ๙ (เก้า)", labelEn: "9 — Nine", speakTh: "เก้า", speakEn: "Nine" },
  { id: "num-10", glyph: "10", labelTh: "10 / ๑๐ (สิบ)", labelEn: "10 — Ten", speakTh: "สิบ", speakEn: "Ten" },
];

const INK_COLORS = [
  { name: "Teal", hex: "#0D9488" },
  { name: "Rose", hex: "#E11D48" },
  { name: "Amber", hex: "#D97706" },
  { name: "Purple", hex: "#7C3AED" },
  { name: "Sky", hex: "#0284C7" },
  { name: "Slate", hex: "#1E293B" },
];

const MOCKUPS = [
  { src: "/edu/tr01/mockup-01-cover.webp", alt: "หน้าปกสมุดคัดลายมือแก๊ง 6 แมว 40 หน้า" },
  { src: "/edu/tr01/mockup-02-chapters.webp", alt: "ตัวอย่างครบ 4 บทเรียน ลากเส้น ก-ฮ A-Z ตัวเลข" },
  { src: "/edu/tr01/mockup-03-color-bw.webp", alt: "เปรียบเทียบโหมดสี COLOR และขาวดำ BW ประหยัดหมึก" },
  { src: "/edu/tr01/mockup-04-editions.webp", alt: "เทียบสิทธิ์ Home Edition 59฿ และ Class Edition 119฿" },
];

const STORAGE_KEY = "aiaon_edu_tr01_stars_v1";

export function Tr01HubView() {
  const [lang, setLang] = useState<EduLang>("th");
  const [tab, setTab] = useState<TraceTab>("th");
  const [activeItem, setActiveItem] = useState<TraceItem>(TH_ITEMS[0]);
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].hex);
  const [brushSize, setBrushSize] = useState<number>(14);
  const [earnedIds, setEarnedIds] = useState<string[]>([]);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<boolean>(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const itemsForTab = tab === "th" ? TH_ITEMS : tab === "en" ? EN_ITEMS : NUM_ITEMS;

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) setEarnedIds(JSON.parse(saved));
      } catch {
        // ignore storage errors
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const clearCanvas = () => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, cvs.width, cvs.height);
  };

  useEffect(() => {
    clearCanvas();
  }, [activeItem.id]);

  const handleSelectTab = (nextTab: TraceTab) => {
    setTab(nextTab);
    const list = nextTab === "th" ? TH_ITEMS : nextTab === "en" ? EN_ITEMS : NUM_ITEMS;
    setActiveItem(list[0]);
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cvs = canvasRef.current;
    if (!cvs) return { x: 0, y: 0 };
    const rect = cvs.getBoundingClientRect();
    const scaleX = cvs.width / rect.width;
    const scaleY = cvs.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPtRef.current = pt;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = inkColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx || !lastPtRef.current) return;
    const pt = getCanvasPoint(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const onPointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const speakCurrent = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(lang === "th" ? activeItem.speakTh : activeItem.speakEn);
    utter.lang = lang === "th" ? "th-TH" : "en-US";
    utter.rate = 0.85;
    window.speechSynthesis.speak(utter);
  };

  const markStarEarned = () => {
    speakCurrent();
    setEarnedIds((prev) => {
      if (prev.includes(activeItem.id)) return prev;
      const next = [...prev, activeItem.id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const isTh = lang === "th";

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-slate-900 overflow-x-hidden pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28">
        {/* Top Nav */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href="/edu"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-teal-200 text-slate-700 hover:bg-teal-50 font-semibold text-sm shadow-sm transition"
          >
            <ArrowLeft className="w-4 h-4 text-teal-600" />
            {isTh ? "กลับคลังสื่อแก๊ง 6 แมว (16 เล่ม)" : "Back to Edu-Verse Hub (16 Titles)"}
          </Link>

          <div className="inline-flex rounded-full bg-white border border-teal-200 p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setLang("th")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                isTh ? "bg-teal-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🇹🇭 ไทย
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                !isTh ? "bg-teal-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🇬🇧 EN
            </button>
          </div>
        </div>

        {/* Hero Banner */}
        <section className="rounded-3xl bg-gradient-to-br from-teal-50 via-white to-amber-50 border-2 border-teal-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-teal-600 text-white text-xs font-bold">
              ✏️ EDU-TR01 • 40 PAGES
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold">
              {isTh ? "วัย 3–6 ปี • ฟรีกระดานเขียนนิ้ว 0฿" : "Ages 3–6 • Free Finger-Tracing Studio"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-2">
            {isTh
              ? "สมุดคัดลายมือเส้นประแก๊ง 6 แมว: ก–ฮ, A–Z & 0–20"
              : "The 6 Cats Gentle Heart Tracing & Handwriting Studio"}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
            {isTh
              ? "ลองใช้นิ้วลากเขียนตามเส้นประบนจอฟรีด้านล่าง พร้อมกดฟังเสียงอ่าน TH/EN และสะสมดาว — ถูกใจแล้วโหลดชุดทดลองปริ้นท์ฟรี 5 หน้า หรือรับตัวเต็ม 40 หน้าครบทุกตัวอักษรได้ทันที!"
              : "Practice finger-tracing right on your screen with voice pronunciation and star rewards, then grab our free 5-page printable sampler or full 40-page workbook!"}
          </p>
        </section>

        {/* Interactive Finger-Tracing Studio */}
        <section className="rounded-3xl bg-white border-2 border-teal-200 p-5 sm:p-7 shadow-md mb-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                <Pencil className="w-5 h-5 text-teal-600" />
                {isTh ? "กระดานฝึกเขียนนิ้วบนจอ (Interactive Tracing)" : "Interactive Finger-Tracing Canvas"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {isTh ? "เลือกตัวอักษรแล้วใช้นิ้วหรือเมาส์ลากตามรอยประได้เลย!" : "Pick any letter or number and trace over the dotted guide!"}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-bold">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              {isTh ? `สะสมดาวแล้ว ${earnedIds.length} ดวง` : `${earnedIds.length} Stars Earned`}
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              { id: "th" as TraceTab, label: isTh ? "🇹🇭 ก–ฮ (ไทย)" : "🇹🇭 Thai ก–ฮ" },
              { id: "en" as TraceTab, label: "🔤 A–Z (English)" },
              { id: "num" as TraceTab, label: isTh ? "🔢 1–10 (ตัวเลข)" : "🔢 1–10 (Numbers)" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTab(t.id)}
                className={`py-2.5 px-3 rounded-2xl font-bold text-xs sm:text-sm border-2 transition ${
                  tab === t.id
                    ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-teal-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Character Picker Pills */}
          <div className="flex flex-wrap gap-2 mb-5">
            {itemsForTab.map((it) => {
              const active = it.id === activeItem.id;
              const done = earnedIds.includes(it.id);
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setActiveItem(it)}
                  className={`min-w-[46px] px-3 py-2 rounded-xl font-extrabold text-sm sm:text-base border-2 transition relative ${
                    active
                      ? "bg-teal-600 text-white border-teal-700 shadow-sm scale-105"
                      : done
                        ? "bg-amber-50 text-amber-900 border-amber-300"
                        : "bg-white text-slate-800 border-slate-200 hover:border-teal-300"
                  }`}
                >
                  {it.glyph}
                  {done && <span className="ml-1 text-xs">⭐</span>}
                </button>
              );
            })}
          </div>

          {/* Canvas Stage with Primary 3-Line Guide + Dotted Ghost Letter */}
          <div className="relative rounded-2xl border-2 border-teal-300 bg-[#FFFDF7] overflow-hidden mb-4 select-none">
            <div className="flex items-center justify-between px-4 py-2.5 bg-teal-50 border-b border-teal-200">
              <div className="font-extrabold text-teal-900 text-sm sm:text-base">
                {isTh ? activeItem.labelTh : activeItem.labelEn}
              </div>
              <button
                type="button"
                onClick={speakCurrent}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
              >
                <Volume2 className="w-3.5 h-3.5" />
                {isTh ? "ฟังเสียงอ่าน" : "Read Aloud"}
              </button>
            </div>

            <div className="relative w-full h-[270px] sm:h-[320px]">
              {/* Primary 3-line handwriting guide + dotted SVG glyph */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 640 320"
                preserveAspectRatio="none"
              >
                <line x1="24" y1="68" x2="616" y2="68" stroke="#94A3B8" strokeWidth="2" />
                <line x1="24" y1="164" x2="616" y2="164" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="10 8" />
                <line x1="24" y1="260" x2="616" y2="260" stroke="#94A3B8" strokeWidth="2.5" />
                <text
                  x="320"
                  y="246"
                  textAnchor="middle"
                  fontSize="190"
                  fontWeight="700"
                  fill="#F1F5F9"
                  stroke="#94A3B8"
                  strokeWidth="4"
                  strokeDasharray="10 8"
                  strokeLinecap="round"
                >
                  {activeItem.glyph}
                </text>
              </svg>

              <canvas
                ref={canvasRef}
                width={640}
                height={320}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="relative z-10 w-full h-full touch-none cursor-crosshair"
              />
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {INK_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={c.name}
                  onClick={() => setInkColor(c.hex)}
                  style={{ backgroundColor: c.hex }}
                  className={`w-8 h-8 rounded-full border-2 transition ${
                    inkColor === c.hex ? "border-slate-900 scale-110 ring-2 ring-teal-300" : "border-white shadow"
                  }`}
                />
              ))}
              <select
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="ml-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700"
              >
                <option value={10}>{isTh ? "เส้นเล็ก" : "Thin"}</option>
                <option value={14}>{isTh ? "เส้นกลาง" : "Medium"}</option>
                <option value={20}>{isTh ? "เส้นใหญ่" : "Thick"}</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCanvas}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm transition"
              >
                <Eraser className="w-4 h-4" />
                {isTh ? "ล้างกระดาน" : "Clear"}
              </button>
              <button
                type="button"
                onClick={markStarEarned}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs sm:text-sm shadow-sm transition"
              >
                <Sparkles className="w-4 h-4" />
                {isTh ? "เขียนเสร็จแล้ว! รับดาว ⭐" : "Done! Claim Star ⭐"}
              </button>
            </div>
          </div>
        </section>

        {/* Freebie 5-Page Download */}
        <section className="rounded-3xl bg-emerald-50 border-2 border-emerald-300 p-6 sm:p-7 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold mb-2">
                🎁 FREEBIE 0 ฿ • 5 PAGES
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-950">
                {isTh ? "โหลดชุดทดลองปริ้นท์ฟรี 5 หน้า (TH & EN)!" : "Download Free 5-Page Printable Sampler (TH & EN)!"}
              </h2>
              <p className="text-sm text-emerald-800 mt-1">
                {isTh
                  ? "ได้ทั้งหน้าปก + ลากเส้นพื้นฐาน + คัด ก-ข / A-a + ตัวเลข + คู่มือ ลองปริ้นท์ให้ลูกคัดได้เลย!"
                  : "Includes Cover, Pre-Writing Lines, Alphabet Sample, Numbers & QR Guide — print & try free!"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="/edu/tr01/EDU-TR01_Freebie_5Pages_TH.pdf"
                download
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition"
              >
                <Download className="w-4 h-4" />
                โหลดฟรี 5 หน้า (TH)
              </a>
              <a
                href="/edu/tr01/EDU-TR01_Freebie_5Pages_EN.pdf"
                download
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-emerald-100 text-emerald-900 border-2 border-emerald-400 font-bold text-sm transition"
              >
                <Download className="w-4 h-4" />
                Free 5 Pages (EN)
              </a>
            </div>
          </div>
        </section>

        {/* 4 Mockups Gallery */}
        <section className="mb-10">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-4">
            {isTh ? "📸 ตัวอย่างเนื้อหาจริงทั้ง 40 หน้า (กดซูมดูชัดๆ ได้)" : "📸 Inside Preview Gallery (Tap to Zoom)"}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {MOCKUPS.map((m) => (
              <button
                key={m.src}
                type="button"
                onClick={() => setLightboxSrc(m.src)}
                className="group rounded-2xl overflow-hidden bg-white border-2 border-slate-200 hover:border-teal-400 shadow-sm transition text-left"
              >
                <img src={m.src} alt={m.alt} className="w-full aspect-square object-cover group-hover:scale-105 transition duration-300" />
              </button>
            ))}
          </div>
        </section>

        {/* Home vs Class Pricing Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl bg-white border-2 border-teal-400 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-teal-100 text-teal-900 text-xs font-bold mb-3">
                🏠 HOME EDITION (Personal Use)
              </span>
              <div className="text-4xl font-extrabold text-teal-700 mb-1">59 ฿ <span className="text-base font-bold text-slate-400">($3.99)</span></div>
              <p className="text-sm text-slate-600 mb-4">
                {isTh ? "สำหรับคุณพ่อคุณแม่ ปริ้นท์ให้ลูกในบ้านฝึกคัดซ้ำได้ไม่อั้นตลอดชีพ" : "Single-household personal license — print unlimited practice copies."}
              </p>
              <ul className="space-y-2 text-sm text-slate-800 mb-6">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" /> ครบ 40 หน้าเต็ม (ก–ฮ 44 ตัว + A–Z + ตัวเลข 0–20)</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" /> ครบ 4 ไฟล์ PDF (TH/EN × สี COLOR + ขาว-ดำ BW)</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" /> แถมใบประกาศฯ + กระดานเขียนนิ้ว /edu/tr01 ฟรีตลอดชีพ</li>
              </ul>
            </div>
            <a
              href={getEduOrderLineUrl({ sku: "EDU-TR01", edition: "HOME", lang })}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-white font-extrabold text-sm sm:text-base shadow-sm transition"
            >
              <FaLine className="w-5 h-5" />
              {isTh ? "สั่งซื้อ Home Edition (59฿) ทาง LINE" : "Order Home Edition ($3.99) via LINE"}
            </a>
          </div>

          <div className="rounded-3xl bg-white border-2 border-sky-400 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-sky-100 text-sky-900 text-xs font-bold mb-3">
                🏫 CLASS EDITION (Classroom License)
              </span>
              <div className="text-4xl font-extrabold text-sky-700 mb-1">119 ฿ <span className="text-base font-bold text-slate-400">($6.99)</span></div>
              <p className="text-sm text-slate-600 mb-4">
                {isTh ? "สำหรับคุณครู 1 ท่าน ถ่ายเอกสารแจกนักเรียนทั้งห้องเรียนได้ไม่อั้น" : "Single-teacher classroom license — print/photocopy for your whole class."}
              </p>
              <ul className="space-y-2 text-sm text-slate-800 mb-6">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" /> สิทธิ์ถ่ายเอกสารแจกเด็ก 30–40 คน/ห้องไม่จำกัด</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" /> ครบ 4 ไฟล์ PDF (TH/EN × สี + ขาว-ดำประหยัดหมึก)</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" /> เปิดกระดานเขียนนิ้วขึ้นจอสอนหน้าห้องได้ฟรี 100%</li>
              </ul>
            </div>
            <a
              href={getEduOrderLineUrl({ sku: "EDU-TR01", edition: "CLASS", lang })}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-sm sm:text-base shadow-sm transition"
            >
              <FaLine className="w-5 h-5" />
              {isTh ? "สั่งซื้อ Class Edition (119฿) ทาง LINE" : "Order Class Edition ($6.99) via LINE"}
            </a>
          </div>
        </section>
      </div>

      {/* Lightbox Modal */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxSrc(null)}
        >
          <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              className="absolute -top-12 right-0 p-2 rounded-full bg-white text-slate-900 shadow"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={lightboxSrc} alt="Preview" className="w-full rounded-2xl shadow-2xl border-2 border-white" />
          </div>
        </div>
      )}
    </div>
  );
}
