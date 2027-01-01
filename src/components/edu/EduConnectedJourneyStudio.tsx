"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Music,
  BookOpen,
  FileText,
  Mic2,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  Download,
  HeartHandshake,
  ArrowRight,
  Volume2,
} from "lucide-react";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import { KIDS_PLAYLIST_TRACKS } from "@/data/kidsPlaylistData";
import { ZeroBandwidthWaveformPlayer } from "@/components/audio/ZeroBandwidthWaveformPlayer";

function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

/**
 * Psychological 3-Step Multisensory Learning Funnel for /edu:
 * Step 1: Listen to Real 35s Hook (+ Karaoke info)
 * Step 2: Paired Bilingual Storybook lights up & opens
 * Step 3: Paired Parent-Child Freebie PDF pops open for instant download / full set view
 */
export function EduConnectedJourneyStudio() {
  const { lang, t } = useSiteLang();

  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(35);

  // Psychological progression state: 1 = Listening, 2 = Story Revealed, 3 = PDF Unlocked
  const [unlockedStep, setUnlockedStep] = useState<1 | 2 | 3>(1);
  const [storyPulseKey, setStoryPulseKey] = useState(0);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const pdfCardRef = useRef<HTMLDivElement | null>(null);
  const currentTrack = KIDS_PLAYLIST_TRACKS[currentTrackIdx];

  // Zero-Bandwidth: Do NOT assign audio src on mount — only load when user presses Play or seeks
  useEffect(() => {
    const el = audioElRef.current;
    return () => {
      if (el) {
        el.pause();
      }
    };
  }, []);

  const playTrackAtIndex = (index: number) => {
    const safeIdx =
      ((index % KIDS_PLAYLIST_TRACKS.length) + KIDS_PLAYLIST_TRACKS.length) %
      KIDS_PLAYLIST_TRACKS.length;
    const targetTrack = KIDS_PLAYLIST_TRACKS[safeIdx];
    setCurrentTrackIdx(safeIdx);
    setAudioCurrentTime(0);
    setUnlockedStep((prev) => (prev < 2 ? 2 : prev));
    setStoryPulseKey((k) => k + 1);

    const el = audioElRef.current;
    if (!el) return;

    const currentSrcAttr = el.getAttribute("src");
    if (currentSrcAttr !== targetTrack.audioSrc) {
      el.pause();
      el.setAttribute("src", targetTrack.audioSrc);
    }
    el.currentTime = 0;

    const playPromise = el.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setIsPlayingAudio(true))
        .catch(() => {
          const onReady = () => {
            el.removeEventListener("canplay", onReady);
            el.play()
              .then(() => setIsPlayingAudio(true))
              .catch(() => setIsPlayingAudio(false));
          };
          el.addEventListener("canplay", onReady, { once: true });
        });
    }
  };

  const handleToggleAudio = () => {
    const el = audioElRef.current;
    if (!el) return;

    if (!el.paused) {
      el.pause();
      setIsPlayingAudio(false);
    } else {
      if (!el.getAttribute("src")) {
        el.setAttribute("src", currentTrack.audioSrc);
      }
      setUnlockedStep((prev) => (prev < 2 ? 2 : prev));
      setStoryPulseKey((k) => k + 1);
      el.play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => setIsPlayingAudio(false));
    }
  };

  const handleSelectTrackRow = (index: number) => {
    if (index === currentTrackIdx) {
      handleToggleAudio();
    } else {
      playTrackAtIndex(index);
    }
  };

  const handleSeekByRatio = (ratio: number) => {
    const el = audioElRef.current;
    if (!el) return;
    if (!el.getAttribute("src")) {
      el.setAttribute("src", currentTrack.audioSrc);
      el.load();
    }
    const targetDuration = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : audioDuration;
    const nextTime = Math.max(0, Math.min(targetDuration, ratio * targetDuration));
    if (Number.isFinite(nextTime)) {
      el.currentTime = nextTime;
      setAudioCurrentTime(nextTime);
    }
    setUnlockedStep((prev) => (prev < 2 ? 2 : prev));
    if (el.paused) {
      el.play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => {});
    }
  };

  const handleRevealPdfStep = () => {
    setUnlockedStep(3);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setTimeout(() => {
        pdfCardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 80);
    }
  };

  const audioProgressPercent =
    audioDuration > 0
      ? Math.min(100, Math.round((audioCurrentTime / audioDuration) * 100))
      : 0;

  const freebiePdfHref =
    lang === "en"
      ? currentTrack.companionFreebiePdfEn
      : currentTrack.companionFreebiePdfTh;

  return (
    <section
      id="kids-playlist"
      className="rounded-3xl border border-amber-200/90 bg-gradient-to-br from-[#FFFDF7] via-white to-[#F0FDFA]/60 p-5 sm:p-8 shadow-[0_14px_38px_-10px_rgba(180,83,9,0.10)] space-y-6 scroll-mt-24"
    >
      <audio
        ref={audioElRef}
        preload="none"
        onPlay={() => setIsPlayingAudio(true)}
        onPause={() => setIsPlayingAudio(false)}
        onTimeUpdate={(e) => setAudioCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) {
            setAudioDuration(e.currentTarget.duration);
          }
        }}
        onEnded={() => playTrackAtIndex(currentTrackIdx + 1)}
      />

      {/* Header + Psychological Hook */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 border border-amber-300 px-3 py-1 text-[11px] font-extrabold text-amber-950">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            <span>
              {t(
                "3-STEP MULTISENSORY LEARNING • ออกแบบตามหลักจิตวิทยาเด็กปฐมวัย",
                "3-STEP MULTISENSORY LEARNING • EARLY CHILDHOOD PSYCHOLOGY"
              )}
            </span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight leading-snug">
            {t(
              "1 เรื่อง เชื่อมครบ 3 ขา: ฟังเพลง → เปิดนิทาน → ทำชีต PDF คู่พ่อแม่",
              "1 Theme, 3 Connected Pillars: Song → Bilingual Story → PDF Kit"
            )}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            {t(
              "ลองกดเล่นตามลำดับ 1 → 2 → 3 ด้านล่างได้เลยครับ เมื่อกดฟังเพลง นิทาน 2 ภาษาเรื่องเดียวกันจะเด้งขึ้นมา และเมื่อคลิกนิทาน ชีต PDF ตัวอย่าง 5 หน้าจะโผล่ให้โหลดไปลองทำกับลูกทันที",
              "Try the 1 → 2 → 3 flow below: play any song to reveal its matching bilingual storybook, then click the story to unlock the real 5-page parent-child PDF sample."
            )}
          </p>
        </div>

        {/* 3-Step Interactive Progress Stepper */}
        <div className="flex items-center gap-1.5 sm:gap-2 self-start lg:self-end rounded-2xl border border-amber-200/80 bg-white px-3 py-2 shadow-2xs">
          <button
            type="button"
            onClick={() => setUnlockedStep(1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F0FDFA] px-2.5 py-1.5 text-[11.5px] font-bold text-[#0F766E] cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{t("1. ฟังเพลง", "1. Song")}</span>
          </button>
          <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <button
            type="button"
            onClick={() => setUnlockedStep((prev) => (prev < 2 ? 2 : prev))}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
              unlockedStep >= 2
                ? "bg-[#FEF3C7] text-[#92400E]"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {unlockedStep >= 2 ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <BookOpen className="h-3.5 w-3.5" />
            )}
            <span>{t("2. นิทาน", "2. Story")}</span>
          </button>
          <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <button
            type="button"
            onClick={handleRevealPdfStep}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
              unlockedStep >= 3
                ? "bg-[#FCE7F3] text-[#9D174D]"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {unlockedStep >= 3 ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <FileText className="h-3.5 w-3.5" />
            )}
            <span>{t("3. ชีต PDF", "3. PDF")}</span>
          </button>
        </div>
      </div>

      {/* ============================================================
          3-COLUMN CONNECTED LEARNING STAGE
      ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* --------------------------------------------------------
            STEP 1: REAL KIDS SONGS PLAYLIST + KARAOKE INFO
        -------------------------------------------------------- */}
        <div className="lg:col-span-4 rounded-3xl border-2 border-[#99F6E4] bg-white p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-3.5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0FDFA] border border-[#99F6E4] px-2.5 py-1 text-[11px] font-extrabold text-[#0F766E]">
                <Volume2 className="h-3.5 w-3.5" />
                <span>{t("ขั้นที่ 1 • ฟังท่อนฮุค 35 วิ", "STEP 1 • 35s HOOK")}</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10.5px] font-bold text-[#92400E]">
                <Mic2 className="h-3 w-3" />
                <span>{t("มีคาราโอเกะ", "+ Karaoke")}</span>
              </span>
            </div>

            {/* Now Playing Compact Deck */}
            <div className="rounded-2xl border border-[#CCFBF1] bg-gradient-to-br from-[#F0FDFA] via-[#FFFDF7] to-[#FFF7ED] p-3">
              <div className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-sm">
                  <img
                    src={currentTrack.cover}
                    alt={t(currentTrack.titleTh, currentTrack.titleEn)}
                    className="h-full w-full object-cover"
                  />
                  {isPlayingAudio && (
                    <span className="absolute right-1 bottom-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#0F766E] text-white">
                      <Music className="h-2.5 w-2.5 animate-pulse" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-extrabold text-[#0F172A]">
                    {t(currentTrack.titleTh, currentTrack.titleEn)}
                  </p>
                  <p className="truncate text-[11.5px] font-medium text-[#475569]">
                    {t(currentTrack.tagTh, currentTrack.tagEn)}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => playTrackAtIndex(currentTrackIdx - 1)}
                      aria-label={t("เพลงก่อนหน้า", "Previous")}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CCFBF1] bg-white text-[#0F766E] hover:bg-[#F0FDFA] cursor-pointer"
                    >
                      <SkipBack className="h-3.5 w-3.5 fill-current" />
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleAudio}
                      aria-label={isPlayingAudio ? "Pause" : "Play"}
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-white shadow-sm cursor-pointer transition ${
                        isPlayingAudio
                          ? "bg-[#E11D48] hover:bg-[#BE123C]"
                          : "bg-[#0F766E] hover:bg-[#115E59]"
                      }`}
                    >
                      {isPlayingAudio ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => playTrackAtIndex(currentTrackIdx + 1)}
                      aria-label={t("เพลงถัดไป", "Next")}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#CCFBF1] bg-white text-[#0F766E] hover:bg-[#F0FDFA] cursor-pointer"
                    >
                      <SkipForward className="h-3.5 w-3.5 fill-current" />
                    </button>
                    <span className="ml-auto text-[11px] font-bold text-[#64748B] tabular-nums">
                      {formatAudioTime(audioCurrentTime)} /{" "}
                      {formatAudioTime(audioDuration)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Zero-Bandwidth Interactive Waveform Scrubber (0 KB audio loaded until Play) */}
              <div className="mt-2.5">
                <ZeroBandwidthWaveformPlayer
                  seed={`edu-journey-${currentTrack.code}-${currentTrack.id}`}
                  progressPercent={audioProgressPercent}
                  isPlaying={isPlayingAudio}
                  activeColor="#0F766E"
                  inactiveColor="#99F6E4"
                  barCount={36}
                  height={30}
                  onSeekRatio={handleSeekByRatio}
                  ariaLabel={t("เลื่อนเวลาเพลงบนคลื่นเสียง", "Seek audio waveform")}
                  zeroBandwidthBadge={
                    !isPlayingAudio && audioCurrentTime === 0
                      ? t("คลื่นเสียง 0 KB · โหลดเสียงเมื่อกดเล่น", "0 KB waveform · Loads on Play")
                      : undefined
                  }
                />
              </div>
            </div>

            {/* 9-Song Clickable Playlist */}
            <div className="max-h-[268px] overflow-y-auto divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-[#FAFBFD] px-1.5 py-1">
              {KIDS_PLAYLIST_TRACKS.map((track, idx) => {
                const isActive = idx === currentTrackIdx;
                const isRowPlaying = isActive && isPlayingAudio;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectTrackRow(idx)}
                    className={`flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left transition cursor-pointer ${
                      isActive
                        ? "bg-[#F0FDFA]"
                        : "hover:bg-white active:scale-[0.99]"
                    }`}
                  >
                    <span className="w-5 shrink-0 text-center text-[11px] font-bold tabular-nums text-[#64748B]">
                      {isRowPlaying ? "♫" : String(idx + 1).padStart(2, "0")}
                    </span>
                    <img
                      src={track.cover}
                      alt={t(track.titleTh, track.titleEn)}
                      className="h-8 w-8 shrink-0 rounded-lg object-cover border border-white shadow-2xs"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-[12.5px] font-bold ${
                          isActive ? "text-[#0F766E]" : "text-[#0F172A]"
                        }`}
                      >
                        {t(track.titleTh, track.titleEn)}
                      </p>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        isRowPlaying
                          ? "bg-[#E11D48] text-white"
                          : isActive
                            ? "bg-[#0F766E] text-white"
                            : "bg-white text-[#0F766E] border border-slate-200"
                      }`}
                    >
                      {isRowPlaying ? (
                        <Pause className="h-3 w-3 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-3 w-3 fill-current" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-[11.5px] font-medium text-[#475569] flex items-center gap-1.5">
            <Mic2 className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
            <span>
              {t(
                "ทุกเพลงแถมไฟล์คาราโอเกะดนตรีเปล่า + ชีตเนื้อเพลง PDF",
                "Includes karaoke instrumental + printable lyric sheet PDF"
              )}
            </span>
          </p>
        </div>

        {/* --------------------------------------------------------
            STEP 2: PAIRED BILINGUAL STORYBOOK (AUTO-SYNCED TO SONG)
        -------------------------------------------------------- */}
        <div
          key={storyPulseKey}
          className={`lg:col-span-4 rounded-3xl border-2 bg-white p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-4 transition-all ${
            unlockedStep >= 2
              ? "border-[#F59E0B] ring-4 ring-amber-100/80"
              : "border-amber-200/80"
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9EF] border border-[#FDE68A] px-2.5 py-1 text-[11px] font-extrabold text-[#92400E]">
                <BookOpen className="h-3.5 w-3.5" />
                <span>
                  {t("ขั้นที่ 2 • นิทาน 2 ภาษาคู่กัน", "STEP 2 • PAIRED STORYBOOK")}
                </span>
              </span>
              {unlockedStep >= 2 && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-bold text-amber-900">
                  {t("เชื่อมกับเพลงแล้ว ✓", "Synced ✓")}
                </span>
              )}
            </div>

            {/* Clickable Story Preview Frame */}
            <button
              type="button"
              onClick={handleRevealPdfStep}
              className="group relative block w-full overflow-hidden rounded-2xl border border-amber-200 bg-[#FEF9EF] text-left shadow-xs transition hover:border-amber-400 cursor-pointer"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={currentTrack.companionStoryCover}
                  alt={t(
                    currentTrack.companionStoryTh,
                    currentTrack.companionStoryEn
                  )}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-extrabold text-[#92400E] shadow-xs">
                  {t("TH / EN • นิทานสีน้ำ", "TH / EN • Watercolor")}
                </span>
              </div>

              <div className="p-3.5 space-y-1.5">
                <h3 className="text-[15px] font-extrabold text-[#0F172A] leading-snug">
                  {t(
                    currentTrack.companionStoryTh,
                    currentTrack.companionStoryEn
                  )}
                </h3>
                <p className="text-[12px] italic text-[#78350F] leading-relaxed bg-white/80 rounded-xl p-2.5 border border-amber-100">
                  {t(
                    currentTrack.companionStoryHookTh,
                    currentTrack.companionStoryHookEn
                  )}
                </p>
              </div>
            </button>

            <div className="rounded-2xl bg-[#FFFDF7] border border-amber-100 p-3 text-[12px] text-[#475569] space-y-1">
              <p className="font-bold text-[#92400E]">
                {t("ทำไมต้องฟังเพลงแล้วอ่านนิทานต่อ?", "Why Song → Story works?")}
              </p>
              <p className="leading-snug">
                {t(
                  "เพลงเปิดอารมณ์ให้ลูกสนุกใน 30 วิแรก แล้วนิทาน 2 ภาษาจะช่วยฝังพฤติกรรมดีผ่านตัวละครแก๊ง 6 แมวโดยไม่ต้องบังคับ",
                  "Music primes joy in 30 seconds, then the bilingual story anchors positive habits through the 6 Cats effortlessly."
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRevealPdfStep}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] px-4 py-2.5 text-[13px] font-extrabold text-[#020617] shadow-sm transition active:scale-[0.98] cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            <span>
              {t(
                "คลิกนิทานนี้ → เปิดชีต PDF คู่กัน",
                "Open Story → Reveal Free PDF"
              )}
            </span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* --------------------------------------------------------
            STEP 3: PARENT-CHILD PDF WORKSHEET (POPS OPEN ON CLICK)
        -------------------------------------------------------- */}
        <div
          ref={pdfCardRef}
          className={`lg:col-span-4 rounded-3xl border-2 p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-4 transition-all ${
            unlockedStep >= 3
              ? "border-[#E11D48] bg-white ring-4 ring-rose-100/90"
              : "border-rose-200/80 bg-[#FFFDF9]"
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1F2] border border-[#FECDD3] px-2.5 py-1 text-[11px] font-extrabold text-[#BE123C]">
                <FileText className="h-3.5 w-3.5" />
                <span>
                  {t("ขั้นที่ 3 • ชีต PDF ทำกับพ่อแม่", "STEP 3 • PARENT-CHILD PDF")}
                </span>
              </span>
              {unlockedStep >= 3 ? (
                <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10.5px] font-bold text-[#15803D]">
                  {t("พร้อมโหลดฟรี ✓", "PDF Ready ✓")}
                </span>
              ) : (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600">
                  {t("รอคลิกขั้นที่ 2", "Tap Step 2")}
                </span>
              )}
            </div>

            {/* Real Worksheet Spread Preview */}
            <div className="relative overflow-hidden rounded-2xl border border-rose-200/80 bg-[#FFF5F5]">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={currentTrack.companionWorksheetPreview}
                  alt={t(
                    currentTrack.companionActivityTh,
                    currentTrack.companionActivityEn
                  )}
                  className={`h-full w-full object-cover transition duration-500 ${
                    unlockedStep >= 3
                      ? "scale-100 opacity-100"
                      : "scale-[1.03] opacity-75 blur-[1px]"
                  }`}
                />
                {unlockedStep < 3 && (
                  <button
                    type="button"
                    onClick={handleRevealPdfStep}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-[#0F172A]/25 p-4 text-center backdrop-blur-[1px] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[12px] font-extrabold text-[#BE123C] shadow-md">
                      <FileText className="h-4 w-4" />
                      <span>
                        {t("กดเปิดดูชีต PDF ฟรี 5 หน้า", "Reveal 5-Page Free PDF")}
                      </span>
                    </span>
                  </button>
                )}
              </div>

              <div className="p-3.5 space-y-2">
                <h3 className="text-[15px] font-extrabold text-[#0F172A] leading-snug">
                  {t(
                    currentTrack.companionActivityTh,
                    currentTrack.companionActivityEn
                  )}
                </h3>

                <ul className="space-y-1 text-[12px] text-[#334155]">
                  <li className="flex items-center gap-1.5">
                    <HeartHandshake className="h-3.5 w-3.5 shrink-0 text-[#E11D48]" />
                    <span>
                      {t(
                        "ออกแบบให้พ่อแม่นั่งทำกิจกรรมไร้จอร่วมกับลูก",
                        "Built for screen-free parent-child bonding"
                      )}
                    </span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                    <span>
                      {t(
                        "ไฟล์ PDF A4 คมชัด ทั้งฉบับสี + ขาวดำประหยัดหมึก",
                        "Crisp A4 PDF • Both Full Color & Ink-Saver B&W"
                      )}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons: Instant Freebie PDF + Full Kit */}
          <div className="space-y-2">
            <a
              href={freebiePdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] px-4 py-2.5 text-[13px] font-extrabold text-white shadow-sm transition active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              <span>
                {t(
                  "เปิดดู / โหลดชีต PDF ฟรี 5 หน้า (0฿)",
                  "Open / Download 5-Page Free PDF"
                )}
              </span>
            </a>

            <Link
              href={currentTrack.companionHref}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-[12.5px] font-bold text-[#0F172A] transition"
            >
              <span>
                {t(
                  "ดูรายละเอียดชุดเต็ม (เพลง + นิทาน + ใบงาน)",
                  "View Full 3-in-1 Kit Details"
                )}
              </span>
              <ChevronRight className="h-4 w-4 text-[#E11D48]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
