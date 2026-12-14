"use client";

import { useMemo, useState, useTransition } from "react";
import {
  Crown,
  Users,
  Zap,
  BarChart3,
  Search,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
  Globe,
  ShieldCheck,
} from "lucide-react";
import {
  setArenaProAccess,
  addArenaCredits,
  toggleArenaEbook,
  toggleKruRankMajor,
  type ArenaProMode,
} from "@/app/dashboard/admin/actions";
import { ADMIN_ARENAS, type AdminArenaSlug } from "@/data/adminArenas";
import type { KruRankMajorVoteStat } from "@/components/dashboard/KruRankAdminPanel";

const MAJOR_PILLS = [
  { key: "music", label: "🎵 ดนตรีสากล" },
  { key: "early", label: "🧸 ปฐมวัย" },
  { key: "thai", label: "📖 ภาษาไทย" },
  { key: "math", label: "📐 คณิตฯ" },
  { key: "comp", label: "💻 คอมฯ" },
  { key: "english", label: "🇬🇧 อังกฤษ" },
  { key: "social", label: "🏛️ สังคมฯ" },
  { key: "science", label: "🔬 วิทย์ทั่วไป" },
  { key: "pe", label: "🏃 พลศึกษา" },
  { key: "elementary", label: "🧑‍🏫 ประถมฯ" },
  { key: "art", label: "🎨 ศิลปฯ" },
  { key: "thaimusic", label: "🪕 ดนตรีไทย" },
  { key: "thaidance", label: "💃 นาฏศิลป์" },
  { key: "chinese", label: "🀄 ภาษาจีน" },
] as const;

export interface UnifiedArenaProfile {
  arena_slug: AdminArenaSlug;
  user_id: string;
  display_name: string;
  subtitle_primary: string;
  subtitle_secondary: string;
  is_pro: boolean;
  is_pro_expired: boolean;
  pro_expires_at: string | null;
  pro_days_left: number | null;
  credits: number;
  answered: number;
  correct: number;
  streak: number;
  unlocked_majors: string[];
  unlocked_ebook?: boolean;
  updated_at: string;
  provider: "line" | "google" | "email";
  email?: string;
}

export interface ArenaLoadSummary {
  slug: AdminArenaSlug;
  tableReady: boolean;
}

interface Props {
  initialProfiles: UnifiedArenaProfile[];
  arenaSummaries: ArenaLoadSummary[];
  kruMajorVotes: KruRankMajorVoteStat[];
  kruTotalVotes: number;
}

export function UnifiedArenaAdminPanel({
  initialProfiles,
  arenaSummaries,
  kruMajorVotes,
  kruTotalVotes,
}: Props) {
  const [profiles, setProfiles] = useState<UnifiedArenaProfile[]>(initialProfiles);
  const [selectedArena, setSelectedArena] = useState<AdminArenaSlug | "all">("all");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pro" | "free" | "expired">("all");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [, startTransition] = useTransition();

  const arenaMetaMap = useMemo(() => {
    const map = new Map<AdminArenaSlug, (typeof ADMIN_ARENAS)[number]>();
    for (const a of ADMIN_ARENAS) map.set(a.slug, a);
    return map;
  }, []);

  const tableReadyMap = useMemo(() => {
    const map = new Map<AdminArenaSlug, boolean>();
    for (const s of arenaSummaries) map.set(s.slug, s.tableReady);
    return map;
  }, [arenaSummaries]);

  const perArenaCounts = useMemo(() => {
    const counts = new Map<AdminArenaSlug, { total: number; pro: number }>();
    for (const a of ADMIN_ARENAS) counts.set(a.slug, { total: 0, pro: 0 });
    for (const p of profiles) {
      const c = counts.get(p.arena_slug);
      if (c) {
        c.total += 1;
        if (p.is_pro) c.pro += 1;
      }
    }
    return counts;
  }, [profiles]);

  const activeArenaProfiles = useMemo(() => {
    if (selectedArena === "all") return profiles;
    return profiles.filter((p) => p.arena_slug === selectedArena);
  }, [profiles, selectedArena]);

  const stats = useMemo(() => {
    const total = activeArenaProfiles.length;
    const proCount = activeArenaProfiles.filter((p) => p.is_pro).length;
    const expiredCount = activeArenaProfiles.filter((p) => p.is_pro_expired).length;
    const totalCredits = activeArenaProfiles.reduce((s, p) => s + (p.credits || 0), 0);
    const lineCount = activeArenaProfiles.filter((p) => p.provider === "line").length;
    const googleCount = activeArenaProfiles.filter((p) => p.provider === "google").length;
    const activeArenasCount = Array.from(perArenaCounts.values()).filter(
      (v) => v.total > 0
    ).length;
    return {
      total,
      proCount,
      expiredCount,
      totalCredits,
      lineCount,
      googleCount,
      activeArenasCount,
    };
  }, [activeArenaProfiles, perArenaCounts]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeArenaProfiles.filter((p) => {
      if (filter === "pro" && !p.is_pro) return false;
      if (filter === "free" && p.is_pro) return false;
      if (filter === "expired" && !p.is_pro_expired) return false;
      if (!q) return true;
      const arena = arenaMetaMap.get(p.arena_slug);
      return (
        p.display_name.toLowerCase().includes(q) ||
        p.subtitle_primary.toLowerCase().includes(q) ||
        p.subtitle_secondary.toLowerCase().includes(q) ||
        (p.email || "").toLowerCase().includes(q) ||
        (arena?.name.toLowerCase().includes(q) ?? false) ||
        (arena?.subtitle.toLowerCase().includes(q) ?? false)
      );
    });
  }, [activeArenaProfiles, search, filter, arenaMetaMap]);

  const showNotice = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const rowKey = (p: UnifiedArenaProfile) => `${p.arena_slug}:${p.user_id}`;

  const handleSetPro = (p: UnifiedArenaProfile, mode: ArenaProMode) => {
    const key = rowKey(p);
    const arenaName = arenaMetaMap.get(p.arena_slug)?.name || p.arena_slug;
    setBusyKey(key);
    startTransition(async () => {
      const res = await setArenaProAccess(p.arena_slug, p.user_id, mode);
      setBusyKey(null);
      if ("error" in res && res.error) {
        showNotice("err", `อัปเดตไม่สำเร็จ: ${res.error}`);
        return;
      }
      const nextIsPro = Boolean(res.is_pro);
      const nextExp = res.pro_expires_at ?? null;
      const nextDaysLeft = res.pro_days_left ?? null;
      setProfiles((prev) =>
        prev.map((item) =>
          item.arena_slug === p.arena_slug && item.user_id === p.user_id
            ? {
                ...item,
                is_pro: nextIsPro,
                is_pro_expired: false,
                pro_expires_at: nextExp,
                pro_days_left: nextDaysLeft,
              }
            : item
        )
      );
      const labelMap: Record<ArenaProMode, string> = {
        "30d": `เปิด PRO +30 วัน (${nextDaysLeft ?? 30} วันคงเหลือ)`,
        "90d": `เปิด PRO +90 วัน (${nextDaysLeft ?? 90} วันคงเหลือ)`,
        "365d": `เปิด PRO +365 วัน (${nextDaysLeft ?? 365} วันคงเหลือ)`,
        lifetime: "เปิดสิทธิ์ 👑 PRO ถาวร",
        revoke: "ปลดสิทธิ์ PRO",
      };
      showNotice("ok", `[${arenaName}] ${labelMap[mode]} ให้ ${p.display_name} เรียบร้อย`);
    });
  };

  const handleAddCredits = (p: UnifiedArenaProfile, delta: number) => {
    const key = rowKey(p);
    const arenaName = arenaMetaMap.get(p.arena_slug)?.name || p.arena_slug;
    setBusyKey(key);
    startTransition(async () => {
      const res = await addArenaCredits(p.arena_slug, p.user_id, delta);
      setBusyKey(null);
      if ("error" in res && res.error) {
        showNotice("err", `เติมเครดิตไม่สำเร็จ: ${res.error}`);
        return;
      }
      const nextCredits = res.credits ?? (p.credits || 0) + delta;
      setProfiles((prev) =>
        prev.map((item) =>
          item.arena_slug === p.arena_slug && item.user_id === p.user_id
            ? { ...item, credits: nextCredits }
            : item
        )
      );
      showNotice(
        "ok",
        `[${arenaName}] เติมเครดิต +${delta} ข้อให้ ${p.display_name} (คงเหลือ ${nextCredits} ข้อ)`
      );
    });
  };

  const handleToggleEbook = (p: UnifiedArenaProfile) => {
    const key = rowKey(p);
    const nextUnlocked = !p.unlocked_ebook;
    const arenaName = arenaMetaMap.get(p.arena_slug)?.name || p.arena_slug;
    setBusyKey(key);
    startTransition(async () => {
      const res = await toggleArenaEbook(p.arena_slug, p.user_id, nextUnlocked);
      setBusyKey(null);
      if ("error" in res && res.error) {
        showNotice("err", `อัปเดตสิทธิ์ E-Book ไม่สำเร็จ: ${res.error}`);
        return;
      }
      setProfiles((prev) =>
        prev.map((item) =>
          item.arena_slug === p.arena_slug && item.user_id === p.user_id
            ? { ...item, unlocked_ebook: nextUnlocked }
            : item
        )
      );
      showNotice(
        "ok",
        nextUnlocked
          ? `[${arenaName}] 📚 ปลดล็อก Living E-Book ให้ ${p.display_name} เรียบร้อย`
          : `[${arenaName}] ปิดสิทธิ์ E-Book ของ ${p.display_name} แล้ว`
      );
    });
  };

  const handleToggleMajor = (
    p: UnifiedArenaProfile,
    majorKey: string,
    majorLabel: string
  ) => {
    const key = rowKey(p);
    setBusyKey(key);
    startTransition(async () => {
      const res = await toggleKruRankMajor(p.user_id, majorKey);
      setBusyKey(null);
      if ("error" in res && res.error) {
        showNotice("err", `อัปเดตวิชาเอกไม่สำเร็จ: ${res.error}`);
        return;
      }
      const nextMajors = res.unlocked_majors ?? p.unlocked_majors;
      setProfiles((prev) =>
        prev.map((item) =>
          item.arena_slug === "krurank" && item.user_id === p.user_id
            ? { ...item, unlocked_majors: nextMajors }
            : item
        )
      );
      showNotice(
        "ok",
        res.unlocked
          ? `ปลดล็อก ${majorLabel} ให้ ${p.display_name} แล้ว`
          : `ปิดสิทธิ์ ${majorLabel} ของ ${p.display_name} แล้ว`
      );
    });
  };

  const formatDate = (iso: string) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString("th-TH", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso.slice(0, 10);
    }
  };

  const formatShortDate = (iso: string | null) => {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "2-digit",
      });
    } catch {
      return iso.slice(0, 10);
    }
  };

  const currentArenaMeta =
    selectedArena === "all" ? null : arenaMetaMap.get(selectedArena) ?? null;

  return (
    <div className="space-y-5 font-prompt">
      {/* Toast Feedback */}
      {toast && (
        <div
          className={`fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 rounded-2xl px-4 py-3 shadow-lg border text-xs sm:text-sm font-semibold flex items-center gap-2 ${
            toast.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* 10-Arena Selector Hub */}
      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
              <span>ศูนย์ปลดล็อกสิทธิ์ครบทั้ง {ADMIN_ARENAS.length} สนามสอบ</span>
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              เลือกสนามสอบที่ลูกค้าสมัคร หรือกด &quot;รวมทุกสนาม&quot; เพื่อค้นหาชื่อ/อีเมลข้ามทุกสนามได้ทันที
            </p>
          </div>
          <div className="flex items-center gap-2">
            {currentArenaMeta && (
              <a
                href={currentArenaMeta.path}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] px-3 py-1.5 rounded-xl transition-colors"
              >
                <span>เปิด {currentArenaMeta.name}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <a
              href="https://supabase.com/dashboard/project/orjizgjkknluzuinyzri/editor"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold bg-[#FAF8F5] hover:bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1] px-3 py-1.5 rounded-xl transition-colors"
            >
              <span>Supabase</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Arena Pills Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {/* All Arenas Button */}
          <button
            type="button"
            onClick={() => setSelectedArena("all")}
            className={`text-left rounded-2xl p-2.5 border transition-all cursor-pointer ${
              selectedArena === "all"
                ? "bg-[#0F172A] border-[#0F172A] text-white shadow-sm"
                : "bg-[#FAF8F5] border-[#E2E8F0] text-[#0F172A] hover:border-[#2563EB]"
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-extrabold flex items-center gap-1 truncate">
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>รวมทุกสนาม</span>
              </span>
              <span
                className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded-full tabular-nums ${
                  selectedArena === "all"
                    ? "bg-white/20 text-white"
                    : "bg-white text-[#1D4ED8] border border-[#BFDBFE]"
                }`}
              >
                {profiles.length}
              </span>
            </div>
            <div
              className={`text-[10px] mt-1 ${
                selectedArena === "all" ? "text-slate-300" : "text-[#64748B]"
              }`}
            >
              PRO {profiles.filter((p) => p.is_pro).length} • มีผู้ใช้ {stats.activeArenasCount}/
              {ADMIN_ARENAS.length} สนาม
            </div>
          </button>

          {/* Individual Arena Buttons */}
          {ADMIN_ARENAS.map((arena) => {
            const c = perArenaCounts.get(arena.slug) || { total: 0, pro: 0 };
            const isActive = selectedArena === arena.slug;
            const ready = tableReadyMap.get(arena.slug) !== false;
            return (
              <button
                key={arena.slug}
                type="button"
                onClick={() => setSelectedArena(arena.slug)}
                className={`text-left rounded-2xl p-2.5 border transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#2563EB] border-[#2563EB] text-white shadow-sm"
                    : c.total > 0
                    ? "bg-white border-[#CBD5E1] text-[#0F172A] hover:border-[#2563EB]"
                    : "bg-[#FAF8F5]/70 border-[#E2E8F0] text-[#64748B] hover:border-[#94A3B8]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold truncate">
                    {arena.emoji} {arena.name}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded-full tabular-nums shrink-0 ${
                      isActive
                        ? "bg-white/20 text-white"
                        : c.total > 0
                        ? `${arena.accentBg} ${arena.accentText}`
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {c.total}
                  </span>
                </div>
                <div
                  className={`text-[10px] mt-1 truncate ${
                    isActive ? "text-blue-100" : "text-[#64748B]"
                  }`}
                >
                  {!ready
                    ? "ยังไม่สร้างตาราง"
                    : c.pro > 0
                    ? `${arena.subtitle} • 👑 ${c.pro}`
                    : arena.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Channel Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFFDF7] border border-[#E2E8F0] rounded-2xl px-3.5 py-2.5 text-xs text-[#475569]">
        <div>
          ขอบเขตที่ดูอยู่:{" "}
          <strong className="text-[#0F172A]">
            {currentArenaMeta
              ? `${currentArenaMeta.emoji} ${currentArenaMeta.name} (${currentArenaMeta.subtitle})`
              : `🌐 รวมทั้ง ${ADMIN_ARENAS.length} สนามสอบ`}
          </strong>
        </div>
        <div>
          ช่องทางสมัคร: <strong className="text-[#14532D]">LINE {stats.lineCount}</strong> •{" "}
          <strong className="text-[#1D4ED8]">Google {stats.googleCount}</strong> •{" "}
          <span>อื่นๆ {Math.max(0, stats.total - stats.lineCount - stats.googleCount)}</span>
        </div>
      </div>

      {/* 4 Mobile-First KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#475569] mb-1">
            <span>สมาชิกในมุมมองนี้</span>
            <Users className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {stats.total}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">
            {currentArenaMeta ? `บัญชีใน ${currentArenaMeta.name}` : "รวมทุกสนามสอบ"}
          </div>
        </div>

        <div className="bg-[#FEF9EF] border border-[#FDE68A] rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#92400E] mb-1">
            <span>สมาชิก PRO ที่ใช้งานได้</span>
            <Crown className="w-4 h-4 text-[#D97706]" />
          </div>
          <div className="text-2xl font-extrabold text-[#78350F] tabular-nums">
            {stats.proCount}
          </div>
          <div className="text-[11px] text-[#92400E] mt-0.5">
            {stats.total > 0
              ? `คิดเป็น ${Math.round((stats.proCount / stats.total) * 100)}% ของสมาชิก`
              : "ยังไม่มีสมาชิก PRO"}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#475569] mb-1">
            <span>PRO หมดอายุแล้ว</span>
            <Clock className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {stats.expiredCount}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">
            กดปุ่ม +30/+90/+365 วันต่ออายุได้ทันที
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#475569] mb-1">
            <span>เครดิตคงเหลือรวม</span>
            <Zap className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {stats.totalCredits.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">ข้อซ้อมเพิ่ม (Legacy Credits)</div>
        </div>
      </div>

      {/* Member Directory + 1-Click PRO/Day-Pack Controls */}
      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
            👥 รายชื่อผู้สมัคร{" "}
            {currentArenaMeta ? `${currentArenaMeta.emoji} ${currentArenaMeta.name}` : "ทุกสนามสอบ"} (
            {filteredProfiles.length} คน)
          </h2>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                ["all", "ทั้งหมด"],
                ["pro", "👑 PRO"],
                ["free", "ฟรี"],
                ["expired", "⏰ หมดอายุ"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  filter === key
                    ? "bg-[#2563EB] text-white"
                    : "bg-[#FAF8F5] text-[#475569] border border-[#E2E8F0] hover:bg-[#EFF6FF]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อเล่น, อีเมล, ชื่อสนามสอบ, วิชาเอก หรือเขตพื้นที่..."
            className="w-full min-h-[42px] bg-[#FAF8F5] border border-[#CBD5E1] focus:border-[#2563EB] rounded-xl pl-10 pr-3.5 py-2 text-xs sm:text-sm text-[#0F172A] focus:outline-none"
          />
        </div>

        {/* Member Cards */}
        {filteredProfiles.length === 0 ? (
          <div className="text-center py-8 text-xs sm:text-sm text-[#64748B] bg-[#FAF8F5] rounded-2xl border border-dashed border-[#CBD5E1] px-4">
            {currentArenaMeta && tableReadyMap.get(currentArenaMeta.slug) === false
              ? `ตาราง ${currentArenaMeta.table} ยังไม่ได้รันสร้างใน Supabase หรือยังไม่มีผู้สมัครครับ`
              : "ไม่พบรายชื่อผู้สมัครที่ตรงกับเงื่อนไข — หากลูกค้าเพิ่งโอน ให้ลูกค้ากดล็อกอินเข้าเว็บสนามสอบ 1 ครั้งแล้วรีเฟรชหน้านี้ครับ"}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredProfiles.map((p) => {
              const acc =
                p.answered > 0 ? Math.round((p.correct / p.answered) * 100) : 0;
              const key = rowKey(p);
              const isBusy = busyKey === key;
              const arena = arenaMetaMap.get(p.arena_slug);

              return (
                <div
                  key={key}
                  className={`rounded-2xl p-3.5 sm:p-4 border space-y-2.5 transition-colors ${
                    p.is_pro
                      ? "bg-[#FEF9EF]/65 border-[#FDE68A]"
                      : p.is_pro_expired
                      ? "bg-rose-50/40 border-rose-200"
                      : "bg-[#FAF8F5] border-[#E2E8F0]"
                  }`}
                >
                  {/* Top Row: Arena Tag + Name + Status Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {arena && (
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${arena.accentBg} ${arena.accentBorder} ${arena.accentText}`}
                          >
                            {arena.emoji} {arena.name}
                          </span>
                        )}
                        <span className="font-extrabold text-sm text-[#0F172A] truncate">
                          {p.display_name}
                        </span>
                        {p.is_pro ? (
                          <span className="text-[11px] font-extrabold bg-[#F59E0B] text-[#0F172A] px-2 py-0.5 rounded-full">
                            {p.pro_days_left !== null
                              ? `👑 PRO • เหลือ ${p.pro_days_left} วัน`
                              : "👑 PRO ถาวร"}
                          </span>
                        ) : p.is_pro_expired ? (
                          <span className="text-[11px] font-extrabold bg-rose-100 text-rose-800 border border-rose-200 px-2 py-0.5 rounded-full">
                            ⏰ PRO หมดอายุแล้ว
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold bg-white text-[#475569] border border-[#E2E8F0] px-2 py-0.5 rounded-full">
                            ฟรี
                          </span>
                        )}
                        {p.unlocked_ebook && (
                          <span className="text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full">
                            📚 E-Book
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                            p.provider === "line"
                              ? "bg-[#DCFCE7] text-[#14532D]"
                              : p.provider === "google"
                              ? "bg-[#EFF6FF] text-[#1D4ED8]"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {p.provider === "line"
                            ? "LINE"
                            : p.provider === "google"
                            ? "Google"
                            : "อีเมล"}
                        </span>
                      </div>

                      {(p.subtitle_primary || p.subtitle_secondary) && (
                        <div className="text-xs text-[#475569] mt-1">
                          {[p.subtitle_primary, p.subtitle_secondary]
                            .filter(Boolean)
                            .join(" • ")}
                        </div>
                      )}
                      {p.email && !p.email.endsWith("@line.aiaon.tech") && (
                        <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {p.email}
                        </div>
                      )}
                      {p.pro_expires_at && (
                        <div className="text-[11px] text-[#92400E] mt-0.5">
                          วันหมดอายุ PRO: {formatShortDate(p.pro_expires_at)}
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] text-[#64748B] whitespace-nowrap shrink-0">
                      {formatDate(p.updated_at)}
                    </span>
                  </div>

                  {/* Stats Row */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#334155] pt-1 border-t border-[#E2E8F0]/80">
                    <span>
                      ซ้อมแล้ว <strong className="tabular-nums">{p.answered}</strong> ข้อ (แม่น{" "}
                      <strong className="text-emerald-700 tabular-nums">{acc}%</strong>)
                    </span>
                    <span>
                      เครดิต <strong className="text-[#1D4ED8] tabular-nums">{p.credits}</strong> ข้อ
                    </span>
                    <span>🔥 {p.streak} วัน</span>
                  </div>

                  {/* 1-Click Day-Pack & PRO Controls */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSetPro(p, "30d")}
                      className="min-h-[36px] rounded-xl text-xs font-extrabold px-3 py-1.5 bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? "..." : "+30 วัน"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSetPro(p, "90d")}
                      className="min-h-[36px] rounded-xl text-xs font-extrabold px-3 py-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? "..." : "⭐ +90 วัน"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSetPro(p, "365d")}
                      className="min-h-[36px] rounded-xl text-xs font-extrabold px-3 py-1.5 bg-[#0F172A] hover:bg-[#1E293B] text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? "..." : "+365 วัน"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSetPro(p, "lifetime")}
                      className="min-h-[36px] rounded-xl text-xs font-bold px-3 py-1.5 bg-white hover:bg-[#FEF9EF] text-[#92400E] border border-[#FCD34D] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? "..." : "👑 PRO ถาวร"}
                    </button>
                    {p.arena_slug === "tgatpro" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleEbook(p)}
                        className={`min-h-[36px] rounded-xl text-xs font-extrabold px-3 py-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                          p.unlocked_ebook
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs"
                            : "bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300"
                        }`}
                      >
                        {isBusy
                          ? "..."
                          : p.unlocked_ebook
                          ? "✓ E-Book เปิดแล้ว"
                          : "📚 เปิด E-Book"}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAddCredits(p, 100)}
                      className="min-h-[36px] rounded-xl text-xs font-bold px-3 py-1.5 bg-white hover:bg-[#EFF6FF] text-[#2563EB] border border-[#CBD5E1] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      ⚡ +100 ข้อ
                    </button>
                    {(p.is_pro || p.is_pro_expired) && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSetPro(p, "revoke")}
                        className="min-h-[36px] rounded-xl text-xs font-bold px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        ปลด PRO
                      </button>
                    )}
                  </div>

                  {/* KruRank-Only: 14 Major Add-on Pills */}
                  {p.arena_slug === "krurank" && (
                    <div className="pt-1.5 border-t border-[#E2E8F0]/70">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#64748B] mb-1.5">
                        <span>🎓 ปลดล็อกวิชาเอก Add-on (แตะเปิด/ปิดได้ทันที):</span>
                        <span className="font-bold text-[#1D4ED8] tabular-nums shrink-0">
                          {(p.unlocked_majors || []).length}/{MAJOR_PILLS.length} เอก
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {MAJOR_PILLS.map((m) => {
                          const unlocked = (p.unlocked_majors || []).includes(m.key);
                          return (
                            <button
                              key={m.key}
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleMajor(p, m.key, m.label)}
                              className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                                unlocked
                                  ? "bg-emerald-600 text-white shadow-2xs"
                                  : "bg-white text-[#475569] border border-[#CBD5E1] hover:border-[#2563EB]"
                              }`}
                            >
                              {unlocked ? `✓ ${m.label}` : m.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top 5 KruRank Major Demand Votes (show when viewing All or KruRank) */}
      {(selectedArena === "all" || selectedArena === "krurank") && (
        <div className="bg-white border border-[#E2E8F0] rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A] flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-[#2563EB]" />
              <span>Top 5 วิชาเอก KruRank ที่ครูโหวตอยากให้เปิดขายก่อน</span>
            </h2>
            <span className="text-xs font-bold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] px-2.5 py-0.5 rounded-full">
              รวม {kruTotalVotes} โหวต
            </span>
          </div>

          {kruMajorVotes.length === 0 ? (
            <p className="text-xs text-[#64748B] py-2">ยังไม่มีผลโหวตวิชาเอกเข้ามาครับ</p>
          ) : (
            <div className="space-y-2.5">
              {kruMajorVotes.slice(0, 5).map((item, idx) => {
                const pct =
                  kruTotalVotes > 0 ? Math.round((item.count / kruTotalVotes) * 100) : 0;
                return (
                  <div key={item.major}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#0F172A]">
                        {idx + 1}. วิชาเอก{item.major}
                      </span>
                      <span className="font-bold text-[#1D4ED8] tabular-nums">
                        {item.count} คน ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          idx === 0 ? "bg-[#2563EB]" : "bg-[#F59E0B]"
                        }`}
                        style={{ width: `${Math.max(8, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
