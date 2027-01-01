"use client";

import React, { useMemo, useState } from "react";

interface ZeroBandwidthWaveformPlayerProps {
  /** Deterministic seed (e.g., track ID or code) so waveform renders instantly with 0 KB audio fetch */
  seed: string;
  /** Playback progress 0..100 */
  progressPercent: number;
  /** Whether audio is currently playing */
  isPlaying: boolean;
  /** Current time label e.g. "0:12" */
  currentTimeLabel?: string;
  /** Total duration label e.g. "0:35" */
  durationLabel?: string;
  /** Active (played) bar color */
  activeColor?: string;
  /** Inactive (unplayed) bar color */
  inactiveColor?: string;
  /** Number of waveform bars (default 44) */
  barCount?: number;
  /** Height in px (default 40) */
  height?: number;
  /** Called with normalized ratio 0..1 when user clicks/drags or uses arrow keys */
  onSeekRatio?: (ratio: number) => void;
  /** Optional ARIA label */
  ariaLabel?: string;
  /** Optional compact badge note */
  zeroBandwidthBadge?: string;
}

/**
 * Deterministic studio-like waveform peaks generator (0 KB network bandwidth).
 * Produces an organic envelope (gentle intro/outro + musical phrasing) purely from the track seed.
 */
function generateDeterministicPeaks(seed: string, count: number): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const peaks: number[] = [];
  for (let i = 0; i < count; i++) {
    // xorshift32 deterministic PRNG
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    const rand = ((hash >>> 0) % 1000) / 1000;

    // Musical envelope: slightly softer at start/end, fuller in chorus
    const pos = i / Math.max(1, count - 1);
    const envelope = 0.52 + 0.48 * Math.sin(pos * Math.PI);
    const phrase = 0.8 + 0.2 * Math.sin(pos * Math.PI * 5);
    const raw = (0.24 + rand * 0.76) * envelope * phrase;
    peaks.push(Math.max(16, Math.min(100, Math.round(raw * 100))));
  }
  return peaks;
}

export function ZeroBandwidthWaveformPlayer({
  seed,
  progressPercent,
  isPlaying,
  currentTimeLabel,
  durationLabel,
  activeColor = "#0F766E",
  inactiveColor = "#CBD5E1",
  barCount = 44,
  height = 40,
  onSeekRatio,
  ariaLabel = "กราฟคลื่นเสียงสำหรับเลื่อนเวลาเพลง",
  zeroBandwidthBadge,
}: ZeroBandwidthWaveformPlayerProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const peaks = useMemo(
    () => generateDeterministicPeaks(seed, barCount),
    [seed, barCount]
  );

  const clampedProgress = Math.max(0, Math.min(100, progressPercent));
  const playedBars = Math.round((clampedProgress / 100) * barCount);

  const handleBarClick = (index: number) => {
    if (!onSeekRatio) return;
    const ratio = Math.max(0, Math.min(1, (index + 0.5) / barCount));
    onSeekRatio(ratio);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onSeekRatio) return;
    const step = 0.05;
    const currentRatio = clampedProgress / 100;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onSeekRatio(Math.min(1, currentRatio + step));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onSeekRatio(Math.max(0, currentRatio - step));
    } else if (e.key === "Home") {
      e.preventDefault();
      onSeekRatio(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onSeekRatio(1);
    }
  };

  return (
    <div className="w-full select-none">
      <div
        role="slider"
        tabIndex={onSeekRatio ? 0 : -1}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clampedProgress)}
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setHoverIndex(null)}
        className="group relative flex w-full items-center gap-[2px] sm:gap-[3px] rounded-xl px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
        style={{ height: `${height + 8}px` }}
      >
        {peaks.map((peak, idx) => {
          const isPlayed = idx < playedBars;
          const isHovered = hoverIndex !== null && idx <= hoverIndex;
          const isActiveTip = isPlaying && idx === Math.max(0, playedBars - 1);

          return (
            <button
              key={idx}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onMouseEnter={() => setHoverIndex(idx)}
              onClick={() => handleBarClick(idx)}
              className={`relative flex-1 rounded-full transition-all duration-150 ${
                onSeekRatio ? "cursor-pointer" : "cursor-default"
              } ${isActiveTip ? "animate-pulse" : ""}`}
              style={{
                height: `${Math.max(18, peak)}%`,
                backgroundColor: isPlayed
                  ? activeColor
                  : isHovered
                    ? activeColor
                    : inactiveColor,
                opacity: isPlayed ? 1 : isHovered ? 0.55 : 0.72,
              }}
            />
          );
        })}
      </div>

      {(currentTimeLabel || durationLabel || zeroBandwidthBadge) && (
        <div className="mt-1 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#64748B] tabular-nums">
          <span>{currentTimeLabel ?? "0:00"}</span>
          {zeroBandwidthBadge && (
            <span className="truncate text-[10px] font-medium text-[#64748B]/90">
              {zeroBandwidthBadge}
            </span>
          )}
          <span>{durationLabel ?? "0:35"}</span>
        </div>
      )}
    </div>
  );
}
