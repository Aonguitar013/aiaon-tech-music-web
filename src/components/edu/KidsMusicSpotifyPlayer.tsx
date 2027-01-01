"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Music,
  ChevronRight,
  Sparkles,
  Volume2,
  BookOpen,
  Mic2,
  Palette,
} from "lucide-react";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import { KIDS_PLAYLIST_TRACKS } from "@/data/kidsPlaylistData";
import { ZeroBandwidthWaveformPlayer } from "@/components/audio/ZeroBandwidthWaveformPlayer";

interface KidsMusicSpotifyPlayerProps {
  /** "compact" fits inside mobile hub cards; "editorial" renders a full 2-column showcase section */
  variant?: "compact" | "editorial";
  /** Optional link destination for the CTA button (defaults to /music-store) */
  ctaHref?: string;
  ctaLabelTh?: string;
  ctaLabelEn?: string;
  /** Increment to imperatively pause audio from parent (e.g. on tab switch) */
  pauseSignal?: number;
  /** Optional custom heading for editorial variant */
  headingTh?: string;
  headingEn?: string;
  subTh?: string;
  subEn?: string;
  id?: string;
}

function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function KidsMusicSpotifyPlayer({
  variant = "editorial",
  ctaHref = "/music-store",
  ctaLabelTh = "ดูเพลงเต็ม + ชีตฟรี",
  ctaLabelEn = "Full Album & Sheets",
  pauseSignal = 0,
  headingTh = "ลองฟังท่อนฮุค 9 เพลงเด็ก Edu-Verse (เสียงจริง 35 วิ)",
  headingEn = "Stream All 9 Edu-Verse Kids Songs (35s Real Hooks)",
  subTh = "คลิกที่ชื่อเพลงเพื่อฟังท่อนฮุคเสียงจริงได้ทันที • จบเพลงเล่นต่ออัตโนมัติสไตล์ Spotify",
  subEn = "Tap any track for instant 1-click studio hook playback • Auto-plays next track",
  id,
}: KidsMusicSpotifyPlayerProps) {
  const { t } = useSiteLang();

  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(35);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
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

  useEffect(() => {
    if (pauseSignal > 0 && audioElRef.current && !audioElRef.current.paused) {
      audioElRef.current.pause();
    }
  }, [pauseSignal]);

  const playTrackAtIndex = (index: number) => {
    const safeIdx =
      ((index % KIDS_PLAYLIST_TRACKS.length) + KIDS_PLAYLIST_TRACKS.length) %
      KIDS_PLAYLIST_TRACKS.length;
    const targetTrack = KIDS_PLAYLIST_TRACKS[safeIdx];
    setCurrentTrackIdx(safeIdx);
    setAudioCurrentTime(0);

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
    if (el.paused) {
      el.play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => {});
    }
  };

  const audioProgressPercent =
    audioDuration > 0
      ? Math.min(100, Math.round((audioCurrentTime / audioDuration) * 100))
      : 0;

  const audioElement = (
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
  );

  const nowPlayingDeck = (
    <div
      className={`rounded-2xl border border-[#CCFBF1] bg-gradient-to-br from-[#F0FDFA] via-[#FFFDF7] to-[#FFF7ED] ${
        variant === "editorial" ? "p-5 flex flex-col justify-between h-full" : "p-3.5"
      }`}
    >
      <div>
        <div className="flex items-center gap-3.5">
          <div
            className={`relative shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-md ${
              variant === "editorial" ? "h-20 w-20 sm:h-24 sm:w-24" : "h-16 w-16"
            }`}
          >
            <img
              src={currentTrack.cover}
              alt={t(currentTrack.titleTh, currentTrack.titleEn)}
              className="h-full w-full object-cover"
            />
            {isPlayingAudio && (
              <span className="absolute right-1.5 bottom-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0F766E] text-white shadow-xs">
                <Music className="h-3 w-3 animate-pulse" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0F766E]">
                {isPlayingAudio
                  ? t("กำลังเล่น • ท่อนฮุค 35 วิ", "PLAYING • 35s HOOK")
                  : t("ท่อนฮุค 35 วิ • ครบ 9 เพลง", "35s HOOK • ALL 9 SONGS")}
              </span>
              <span className="text-[11px] font-bold text-[#64748B] tabular-nums">
                {currentTrackIdx + 1}/{KIDS_PLAYLIST_TRACKS.length}
              </span>
            </div>

            <h3
              className={`mt-1.5 truncate font-extrabold text-[#0F172A] ${
                variant === "editorial" ? "text-[17px] sm:text-[19px]" : "text-[15px]"
              }`}
            >
              {t(currentTrack.titleTh, currentTrack.titleEn)}
            </h3>
            <p className="truncate text-[12px] font-medium text-[#475569]">
              {t(currentTrack.tagTh, currentTrack.tagEn)} • {currentTrack.code}
            </p>
          </div>
        </div>

        {/* Zero-Bandwidth Interactive Waveform Scrubber (0 KB audio loaded until Play) */}
        <div className="mt-4">
          <ZeroBandwidthWaveformPlayer
            seed={`kids-${currentTrack.code}-${currentTrack.id}`}
            progressPercent={audioProgressPercent}
            isPlaying={isPlayingAudio}
            currentTimeLabel={formatAudioTime(audioCurrentTime)}
            durationLabel={formatAudioTime(audioDuration)}
            activeColor="#0F766E"
            inactiveColor="#99F6E4"
            barCount={variant === "editorial" ? 44 : 32}
            height={variant === "editorial" ? 38 : 30}
            onSeekRatio={handleSeekByRatio}
            ariaLabel={t("เลื่อนเวลาเพลงบนคลื่นเสียง", "Seek audio waveform")}
            zeroBandwidthBadge={
              !isPlayingAudio && audioCurrentTime === 0
                ? t("โหลดเสียงเมื่อกดเล่น (ประหยัดเน็ต 4G)", "Zero-bandwidth until Play")
                : undefined
            }
          />
        </div>
      </div>

      {/* Spotify-Style Playback Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => playTrackAtIndex(currentTrackIdx - 1)}
            aria-label={t("เพลงก่อนหน้า", "Previous track")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#CCFBF1] bg-white text-[#0F766E] transition hover:bg-[#F0FDFA] active:scale-95 cursor-pointer"
          >
            <SkipBack className="h-4 w-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={
              isPlayingAudio ? t("หยุดชั่วคราว", "Pause") : t("เล่นเพลง", "Play")
            }
            className={`flex h-11 w-11 items-center justify-center rounded-full text-white shadow-[0_6px_16px_-3px_rgba(15,118,110,0.45)] transition active:scale-95 cursor-pointer ${
              isPlayingAudio
                ? "bg-[#E11D48] hover:bg-[#BE123C]"
                : "bg-[#0F766E] hover:bg-[#115E59]"
            }`}
          >
            {isPlayingAudio ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={() => playTrackAtIndex(currentTrackIdx + 1)}
            aria-label={t("เพลงถัดไป", "Next track")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#CCFBF1] bg-white text-[#0F766E] transition hover:bg-[#F0FDFA] active:scale-95 cursor-pointer"
          >
            <SkipForward className="h-4 w-4 fill-current" />
          </button>
        </div>

        <Link
          href={ctaHref}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#CCFBF1] bg-white px-3.5 text-[12px] font-bold text-[#0F766E] transition hover:bg-[#F0FDFA]"
        >
          <span>{t(ctaLabelTh, ctaLabelEn)}</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Real-Time Paired Companion Card (Storybook + Parent-Child Worksheet + Karaoke) */}
      <div className="mt-3.5 rounded-xl border border-[#FDE68A]/90 bg-white/90 p-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#92400E]">
            <span>🐾</span>
            <span>
              {t("ชุดเรียนรู้คู่กับเพลงนี้ (ครบ 3 ขา)", "Paired 3-in-1 Learning Set")}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
            <Mic2 className="h-3 w-3" />
            <span>{t("มีคาราโอเกะ", "+ Karaoke")}</span>
          </span>
        </div>

        <div className="mt-2 space-y-1 text-[12px] text-[#334155]">
          <p className="flex items-start gap-1.5 leading-snug">
            <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
            <span className="font-semibold">
              {t(currentTrack.companionStoryTh, currentTrack.companionStoryEn)}
            </span>
          </p>
          <p className="flex items-start gap-1.5 leading-snug">
            <Palette className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
            <span>
              {t(
                currentTrack.companionActivityTh,
                currentTrack.companionActivityEn
              )}
            </span>
          </p>
        </div>

        <Link
          href={currentTrack.companionHref}
          className="mt-2.5 inline-flex min-h-[36px] w-full items-center justify-center gap-1 rounded-xl bg-[#FEF3C7] px-3 py-1.5 text-[12px] font-bold text-[#78350F] transition hover:bg-[#FDE68A] active:scale-[0.99]"
        >
          <span>
            {t("ดูนิทาน & ใบงานทำกับผู้ปกครองชุดนี้", "View Paired Storybook & Kit")}
          </span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  const tracklistRows = (
    <div
      className={`divide-y divide-[#F1F5F9] rounded-2xl border border-[#E4EEFA] bg-[#FAFBFD] px-2 py-1 overflow-y-auto ${
        variant === "editorial" ? "max-h-[300px]" : "mt-3 max-h-[320px]"
      }`}
    >
      {KIDS_PLAYLIST_TRACKS.map((track, idx) => {
        const isActive = idx === currentTrackIdx;
        const isRowPlaying = isActive && isPlayingAudio;
        return (
          <button
            key={track.id}
            type="button"
            onClick={() => handleSelectTrackRow(idx)}
            className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition cursor-pointer ${
              isActive
                ? "bg-[#F0FDFA]"
                : "hover:bg-white active:scale-[0.99]"
            }`}
          >
            {/* Track Number or Active Pulse Bars */}
            <div className="flex w-5 shrink-0 items-center justify-center">
              {isRowPlaying ? (
                <span
                  className="flex h-3.5 items-end gap-[2px]"
                  aria-hidden="true"
                >
                  <span className="w-[3px] h-2 animate-pulse rounded-full bg-[#0F766E]" />
                  <span className="w-[3px] h-3.5 animate-pulse rounded-full bg-[#EA580C]" />
                  <span className="w-[3px] h-2.5 animate-pulse rounded-full bg-[#0F766E]" />
                </span>
              ) : (
                <span
                  className={`text-[11.5px] font-bold tabular-nums ${
                    isActive ? "text-[#0F766E]" : "text-[#94A3B8]"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
              )}
            </div>

            {/* Mini Album Cover */}
            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-white bg-white shadow-xs">
              <img
                src={track.cover}
                alt={t(track.titleTh, track.titleEn)}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Track Info */}
            <div className="min-w-0 flex-1">
              <p
                className={`truncate text-[13px] font-bold ${
                  isActive ? "text-[#0F766E]" : "text-[#0F172A]"
                }`}
              >
                {t(track.titleTh, track.titleEn)}
              </p>
              <p className="truncate text-[11.5px] text-[#64748B]">
                {t(track.tagTh, track.tagEn)}
              </p>
            </div>

            {/* Duration + Play Icon */}
            <div className="flex shrink-0 items-center gap-2">
              <span className="text-[11px] font-semibold text-[#94A3B8] tabular-nums">
                {track.durationLabel}
              </span>
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full ${
                  isRowPlaying
                    ? "bg-[#E11D48] text-white"
                    : isActive
                      ? "bg-[#0F766E] text-white"
                      : "bg-white text-[#0F766E] border border-[#E2E8F0]"
                }`}
              >
                {isRowPlaying ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                )}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );

  const ecosystemMicroStrip = (
    <div className="flex flex-wrap gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-full border border-[#CCFBF1] bg-[#F0FDFA] px-2.5 py-1 text-[11px] font-bold text-[#0F766E]">
        <Mic2 className="h-3 w-3 shrink-0" />
        <span>
          {t("ทุกเพลงมีคาราโอเกะ + ชีตเนื้อร้อง", "Karaoke + Lyric Sheet Included")}
        </span>
      </span>
      <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FEF9EF] px-2.5 py-1 text-[11px] font-bold text-[#92400E]">
        <BookOpen className="h-3 w-3 shrink-0" />
        <span>{t("คู่นิทาน 2 ภาษาเรื่องเดียวกัน", "Paired Bilingual Storybook")}</span>
      </span>
      <span className="inline-flex items-center gap-1 rounded-full border border-[#FBCFE8] bg-[#FDF2F8] px-2.5 py-1 text-[11px] font-bold text-[#9D174D]">
        <Palette className="h-3 w-3 shrink-0" />
        <span>{t("มีใบงานทำร่วมกับผู้ปกครอง", "Parent-Child Worksheets")}</span>
      </span>
    </div>
  );

  if (variant === "compact") {
    return (
      <div className="space-y-3">
        {audioElement}
        {ecosystemMicroStrip}
        {nowPlayingDeck}
        {tracklistRows}
      </div>
    );
  }

  return (
    <section
      id={id}
      className="rounded-3xl border border-[#CCFBF1] bg-white p-5 sm:p-7 shadow-[0_12px_32px_-8px_rgba(15,118,110,0.10)] space-y-5"
    >
      {audioElement}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0FDFA] border border-[#99F6E4] px-3 py-1 text-[11px] font-extrabold text-[#0F766E]">
            <Volume2 className="h-3.5 w-3.5" />
            <span>
              {t(
                "EDU-VERSE KIDS MUSIC PLAYLIST • กดฟังท่อนฮุคได้ทันที",
                "EDU-VERSE KIDS MUSIC PLAYLIST • INSTANT HOOK PREVIEW"
              )}
            </span>
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            {t(headingTh, headingEn)}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569]">
            {t(subTh, subEn)}
          </p>
        </div>

        <span className="inline-flex items-center gap-1 self-start sm:self-auto rounded-full bg-[#FEF9EF] border border-[#FDE68A] px-3 py-1 text-xs font-bold text-[#92400E]">
          <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
          <span>{t("ครบ 9 เพลง • Fade-In/Out เนียน", "All 9 Tracks • Studio Audio")}</span>
        </span>
      </div>

      {ecosystemMicroStrip}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5">{nowPlayingDeck}</div>
        <div className="lg:col-span-7">{tracklistRows}</div>
      </div>
    </section>
  );
}
