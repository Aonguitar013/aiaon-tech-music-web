"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock, Flame } from "lucide-react";
import {
  EXAM_ARENAS_CATALOG,
  type ExamArenaItem,
} from "@/data/examArenasCatalog";
import {
  ARENA_EXAM_SCHEDULES,
  computeBangkokCountdown,
  type ArenaExamSchedule,
} from "@/data/examCountdownCalendar";

interface HomeExamCountdownStripProps {
  variant?: "desktop" | "mobile";
}

interface OrderedArena {
  arena: ExamArenaItem;
  schedule: ArenaExamSchedule;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function HomeExamCountdownStrip({
  variant = "desktop",
}: HomeExamCountdownStripProps) {
  const [mounted, setMounted] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setMounted(true);
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const upcomingArenas = useMemo<OrderedArena[]>(() => {
    return EXAM_ARENAS_CATALOG.map((arena) => ({
      arena,
      schedule: ARENA_EXAM_SCHEDULES[arena.id],
    }))
      .filter(
        (item): item is OrderedArena =>
          Boolean(item.schedule) &&
          item.schedule.status === "CONFIRMED" &&
          Boolean(item.schedule.targetDate)
      )
      .sort((a, b) => a.schedule.priorityOrder - b.schedule.priorityOrder);
  }, []);

  const topThree = upcomingArenas.slice(0, 3);
  const nearest = topThree[0];

  const countdowns = useMemo(() => {
    void tick;
    return topThree.map(({ arena, schedule }) => ({
      arena,
      schedule,
      cd: mounted
        ? computeBangkokCountdown(schedule.targetDate, schedule.targetTime)
        : null,
    }));
  }, [topThree, mounted, tick]);

  const nearestCd = countdowns[0]?.cd ?? null;

  if (!nearest) return null;

  /* =====================================================================
     MOBILE VARIANT (For GoMobileHubView — Sunlit Pastel Bento Style)
  ===================================================================== */
  if (variant === "mobile") {
    return (
      <section
        aria-label="นับถอยหลังวันสอบ 10 สนาม"
        className="mt-4 px-5"
      >
        <div className="rounded-[24px] bg-white border border-[#FED7AA] shadow-[0_8px_24px_-6px_rgba(194,65,12,0.10)] overflow-hidden">
          <div
            className="h-1.5 w-full"
            style={{
              background: `linear-gradient(90deg, ${nearest.arena.accentHex}, #F59E0B)`,
            }}
          />
          <div className="p-4 space-y-3">
            {/* Header row */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-[11px] font-bold text-[#C2410C]">
                <Flame className="w-3 h-3" />
                นับถอยหลังวันสอบจริง
              </span>
              <Link
                href="/arenas#exam-countdown"
                className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#2563EB] hover:text-[#1D4ED8]"
              >
                <span>ดูครบ 10 สนาม</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Nearest Arena Live Row */}
            <a
              href={nearest.arena.slugPath}
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] p-2.5 active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={nearest.arena.mascotImage}
                  alt={nearest.arena.mascotName}
                  className="w-10 h-10 rounded-full object-cover object-top border-2 bg-white shrink-0"
                  style={{ borderColor: nearest.arena.accentHex }}
                />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0F172A] truncate">
                    {nearest.arena.name}
                  </div>
                  <div className="text-[11px] text-[#475569] truncate">
                    สอบ {nearest.schedule.examDateThai}
                  </div>
                </div>
              </div>
              <div
                aria-live="off"
                className="shrink-0 text-right tabular-nums"
              >
                <div
                  className="text-base font-extrabold leading-none"
                  style={{ color: nearest.arena.accentHex }}
                >
                  {nearestCd ? `${nearestCd.days} วัน` : "-- วัน"}
                </div>
                <div className="text-[10.5px] font-semibold text-[#64748B] mt-0.5">
                  {nearestCd
                    ? `${pad2(nearestCd.hours)}:${pad2(nearestCd.minutes)}:${pad2(nearestCd.seconds)}`
                    : "--:--:--"}
                </div>
              </div>
            </a>

            {/* Next 2 Upcoming Mini Pills */}
            <div className="grid grid-cols-2 gap-2">
              {countdowns.slice(1, 3).map(({ arena, schedule, cd }) => (
                <a
                  key={arena.id}
                  href={arena.slugPath}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-2 active:scale-[0.98] transition-transform"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0F172A] truncate">
                      {arena.name}
                    </div>
                    <div className="text-[10px] text-[#64748B] truncate">
                      {schedule.examDateThai.split(" / ")[0]}
                    </div>
                  </div>
                  <span
                    className="shrink-0 px-2 py-0.5 rounded-lg text-[11px] font-bold text-white tabular-nums"
                    style={{ backgroundColor: arena.accentHex }}
                  >
                    {cd ? `${cd.days}ว.` : "--"}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* =====================================================================
     DESKTOP VARIANT (For HomeView — Warm Premium Editorial Strip)
  ===================================================================== */
  return (
    <section
      aria-label="ปฏิทินนับถอยหลังวันสอบจริง 10 สนาม"
      className="py-4 sm:py-5 bg-white border-b border-[#E2E8F0]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="rounded-3xl border border-[#FED7AA] bg-[#FAF8F5] px-5 py-4 sm:px-6 shadow-[0_8px_24px_rgba(15,23,42,0.04)] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Left: Nearest Exam Live Digital Countdown */}
          <div className="flex flex-wrap items-center gap-4 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-2xl overflow-hidden border-2 bg-white shrink-0 shadow-xs"
                style={{ borderColor: nearest.arena.accentHex }}
              >
                <img
                  src={nearest.arena.mascotImage}
                  alt={nearest.arena.mascotName}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF1F2] text-[#9F1239] border border-[#FECDD3] text-[11px] font-bold">
                    <CalendarClock className="w-3 h-3" />
                    ใกล้สอบที่สุด
                  </span>
                  <span className="text-xs font-semibold text-[#475569]">
                    {nearest.schedule.examDateThai}
                  </span>
                </div>
                <a
                  href={nearest.arena.slugPath}
                  className="text-sm sm:text-base font-bold text-[#0F172A] hover:underline font-prompt truncate block"
                >
                  {nearest.arena.name} — {nearest.schedule.countdownTitle}
                </a>
              </div>
            </div>

            {/* Live D:H:M:S Pill */}
            <div
              aria-live="off"
              className="inline-flex items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-2xl px-3 py-1.5 shadow-xs tabular-nums"
            >
              {[
                { v: nearestCd ? String(nearestCd.days) : "--", u: "วัน" },
                { v: nearestCd ? pad2(nearestCd.hours) : "--", u: "ชม." },
                { v: nearestCd ? pad2(nearestCd.minutes) : "--", u: "น." },
                { v: nearestCd ? pad2(nearestCd.seconds) : "--", u: "วิ" },
              ].map((item, idx) => (
                <React.Fragment key={item.u}>
                  {idx > 0 && (
                    <span className="text-xs font-bold text-[#CBD5E1]">:</span>
                  )}
                  <span className="inline-flex items-baseline gap-0.5">
                    <strong
                      className="text-base font-extrabold font-prompt"
                      style={{ color: nearest.arena.accentHex }}
                    >
                      {item.v}
                    </strong>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                      {item.u}
                    </span>
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Right: Next 2 Arenas + Link to Full 10-Arena Countdown Board */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {countdowns.slice(1, 3).map(({ arena, cd }) => (
              <a
                key={arena.id}
                href={arena.slugPath}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-bold text-[#0F172A] transition-colors"
              >
                <span>{arena.name}</span>
                <span
                  className="px-2 py-0.5 rounded-lg text-[11px] font-bold text-white tabular-nums"
                  style={{ backgroundColor: arena.accentHex }}
                >
                  อีก {cd ? cd.days : "--"} วัน
                </span>
              </a>
            ))}

            <Link
              href="/arenas#exam-countdown"
              className="min-h-[40px] px-4 py-2 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>ดูปฏิทินครบ 10 สนาม</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
