"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileCheck2,
  Home,
  Layers,
  Megaphone,
  Music,
  Pause,
  Play,
  Radio,
  Sliders,
  Sparkles,
  Users,
  Volume2,
} from "lucide-react";
import {
  BPM_PRESETS,
  CLASSROOM_ANNOUNCEMENTS,
  CLASSROOM_ANNOUNCEMENTS_M4,
  COURSE_ROADMAP_20,
  COURSE_ROADMAP_20_M4,
  COURSE_SCORE_BREAKDOWN,
  COURSE_SCORE_BREAKDOWN_M4,
  SONG_FORM_LAB_URL,
  STUDY_SHEETS,
  STUDY_SHEETS_M4,
  YW_CLASSROOM_CONFIG,
  YW_M4_CONFIG,
  type GradeLevel,
  type StudySheetItem,
} from "@/data/ywMusicClassroom";

type ClassroomTab = "home" | "sheets" | "scores" | "lab";

const CHORD_FREQS: Record<string, { label: string; mood: string; notes: number[] }> = {
  C: { label: "C Major", mood: "สดใส • มั่นคง", notes: [261.63, 329.63, 392.0] },
  Am: { label: "A Minor", mood: "เศร้า • นุ่มลึก", notes: [220.0, 261.63, 329.63] },
  F: { label: "F Major", mood: "อบอุ่น • กว้าง", notes: [174.61, 220.0, 261.63] },
  G: { label: "G Major", mood: "มีพลัง • ส่งต่อ", notes: [196.0, 246.94, 293.66] },
};

export function YwClassroomClient() {
  const [isMounted, setIsMounted] = useState(false);
  const [grade, setGrade] = useState<GradeLevel>("m3");
  const [activeTab, setActiveTab] = useState<ClassroomTab>("home");
  const [sheetFilter, setSheetFilter] = useState<"ทั้งหมด" | StudySheetItem["type"]>("ทั้งหมด");
  const [expandedSheetId, setExpandedSheetId] = useState<string | null>("sheet-01");
  const [roadmapFilter, setRoadmapFilter] = useState<"all" | "unit1" | "unit2" | "unit3">("all");
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);
  const [showInlineLab, setShowInlineLab] = useState(false);

  // --- Music Lab: Live Web Audio Metronome & Chord Player ---
  const [bpm, setBpm] = useState(100);
  const [isMetronomeOn, setIsMetronomeOn] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const [activeChordKey, setActiveChordKey] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIsMounted(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const qGrade = params.get("grade")?.toLowerCase();
      if (qGrade === "m4" || qGrade === "4") {
        setGrade("m4");
        setExpandedSheetId("m4-sheet-01");
        return;
      }
      if (qGrade === "m3" || qGrade === "3") {
        setGrade("m3");
        setExpandedSheetId("sheet-01");
        return;
      }
      const saved = window.localStorage.getItem("yw_classroom_grade");
      if (saved === "m4") {
        setGrade("m4");
        setExpandedSheetId("m4-sheet-01");
      }
    } catch {
      // Ignore storage/URL errors
    }
  }, []);

  const handleSelectGrade = useCallback((nextGrade: GradeLevel) => {
    setGrade(nextGrade);
    setSheetFilter("ทั้งหมด");
    setRoadmapFilter("all");
    setExpandedSheetId(nextGrade === "m4" ? "m4-sheet-01" : "sheet-01");
    try {
      window.localStorage.setItem("yw_classroom_grade", nextGrade);
      const url = new URL(window.location.href);
      url.searchParams.set("grade", nextGrade);
      window.history.replaceState({}, "", url.toString());
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [activeTab, grade]);

  const getAudioCtx = useCallback(() => {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const playClickSound = useCallback(
    (isAccent: boolean) => {
      const ctx = getAudioCtx();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = isAccent ? 1200 : 820;
        gain.gain.setValueAtTime(isAccent ? 0.25 : 0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.065);
      } catch {
        // Ignore
      }
    },
    [getAudioCtx]
  );

  const playChord = useCallback(
    (chordKey: string) => {
      const chord = CHORD_FREQS[chordKey];
      const ctx = getAudioCtx();
      if (!chord || !ctx) return;
      setActiveChordKey(chordKey);
      const now = ctx.currentTime;
      chord.notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = now + idx * 0.035;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 1.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 1.15);
      });
      window.setTimeout(() => {
        setActiveChordKey((curr) => (curr === chordKey ? null : curr));
      }, 950);
    },
    [getAudioCtx]
  );

  useEffect(() => {
    if (!isMetronomeOn) {
      setActiveBeat(0);
      return;
    }
    let beatIndex = 0;
    const tick = () => {
      beatIndex = (beatIndex % 4) + 1;
      setActiveBeat(beatIndex);
      playClickSound(beatIndex === 1);
    };
    tick();
    const intervalMs = Math.round((60 / bpm) * 1000);
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [isMetronomeOn, bpm, playClickSound]);

  const isM4 = grade === "m4";
  const activeSheets = isM4 ? STUDY_SHEETS_M4 : STUDY_SHEETS;
  const activeRoadmap = isM4 ? COURSE_ROADMAP_20_M4 : COURSE_ROADMAP_20;
  const activeScoreBreakdown = isM4 ? COURSE_SCORE_BREAKDOWN_M4 : COURSE_SCORE_BREAKDOWN;
  const activeAnnouncements = isM4 ? CLASSROOM_ANNOUNCEMENTS_M4 : CLASSROOM_ANNOUNCEMENTS;
  const activeScoreUrl = isM4 ? YW_M4_CONFIG.scorePortalUrl : YW_CLASSROOM_CONFIG.scorePortalUrl;

  const filteredSheets =
    sheetFilter === "ทั้งหมด"
      ? activeSheets
      : activeSheets.filter((s) => s.type === sheetFilter);

  const filteredRoadmap =
    roadmapFilter === "all"
      ? activeRoadmap
      : activeRoadmap.filter((item) => item.unitGroup === roadmapFilter);

  const classroomShell = (
    <div
      ref={scrollContainerRef}
      className="fixed inset-0 z-[9999] h-[100dvh] w-full porcelain-bg font-prompt overflow-y-auto overflow-x-hidden"
    >
      {/* Top School Header Bar */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-[#DCEBFC] shadow-[0_6px_20px_-10px_rgba(0,116,224,0.18)]">
        <div className="twin-ring-ribbon" />
        <div className="max-w-3xl mx-auto px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-[#0074E0] via-white to-[#EF1018] shrink-0 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/kru_aon_profile.webp"
                alt={YW_CLASSROOM_CONFIG.teacherName}
                className="w-full h-full rounded-full object-cover object-top border border-white"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-[#0C448D] leading-tight truncate">
                {YW_CLASSROOM_CONFIG.brandTitle}
              </h1>
              <p className="text-[11px] text-slate-500 truncate">
                {YW_CLASSROOM_CONFIG.schoolName} • {YW_CLASSROOM_CONFIG.termLabel}
              </p>
            </div>
          </div>

          {isM4 ? (
            <a
              href={YW_M4_CONFIG.warRoomUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-porcelain-blue shrink-0 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>War Room</span>
            </a>
          ) : (
            <Link
              href="/exam"
              className="btn-porcelain-blue shrink-0 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>เข้าห้องสอบ</span>
            </Link>
          )}
        </div>

        {/* Sticky Grade Switcher (ม.3 ศ23102 | ม.4 ศ31102) */}
        <div className="max-w-3xl mx-auto px-3.5 sm:px-5 pb-2.5">
          <div
            role="tablist"
            aria-label="เลือกระดับชั้นเรียน"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F1F6FD] border border-[#DCEBFC]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isM4}
              onClick={() => handleSelectGrade("m3")}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                !isM4
                  ? "bg-gradient-to-r from-[#0074E0] to-[#0C448D] text-white shadow-xs"
                  : "text-[#0C448D] hover:bg-white/80"
              }`}
            >
              <span>ชั้น ม.3</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  !isM4 ? "bg-white/20 text-white" : "bg-[#DCEBFC]/70 text-[#0074E0]"
                }`}
              >
                ศ23102
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isM4}
              onClick={() => handleSelectGrade("m4")}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                isM4
                  ? "bg-gradient-to-r from-[#EF1018] to-[#C92026] text-white shadow-xs"
                  : "text-[#0C448D] hover:bg-white/80"
              }`}
            >
              <span>ชั้น ม.4</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  isM4 ? "bg-white/20 text-white" : "bg-red-100 text-[#D3151D]"
                }`}
              >
                ศ31102
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-3xl mx-auto px-3 sm:px-5 pt-4 pb-28 space-y-4">
        {/* ================================================================= */}
        {/* TAB 1: HOME (Porcelain Twin-Ring Modern Classroom Hero + Bento)    */}
        {/* ================================================================= */}
        {activeTab === "home" && (
          <>
            {/* WOW Hero Showcase Card */}
            <section className="porcelain-card">
              <div className="twin-ring-ribbon" />

              {/* Subtle Decorative Musical Staff + Profile Crest Watermark */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute -right-4 top-6 opacity-[0.06]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/kru_aon_profile.webp"
                  alt=""
                  className="w-40 h-40 rounded-full object-cover object-top grayscale ring-4 ring-[#0074E0]/25"
                />
              </div>

              <div className="relative z-10 p-5 sm:p-6 space-y-4">
                {/* Top School Identity + Live Animated Equalizer */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F6F9FE] border border-[#DCEBFC]">
                    <div className="flex items-end gap-[2.5px] h-3.5" aria-hidden="true">
                      <span className="eq-bar h-full bg-[#0074E0]" />
                      <span className="eq-bar h-3/4 bg-[#0074E0]" />
                      <span className="eq-bar h-full bg-[#0C448D]" />
                      <span className="eq-bar h-2/3 bg-[#EF1018]" />
                      <span className="eq-bar h-full bg-[#EF1018]" />
                    </div>
                    <span className="text-[11px] font-bold text-[#0C448D]">
                      {YW_CLASSROOM_CONFIG.schoolName} •{" "}
                      {isM4 ? YW_M4_CONFIG.code : YW_CLASSROOM_CONFIG.activeExam.code}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-[#D3151D] text-[11px] font-bold">
                    <span className="w-2 h-2 rounded-full bg-[#EF1018] animate-pulse" />
                    <span>{isM4 ? YW_M4_CONFIG.roomsLabel : "ห้องเรียนออนไลน์"}</span>
                  </span>
                </div>

                {/* Headline + Portrait Row */}
                <div className="flex items-center gap-3.5">
                  <div className="relative shrink-0">
                    <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full p-[3px] bg-gradient-to-tr from-[#0074E0] via-white to-[#EF1018] shadow-[0_8px_22px_-6px_rgba(0,116,224,0.4)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/kru_aon_profile.webp"
                        alt={YW_CLASSROOM_CONFIG.teacherName}
                        className="w-full h-full rounded-full object-cover object-top border-2 border-white"
                      />
                    </div>
                    <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#0074E0] to-[#0C448D] text-white text-[9px] font-bold border-2 border-white shadow-xs">
                      ญ.ว.
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#0074E0]">
                      {YW_CLASSROOM_CONFIG.department}
                    </p>
                    <h2 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight">
                      {isM4 ? YW_M4_CONFIG.title : YW_CLASSROOM_CONFIG.activeExam.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {YW_CLASSROOM_CONFIG.teacherName} • {YW_CLASSROOM_CONFIG.termLabel}
                    </p>
                  </div>
                </div>

                {/* 3 Crisp Stat Pills */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] px-2.5 py-2 text-center">
                    <p className="text-sm sm:text-base font-bold text-[#0074E0]">
                      {isM4 ? "War Room" : "OMR 2B"}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {isM4 ? "ลงชื่อ & วางแผน 5 ฝ่าย" : "สอบย่อย • กลางภาค"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] px-2.5 py-2 text-center">
                    <p className="text-sm sm:text-base font-bold text-[#0C448D]">
                      {isM4 ? "50 : 50" : "5 เล่ม"}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {isM4 ? "แผน+สอบ : แสดงสด" : "ชีตสรุปลายมือ PDF"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-red-50/70 border border-red-200 px-2.5 py-2 text-center">
                    <p className="text-sm sm:text-base font-bold text-[#EF1018]">20 คาบ</p>
                    <p className="text-[10px] text-slate-600">แผนเรียนทั้งเทอม</p>
                  </div>
                </div>

                {/* Primary CTAs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {isM4 ? (
                    <a
                      href={YW_M4_CONFIG.warRoomUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-porcelain-blue w-full py-3.5 px-5 rounded-2xl font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2"
                    >
                      <Users className="w-5 h-5 shrink-0" />
                      <span>เข้า Concert War Room ม.4</span>
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </a>
                  ) : (
                    <Link
                      href={YW_CLASSROOM_CONFIG.activeExam.href}
                      className="btn-porcelain-blue w-full py-3.5 px-5 rounded-2xl font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2"
                    >
                      <FileCheck2 className="w-5 h-5 shrink-0" />
                      <span>เข้าห้องสอบออนไลน์ (OMR 2B)</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  )}

                  {activeScoreUrl && (
                    <a
                      href={activeScoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-5 rounded-2xl font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#EF1018] to-[#D3151D] text-white shadow-[0_8px_20px_-6px_rgba(239,16,24,0.45)] hover:brightness-105 active:scale-[0.99] transition"
                    >
                      <Award className="w-5 h-5 shrink-0" />
                      <span>{isM4 ? "ตรวจเช็กคะแนน ม.4" : "ตรวจเช็กคะแนน"}</span>
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </a>
                  )}
                </div>
              </div>
            </section>

            {/* 4 Modern Bento Classroom Module Cards */}
            <section className="grid grid-cols-2 gap-3">
              {isM4 ? (
                <a
                  href={YW_M4_CONFIG.warRoomUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="porcelain-card porcelain-bento p-4 flex flex-col justify-between gap-3 group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0074E0] to-[#0C448D] text-white flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(0,116,224,0.45)]">
                      <Users className="w-5 h-5" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-[#D3151D] text-[10px] font-bold">
                      5 ฝ่าย
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0C448D] group-hover:text-[#0074E0]">
                      Concert War Room
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      ลงชื่อเลือกตำแหน่ง & วางแผนคอนเสิร์ตประจำห้อง
                    </p>
                  </div>
                </a>
              ) : (
                <Link
                  href="/exam"
                  className="porcelain-card porcelain-bento p-4 flex flex-col justify-between gap-3 group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0074E0] to-[#0C448D] text-white flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(0,116,224,0.45)]">
                      <FileCheck2 className="w-5 h-5" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-[#D3151D] text-[10px] font-bold">
                      OMR 2B
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0C448D] group-hover:text-[#0074E0]">
                      ห้องสอบออนไลน์
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      สอบย่อยรายเรื่อง • สอบกลางภาค • ปลายภาค
                    </p>
                  </div>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setActiveTab("sheets")}
                className="porcelain-card porcelain-bento p-4 text-left flex flex-col justify-between gap-3 group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] border border-[#DCEBFC] text-[#0074E0] flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] border border-[#DCEBFC] text-[#0074E0] text-[10px] font-bold">
                    {isM4 ? `${STUDY_SHEETS_M4.length} PDF` : "5 PDF"}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0C448D] group-hover:text-[#0074E0]">
                    {isM4 ? "คู่มือ & ชีตเรียน" : "ชีตสรุปลายมือ"}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    {isM4
                      ? "คู่มือ 5 ฝ่ายคอนเสิร์ต & ชีตทฤษฎีพื้นฐาน"
                      : "เปิดอ่าน & ดาวน์โหลดชีตติวครบ 5 เรื่อง"}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("scores")}
                className="porcelain-card porcelain-bento p-4 text-left flex flex-col justify-between gap-3 group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#EF1018] to-[#D3151D] text-white flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(239,16,24,0.38)]">
                    <Award className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#F6F9FE] border border-[#DCEBFC] text-[#0C448D] text-[10px] font-bold">
                    {isM4 ? "PDPA ม.4" : "DATA1"}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0C448D] group-hover:text-[#D3151D]">
                    {isM4 ? "เช็กคะแนน ม.4" : "เช็กคะแนน & งานค้าง"}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    {isM4
                      ? "เช็กคะแนนวางแผน • กลางภาค • สิทธิ์สอบแก้"
                      : "ตรวจสอบคะแนนเก็บด้วยรหัสนักเรียน 5 หลัก"}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("lab")}
                className="porcelain-card porcelain-bento p-4 text-left flex flex-col justify-between gap-3 group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] text-[#0C448D] flex items-center justify-center">
                    <Music className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] border border-[#DCEBFC] text-[#0074E0] text-[10px] font-bold">
                    Lab V2
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0C448D] group-hover:text-[#0074E0]">
                    ห้องฝึกดนตรี
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    Song Form Lab V2 • BPM & คอร์ด
                  </p>
                </div>
              </button>
            </section>

            {/* Announcements */}
            <section className="porcelain-card">
              <div className="twin-ring-ribbon" />
              <div className="p-4 sm:p-5 space-y-3">
                <h2 className="text-sm font-bold text-[#0C448D] flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-[#EF1018]" />
                  <span>ประกาศจากครูผู้สอน ({YW_CLASSROOM_CONFIG.teacherName})</span>
                </h2>

                <div className="space-y-2.5">
                  {activeAnnouncements.map((ann) => (
                    <div
                      key={ann.id}
                      className={`rounded-2xl border p-3.5 space-y-1 ${
                        ann.tone === "red"
                          ? "bg-red-50/70 border-red-200"
                          : "bg-[#F6F9FE] border-[#DCEBFC]"
                      }`}
                    >
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          ann.tone === "red"
                            ? "bg-[#EF1018] text-white"
                            : "bg-[#0074E0] text-white"
                        }`}
                      >
                        {ann.tag}
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-slate-900">{ann.title}</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{ann.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            {/* 20-Week Course Syllabus Roadmap (Collapsible) */}
            <section className="porcelain-card">
              <div className="twin-ring-ribbon" />
              <div className="p-4 sm:p-5 space-y-3.5">
                <button
                  type="button"
                  onClick={() => setIsRoadmapOpen((v) => !v)}
                  aria-expanded={isRoadmapOpen}
                  className="w-full text-left flex items-center justify-between gap-2"
                >
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-[#0C448D] flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-[#0074E0] shrink-0" />
                      <span>Roadmap แผนการเรียน 20 คาบ (Course Syllabus)</span>
                    </h2>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                      {isM4
                        ? "สัดส่วนคะแนน 50 : 50 (วางแผน/กลางภาค 50 : แสดงสด 50) • 0.5 หน่วยกิต"
                        : "สัดส่วนคะแนน 60 : 20 : 20 (รวม 100 คะแนน) • น้ำหนัก 0.5 หน่วยกิต"}
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F6F9FE] border border-[#DCEBFC] text-[#0074E0] text-xs font-bold">
                    <span>{isRoadmapOpen ? "ยุบเก็บ" : "ดู 20 คาบ"}</span>
                    {isRoadmapOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>

                {/* Score Ratio 4-Box Summary (Always visible — compact & useful) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {activeScoreBreakdown.map((box) => (
                    <div
                      key={box.label}
                      className={`rounded-2xl border p-2.5 text-center ${
                        box.tone === "red"
                          ? "bg-red-50/70 border-red-200"
                          : "bg-[#F6F9FE] border-[#DCEBFC]"
                      }`}
                    >
                      <p className="text-[10px] font-semibold text-slate-500">{box.label}</p>
                      <p
                        className={`text-base sm:text-lg font-bold ${
                          box.tone === "red" ? "text-[#EF1018]" : "text-[#0074E0]"
                        }`}
                      >
                        {box.points} คะแนน
                      </p>
                      <p className="text-[10px] text-slate-500 leading-tight">{box.detail}</p>
                    </div>
                  ))}
                </div>

                {/* Expandable 20-Week Timeline */}
                {isRoadmapOpen && (
                  <div className="space-y-3 pt-1 border-t border-[#DCEBFC]">
                    {/* Unit Filter Pills */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-2">
                      {(isM4
                        ? ([
                            { id: "all", label: "ครบ 20 คาบ" },
                            { id: "unit1", label: "ครึ่งแรก (คาบ 1–10)" },
                            { id: "unit2", label: "เตรียมคอนเสิร์ต (คาบ 11–15)" },
                            { id: "unit3", label: "ซ้อมใหญ่ & แสดงสด (คาบ 16–20)" },
                          ] as const)
                        : ([
                            { id: "all", label: "ครบ 20 คาบ" },
                            { id: "unit1", label: "หน่วย 1 (คาบ 1–10)" },
                            { id: "unit2", label: "หน่วย 2 (คาบ 11–15)" },
                            { id: "unit3", label: "หน่วย 3 (คาบ 16–20)" },
                          ] as const)
                      ).map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => setRoadmapFilter(u.id)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                            roadmapFilter === u.id
                              ? "btn-porcelain-blue"
                              : "bg-[#F6F9FE] border border-[#DCEBFC] text-[#0C448D] hover:bg-[#EFF6FF]"
                          }`}
                        >
                          {u.label}
                        </button>
                      ))}
                    </div>

                    {/* 20-Week Timeline List */}
                    <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                      {filteredRoadmap.map((item) => (
                        <div
                          key={item.week}
                          className={`rounded-2xl border p-3 flex items-start gap-3 ${
                            item.isExam
                              ? "bg-red-50/70 border-red-200"
                              : item.isScoreTask
                              ? "bg-[#EFF6FF]/80 border-[#0074E0]/35"
                              : "bg-white/85 border-[#DCEBFC]"
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl shrink-0 flex flex-col items-center justify-center font-bold leading-none ${
                              item.isExam
                                ? "bg-gradient-to-br from-[#EF1018] to-[#D3151D] text-white"
                                : "bg-gradient-to-br from-[#0074E0] to-[#0C448D] text-white"
                            }`}
                          >
                            <span className="text-[9px] opacity-85">คาบ</span>
                            <span className="text-sm">{String(item.week).padStart(2, "0")}</span>
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-bold text-[#0C448D]">
                                {item.unitLabel}
                              </span>
                              <span className="text-[10px] text-slate-400">• {item.indicator}</span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  item.isExam
                                    ? "bg-[#EF1018] text-white"
                                    : item.isScoreTask
                                    ? "bg-[#0074E0] text-white"
                                    : "bg-[#F6F9FE] border border-[#DCEBFC] text-slate-600"
                                }`}
                              >
                                {item.taskLabel}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
                              {item.title}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* ================================================================= */}
        {/* TAB 2: SHEETS (ดาวน์โหลดชีตสรุป & ใบงานเรียน)                      */}
        {/* ================================================================= */}
        {activeTab === "sheets" && (
          <section className="space-y-4">
            <div className="porcelain-card">
              <div className="twin-ring-ribbon" />
              <div className="p-4 sm:p-5 space-y-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#0C448D] flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#0074E0]" />
                    <span>คลังชีตสรุป & ใบงานวิชาดนตรี</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    กดเปิดอ่านสรุปด่วนก่อนเข้าสอบ หรือดาวน์โหลดไฟล์ PDF เก็บไว้อ่านในเครื่องได้เลย
                  </p>
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(isM4
                    ? (["ทั้งหมด", "คู่มือคอนเสิร์ต", "ชีตสรุปกลางภาค"] as const)
                    : (["ทั้งหมด", "ชีตสรุปกลางภาค", "ชีตปฏิบัติ", "เตรียมสอบปลายภาค"] as const)
                  ).map((tab) => {
                    const isActive = sheetFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setSheetFilter(tab)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                          isActive
                            ? "btn-porcelain-blue"
                            : "bg-[#F6F9FE] border border-[#DCEBFC] text-[#0C448D] hover:bg-[#EFF6FF]"
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {filteredSheets.map((sheet) => {
                const isOpen = expandedSheetId === sheet.id;
                const hasRealFile = sheet.downloadUrl && sheet.downloadUrl !== "#";
                return (
                  <article key={sheet.id} className="porcelain-card p-4 sm:p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              sheet.isMidtermFocus
                                ? "bg-red-50 border-red-200 text-[#D3151D]"
                                : "bg-[#EFF6FF] border-[#DCEBFC] text-[#0074E0]"
                            }`}
                          >
                            {sheet.type === "คู่มือคอนเสิร์ต"
                              ? "คู่มือหลัก ม.4"
                              : sheet.isMidtermFocus
                              ? "ออกสอบกลางภาค"
                              : sheet.type}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500">
                            {sheet.unit} • {sheet.sizeLabel}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900">
                          {sheet.title}
                        </h3>
                        <p className="text-xs text-slate-600">{sheet.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                      {hasRealFile && (
                        <>
                          <a
                            href={sheet.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-porcelain-blue px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>เปิดอ่าน PDF</span>
                          </a>
                          <a
                            href={sheet.downloadUrl}
                            download={sheet.downloadFilename}
                            className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F6F9FE] border border-[#DCEBFC] text-[#0C448D] text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5 text-[#0074E0]" />
                            <span>ดาวน์โหลด</span>
                          </a>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => setExpandedSheetId(isOpen ? null : sheet.id)}
                        className="px-3 py-2 rounded-xl bg-[#F6F9FE] hover:bg-[#EFF6FF] border border-[#DCEBFC] text-[#0C448D] text-xs font-bold inline-flex items-center gap-1"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#0074E0]" />
                        <span>{isOpen ? "ซ่อนสรุปย่อ" : "สรุปย่อ"}</span>
                        {isOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {isOpen && (
                      <ul className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] p-3.5 space-y-1.5 text-xs text-slate-700 leading-relaxed list-disc pl-6">
                        {sheet.quickSummary.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* TAB 3: SCORES (ตรวจสอบคะแนน & งานค้างด้วยตนเอง)                   */}
        {/* ================================================================= */}
        {activeTab === "scores" && (
          <section className="porcelain-card">
            <div className="twin-ring-ribbon" />
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 text-[#EF1018] flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#0C448D]">
                    {isM4
                      ? "ระบบตรวจสอบคะแนนส่วนตัว ม.4 (ศ31102)"
                      : "ระบบตรวจสอบคะแนน & งานค้างด้วยตนเอง"}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    {isM4
                      ? "เชื่อมต่อสมุดคะแนนกลาง Gradebook 100 คะแนน (ม.4/6 – ม.4/10) • มาตรฐาน PDPA 100%"
                      : "เชื่อมต่อสมุดคะแนนกลาง (DATA1 • Y.W. Band Life) โรงเรียนหาดใหญ่วิทยาลัย"}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] p-4 space-y-2 text-xs text-slate-700">
                <p className="font-bold text-[#0C448D]">📌 ขั้นตอนตรวจสอบคะแนนของตนเอง:</p>
                <ol className="list-decimal pl-4 space-y-1 leading-relaxed">
                  <li>เตรียม <b>รหัสนักเรียน 5 หลัก</b> และเบอร์โทรศัพท์ที่ลงทะเบียนไว้กับโรงเรียน</li>
                  {isM4 ? (
                    <>
                      <li>ตรวจสอบคะแนนครบ 4 ส่วน: วางแผน War Room (30) • กลางภาค (20) • แสดงสดรายฝ่าย (30) • ภาพรวมห้อง (20)</li>
                      <li>ดูสิทธิ์การปรับพัฒนาคะแนนสอบกลางภาคตามเกณฑ์ ญ.ว. (เพดาน 60% / 70% / 80%) ได้ทันทีในหน้าเดียว</li>
                    </>
                  ) : (
                    <>
                      <li>ตรวจสอบสถานะการส่งงานครบ 15 คาบ และคะแนนสอบกลางภาค/ปลายภาค</li>
                      <li>หากพบงานค้าง สามารถตามส่งและตรวจสอบสถานะอัปเดตได้ทันที</li>
                    </>
                  )}
                </ol>
              </div>

              {activeScoreUrl ? (
                <a
                  href={activeScoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-porcelain-blue w-full py-3.5 px-5 rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>
                    {isM4
                      ? "เปิดระบบตรวจคะแนน ม.4 (ศ31102)"
                      : "เปิดระบบตรวจคะแนน (Y.W. Band Life)"}
                  </span>
                </a>
              ) : (
                <div className="rounded-2xl bg-red-50/75 border border-red-200 p-4 text-xs text-[#D3151D] space-y-1">
                  <p className="font-bold">🔗 รอเชื่อมต่อลิงก์ระบบประกาศคะแนน (Y.W. Band Life)</p>
                  <p className="text-slate-700">
                    ครูอ้นสามารถนำ URL เว็บแอปประกาศคะแนนเดิมมาใส่ที่{" "}
                    <code className="px-1.5 py-0.5 rounded bg-white border border-red-200 font-mono text-[11px]">
                      scorePortalUrl
                    </code>{" "}
                    ในไฟล์ <code className="font-mono text-[11px]">ywMusicClassroom.ts</code>{" "}
                    เพื่อให้ปุ่มนี้เปิดเข้าระบบตรวจคะแนนได้ทันทีครับ
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* TAB 4: MUSIC LAB (Song Form Lab V2 + BPM + Harmony Ear-Trainer)    */}
        {/* ================================================================= */}
        {activeTab === "lab" && (
          <section className="space-y-4">
            {/* Hero Interactive Media: Song Form Lab V2 */}
            <div className="porcelain-card">
              <div className="twin-ring-ribbon" />
              <div className="p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 border border-red-200 text-[#D3151D] text-[10px] font-bold">
                      สื่อ Interactive • หน่วยที่ 1 โครงสร้างบทเพลง
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-[#0C448D] flex items-center gap-2">
                      <Layers className="w-5 h-5 text-[#0074E0]" />
                      <span>Song Form Lab V2 — สื่อสาธิตโครงสร้างบทเพลง</span>
                    </h2>
                    <p className="text-xs text-slate-600">
                      ทดลองกดดูและฟังโครงสร้างท่อนเพลง Intro • Verse • Pre-Chorus • Chorus • Bridge • Outro และกราฟพลังงาน Energy Curve
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <a
                    href={SONG_FORM_LAB_URL}
                    className="btn-porcelain-blue px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>เปิด Song Form Lab V2 (เต็มจอ)</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setShowInlineLab((v) => !v)}
                    className="px-4 py-2.5 rounded-2xl bg-[#F6F9FE] hover:bg-[#EFF6FF] border border-[#DCEBFC] text-[#0C448D] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <Play className="w-4 h-4 text-[#0074E0]" />
                    <span>{showInlineLab ? "ซ่อนหน้าต่างสื่อ" : "เปิดเล่นในหน้านี้"}</span>
                  </button>
                </div>

                {showInlineLab && (
                  <div className="rounded-2xl overflow-hidden border border-[#DCEBFC] bg-white shadow-inner">
                    <iframe
                      src={SONG_FORM_LAB_URL}
                      title="Song Form Lab V2 — สื่อสาธิตโครงสร้างบทเพลง"
                      className="w-full h-[540px] border-0"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Interactive BPM Metronome */}
            <div className="porcelain-card">
              <div className="twin-ring-ribbon" />
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#0C448D] flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-[#0074E0]" />
                      <span>เครื่องฝึกฟังความเร็ว (Tempo / BPM)</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      เทียบความเร็ว Ballad 70 BPM กับ EDM 128 BPM ได้ทันที
                    </p>
                  </div>
                  <span className="text-xl font-bold text-[#0074E0] tabular-nums">{bpm} BPM</span>
                </div>

                {/* 4-Beat Visual Pulse */}
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((beat) => {
                    const isLit = isMetronomeOn && activeBeat === beat;
                    return (
                      <div
                        key={beat}
                        className={`h-11 rounded-2xl flex items-center justify-center font-bold text-sm border transition ${
                          isLit
                            ? beat === 1
                              ? "bg-[#EF1018] border-[#D3151D] text-white scale-105 shadow-md"
                              : "bg-[#0074E0] border-[#0C448D] text-white scale-105 shadow-md"
                            : "bg-[#F6F9FE] border-[#DCEBFC] text-slate-400"
                        }`}
                      >
                        {beat}
                      </div>
                    );
                  })}
                </div>

                {/* Slider + Presets */}
                <input
                  type="range"
                  min={55}
                  max={150}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  aria-label="ปรับความเร็ว BPM"
                  className="w-full accent-[#0074E0]"
                />

                <div className="grid grid-cols-3 gap-2">
                  {BPM_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setBpm(p.bpm)}
                      className={`p-2 rounded-xl border text-center transition ${
                        bpm === p.bpm
                          ? "bg-[#EFF6FF] border-[#0074E0] text-[#0C448D]"
                          : "bg-white border-[#DCEBFC] text-slate-600 hover:bg-[#F6F9FE]"
                      }`}
                    >
                      <p className="text-xs font-bold">
                        {p.label} ({p.bpm})
                      </p>
                      <p className="text-[10px] text-slate-500">{p.note}</p>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsMetronomeOn((v) => !v)}
                  className={`${
                    isMetronomeOn ? "btn-porcelain-red" : "btn-porcelain-blue"
                  } w-full py-3 rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-2`}
                >
                  {isMetronomeOn ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>หยุดเมโทรนอม</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>เริ่มเคาะจังหวะ ({bpm} BPM)</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Interactive Harmony Chord Ear-Trainer */}
            <div className="porcelain-card">
              <div className="twin-ring-ribbon" />
              <div className="p-5 space-y-3.5">
                <div>
                  <h2 className="text-base font-bold text-[#0C448D] flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-[#0074E0]" />
                    <span>ฝึกฟังสีสันเสียงประสาน (Harmony: Major vs Minor)</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    แตะเพื่อฟังความต่างของอารมณ์คอร์ด Major (สดใส) และ Minor (เศร้า/นุ่มลึก)
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {Object.entries(CHORD_FREQS).map(([key, chord]) => {
                    const isPlaying = activeChordKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => playChord(key)}
                        className={`p-3.5 rounded-2xl border-2 text-left transition ${
                          isPlaying
                            ? "border-[#0074E0] bg-[#EFF6FF] scale-[0.98]"
                            : "border-[#DCEBFC] bg-white hover:bg-[#F6F9FE]"
                        }`}
                      >
                        <p className="text-sm font-bold text-[#0C448D]">{chord.label}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{chord.mood}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* BOTTOM FLOATING DOCK (Porcelain Twin-Ring Glass Dock) */}
      <nav
        aria-label="เมนูหลักห้องเรียนดนตรี ญ.ว."
        className="fixed bottom-4 inset-x-3 z-30 max-w-md mx-auto porcelain-dock p-1.5"
      >
        <div className="grid grid-cols-4 gap-1">
          {(
            [
              { id: "home", label: "หน้าหลัก", icon: Home },
              { id: "sheets", label: "ชีตเรียน", icon: BookOpen },
              { id: "scores", label: "เช็กคะแนน", icon: Award },
              { id: "lab", label: "ห้องฝึก", icon: Music },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition ${
                  isActive
                    ? "btn-porcelain-blue"
                    : "text-slate-600 hover:bg-[#F6F9FE] hover:text-[#0074E0]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );

  return isMounted ? createPortal(classroomShell, document.body) : classroomShell;
}
