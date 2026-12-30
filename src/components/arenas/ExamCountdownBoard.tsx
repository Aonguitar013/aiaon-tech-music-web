"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  ChevronDown,
  Clock,
  ExternalLink,
  Flame,
  Sparkles,
} from "lucide-react";
import {
  EXAM_ARENAS_CATALOG,
  type ExamArenaItem,
} from "@/data/examArenasCatalog";
import {
  ARENA_EXAM_SCHEDULES,
  EXAM_CALENDAR_UPDATED_THAI,
  computeBangkokCountdown,
  type ArenaExamSchedule,
  type CountdownParts,
} from "@/data/examCountdownCalendar";

interface ArenaWithSchedule {
  arena: ExamArenaItem;
  schedule: ArenaExamSchedule;
}

type CountdownViewFilter = "upcoming" | "all";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function ExamCountdownBoard() {
  const [mounted, setMounted] = useState(false);
  const [tick, setTick] = useState(0);
  const [viewFilter, setViewFilter] = useState<CountdownViewFilter>("upcoming");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setMounted(true);
    const id = window.setInterval(() => {
      setTick((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const orderedItems = useMemo<ArenaWithSchedule[]>(() => {
    return EXAM_ARENAS_CATALOG.map((arena) => ({
      arena,
      schedule: ARENA_EXAM_SCHEDULES[arena.id],
    }))
      .filter((item): item is ArenaWithSchedule => Boolean(item.schedule))
      .sort((a, b) => a.schedule.priorityOrder - b.schedule.priorityOrder);
  }, []);

  const countdownMap = useMemo<Record<string, CountdownParts | null>>(() => {
    void tick;
    const map: Record<string, CountdownParts | null> = {};
    for (const { arena, schedule } of orderedItems) {
      map[arena.id] = mounted
        ? computeBangkokCountdown(schedule.targetDate, schedule.targetTime)
        : null;
    }
    return map;
  }, [orderedItems, mounted, tick]);

  const upcomingCount = useMemo(
    () =>
      orderedItems.filter(
        ({ schedule }) =>
          schedule.status === "CONFIRMED" || Boolean(schedule.targetDate)
      ).length,
    [orderedItems]
  );

  const visibleItems = useMemo(() => {
    if (viewFilter === "all") return orderedItems;
    return orderedItems.filter(
      ({ schedule }) =>
        schedule.status === "CONFIRMED" || Boolean(schedule.targetDate)
    );
  }, [orderedItems, viewFilter]);

  // Nearest upcoming confirmed exam for the top Spotlight banner
  const nextUpItem = useMemo(() => {
    return (
      orderedItems.find(({ arena, schedule }) => {
        if (schedule.status !== "CONFIRMED" || !schedule.targetDate) return false;
        const cd = countdownMap[arena.id];
        return !cd || !cd.isPast;
      }) ?? orderedItems[0]
    );
  }, [orderedItems, countdownMap]);

  const toggleExpand = (arenaId: string) => {
    setExpandedIds((prev) => ({ ...prev, [arenaId]: !prev[arenaId] }));
  };

  const nextUpCountdown = nextUpItem ? countdownMap[nextUpItem.arena.id] : null;

  return (
    <section
      id="exam-countdown"
      aria-labelledby="exam-countdown-heading"
      className="py-12 sm:py-16 bg-white border-b border-[#E2E8F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Section Header + Filter Switch */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-xs font-bold text-[#C2410C]">
                <CalendarClock className="w-3.5 h-3.5" />
                LIVE EXAM COUNTDOWN • อัปเดต {EXAM_CALENDAR_UPDATED_THAI}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#065F46]">
                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                เวลาประเทศไทย (ICT)
              </span>
            </div>
            <h2
              id="exam-countdown-heading"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] font-prompt tracking-tight"
            >
              ปฏิทินนับถอยหลังวันสอบจริง ครบทั้ง {orderedItems.length} สนาม
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              เช็กวันสอบจริงของแต่ละสนามแบบเรียลไทม์ เรียงจากสนามที่ใกล้ลงสนามที่สุดก่อน เพื่อวางแผนซ้อมให้ทันวันจริง
            </p>
          </div>

          {/* Toggle Pills: Upcoming vs All 10 */}
          <div
            role="tablist"
            aria-label="ตัวกรองปฏิทินนับถอยหลัง"
            className="inline-flex items-center p-1 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewFilter === "upcoming"}
              onClick={() => setViewFilter("upcoming")}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                viewFilter === "upcoming"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>กำลังจะสอบ ({upcomingCount})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewFilter === "all"}
              onClick={() => setViewFilter("all")}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                viewFilter === "all"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>ครบทั้ง {orderedItems.length} สนาม</span>
            </button>
          </div>
        </div>

        {/* ===============================================================
            SPOTLIGHT BANNER: NEAREST UPCOMING EXAM (LIVE D:H:M:S)
        =============================================================== */}
        {nextUpItem && (
          <div className="rounded-3xl bg-[#FAF8F5] border border-[#E2E8F0] shadow-[0_12px_32px_rgba(15,23,42,0.05)] overflow-hidden">
            <div
              className="h-1.5 w-full"
              style={{
                background: `linear-gradient(90deg, ${nextUpItem.arena.accentHex}, ${nextUpItem.arena.secondaryHex})`,
              }}
            />
            <div className="p-5 sm:p-6 lg:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Left Info */}
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div
                  className="shrink-0 w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl overflow-hidden border-2 bg-white shadow-xs"
                  style={{ borderColor: nextUpItem.arena.accentHex }}
                >
                  <img
                    src={nextUpItem.arena.mascotImage}
                    alt={`${nextUpItem.arena.mascotName} — ${nextUpItem.arena.name}`}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF1F2] text-[#9F1239] border border-[#FECDD3] text-xs font-bold">
                      <Flame className="w-3.5 h-3.5" />
                      สนามถัดไปที่ใกล้สอบที่สุด!
                    </span>
                    <span className="text-xs font-semibold text-[#475569]">
                      วันสอบ: <strong className="text-[#0F172A]">{nextUpItem.schedule.examDateThai}</strong>
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-prompt">
                    {nextUpItem.arena.name}{" "}
                    <span className="text-sm sm:text-base font-semibold text-[#475569]">
                      — {nextUpItem.schedule.countdownTitle}
                    </span>
                  </h3>
                  {nextUpItem.schedule.highlightBadge && (
                    <p className="text-xs sm:text-sm font-medium text-[#78350F]">
                      {nextUpItem.schedule.highlightBadge}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Live Digital Counter + CTA */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0">
                <div
                  aria-live="off"
                  className="grid grid-cols-4 gap-2 sm:gap-2.5"
                >
                  {[
                    {
                      label: "วัน",
                      value: nextUpCountdown ? String(nextUpCountdown.days) : "--",
                    },
                    {
                      label: "ชม.",
                      value: nextUpCountdown ? pad2(nextUpCountdown.hours) : "--",
                    },
                    {
                      label: "นาที",
                      value: nextUpCountdown ? pad2(nextUpCountdown.minutes) : "--",
                    },
                    {
                      label: "วินาที",
                      value: nextUpCountdown ? pad2(nextUpCountdown.seconds) : "--",
                    },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="min-w-[60px] sm:min-w-[68px] rounded-2xl bg-white border border-[#E2E8F0] px-2.5 py-2.5 text-center shadow-[0_4px_12px_rgba(15,23,42,0.03)]"
                    >
                      <time
                        dateTime={nextUpCountdown?.isoDuration}
                        className="block text-xl sm:text-2xl font-bold tabular-nums font-prompt leading-none"
                        style={{ color: nextUpItem.arena.accentHex }}
                      >
                        {unit.value}
                      </time>
                      <span className="mt-1 block text-[11px] font-semibold text-[#64748B]">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>

                <a
                  href={nextUpItem.arena.slugPath}
                  className="min-h-[48px] px-5 py-3 rounded-2xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs hover:opacity-95 transition-opacity whitespace-nowrap"
                  style={{ backgroundColor: nextUpItem.arena.accentHex }}
                >
                  <span>เข้าซ้อมด่วน</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            COUNTDOWN CARDS GRID (ALL 10 ARENAS)
        =============================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {visibleItems.map(({ arena, schedule }) => {
            const cd = countdownMap[arena.id];
            const isExpanded = Boolean(expandedIds[arena.id]);
            const hasLiveCountdown = Boolean(schedule.targetDate && cd && !cd.isPast);
            const isUrgent = hasLiveCountdown && cd !== null && cd.days <= 60;

            return (
              <article
                key={arena.id}
                className="flex flex-col justify-between rounded-3xl bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-[0_6px_18px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.07)] transition-all overflow-hidden"
              >
                {/* Top Color Strip */}
                <div
                  className="h-1.5 w-full"
                  style={{
                    background: `linear-gradient(90deg, ${arena.accentHex}, ${arena.secondaryHex})`,
                  }}
                />

                <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-3.5">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="shrink-0 w-11 h-11 rounded-full overflow-hidden border-2 bg-[#FAF8F5]"
                          style={{ borderColor: arena.accentHex }}
                        >
                          <img
                            src={arena.mascotImage}
                            alt={arena.mascotName}
                            loading="lazy"
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base sm:text-lg font-bold text-[#0F172A] font-prompt truncate">
                              {arena.name}
                            </h3>
                            <span
                              className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold border"
                              style={{
                                backgroundColor: arena.softBgHex,
                                borderColor: arena.softBorderHex,
                                color: arena.accentHex,
                              }}
                            >
                              {arena.categoryLabel}
                            </span>
                          </div>
                          <p className="text-xs text-[#475569] truncate">
                            {schedule.countdownTitle}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Countdown Display Box */}
                    {schedule.targetDate ? (
                      <div
                        className={`rounded-2xl p-3.5 border ${
                          isUrgent
                            ? "bg-[#FFF7ED] border-[#FED7AA]"
                            : "bg-[#F8FAFC] border-[#E2E8F0]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F172A]">
                            <Clock
                              className="w-3.5 h-3.5"
                              style={{ color: arena.accentHex }}
                            />
                            {schedule.status === "ROLLING"
                              ? "นับถอยหลังเส้นตาย"
                              : "เหลือเวลาอีก"}
                          </span>
                          <span className="text-xs font-semibold text-[#475569] truncate">
                            {schedule.examDateThai}
                          </span>
                        </div>

                        {cd && cd.isPast ? (
                          <div className="text-sm font-bold text-[#065F46] py-1">
                            ถึงกำหนดสอบแล้ว — ขอให้โชคดีทุกสนาม!
                          </div>
                        ) : (
                          <div
                            aria-live="off"
                            className="grid grid-cols-4 gap-1.5"
                          >
                            {[
                              { label: "วัน", value: cd ? String(cd.days) : "--" },
                              { label: "ชม.", value: cd ? pad2(cd.hours) : "--" },
                              { label: "นาที", value: cd ? pad2(cd.minutes) : "--" },
                              { label: "วิ", value: cd ? pad2(cd.seconds) : "--" },
                            ].map((u) => (
                              <div
                                key={u.label}
                                className="rounded-xl bg-white border border-[#E2E8F0] py-1.5 text-center"
                              >
                                <time
                                  dateTime={cd?.isoDuration}
                                  className="block text-base sm:text-lg font-bold tabular-nums font-prompt leading-tight"
                                  style={{ color: arena.accentHex }}
                                >
                                  {u.value}
                                </time>
                                <span className="text-[10px] font-semibold text-[#64748B]">
                                  {u.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-2xl p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                              schedule.status === "ROLLING"
                                ? "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]"
                                : "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]"
                            }`}
                          >
                            {schedule.status === "ROLLING"
                              ? "เปิดรับทยอยสอบตลอดปี"
                              : "รอประกาศรอบปี 2570"}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#1E293B] pt-1">
                          {schedule.examDateThai}
                        </p>
                      </div>
                    )}

                    {/* Optional Highlight Pill */}
                    {schedule.highlightBadge && (
                      <div className="text-xs font-semibold text-[#78350F] bg-[#FEF3C7] border border-[#FDE68A] rounded-xl px-3 py-1.5">
                        {schedule.highlightBadge}
                      </div>
                    )}

                    {/* Expandable Sub-rounds */}
                    {schedule.subRounds.length > 0 && (
                      <div className="border-t border-[#F1F5F9] pt-2.5">
                        <button
                          type="button"
                          onClick={() => toggleExpand(arena.id)}
                          aria-expanded={isExpanded}
                          className="w-full flex items-center justify-between text-xs font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer py-0.5"
                        >
                          <span>
                            ดูรอบสอบ / กำหนดการสำคัญ ({schedule.subRounds.length})
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {isExpanded && (
                          <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
                            {schedule.subRounds.map((round) => (
                              <li
                                key={`${round.label}-${round.dateThai}`}
                                className="flex items-start justify-between gap-2 bg-[#FAF8F5] rounded-xl px-2.5 py-1.5 border border-[#E2E8F0]"
                              >
                                <span className="text-[#475569]">{round.label}</span>
                                <span className="font-semibold text-[#0F172A] text-right shrink-0">
                                  {round.dateThai}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Footer Action Row */}
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
                    {schedule.officialUrl ? (
                      <a
                        href={schedule.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A] truncate"
                      >
                        <span className="truncate">{schedule.officialSiteLabel}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-xs font-medium text-[#64748B] truncate">
                        {schedule.officialSiteLabel}
                      </span>
                    )}

                    <a
                      href={arena.slugPath}
                      className="shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-95 transition-opacity"
                      style={{ backgroundColor: arena.accentHex }}
                    >
                      <span>ซ้อมเลย</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Disclaimer Footnote */}
        <p className="text-xs text-[#64748B] text-center">
          * ข้อมูลกำหนดการอ้างอิงจากประกาศทางการ ณ วันที่ {EXAM_CALENDAR_UPDATED_THAI} แนะนำให้ตรวจสอบประกาศล่าสุดจากหน่วยงานจัดสอบอีกครั้งก่อนวันสอบจริง
        </p>
      </div>
    </section>
  );
}
