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
} from "lucide-react";
import {
  toggleKruRankPro,
  addKruRankCredits,
  toggleKruRankMajor,
} from "@/app/dashboard/admin/actions";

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

export interface KruRankAdminProfile {
  user_id: string;
  display_name: string;
  major: string;
  area: string;
  is_pro: boolean;
  credits: number;
  answered: number;
  correct: number;
  streak: number;
  unlocked_majors: string[];
  updated_at: string;
  provider: "line" | "google" | "email";
  email?: string;
}

export interface KruRankMajorVoteStat {
  major: string;
  count: number;
}

interface Props {
  initialProfiles: KruRankAdminProfile[];
  majorVotes: KruRankMajorVoteStat[];
  totalVotes: number;
}

export function KruRankAdminPanel({
  initialProfiles,
  majorVotes,
  totalVotes,
}: Props) {
  const [profiles, setProfiles] = useState<KruRankAdminProfile[]>(initialProfiles);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pro" | "free" | "credits">("all");
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [, startTransition] = useTransition();

  const stats = useMemo(() => {
    const total = profiles.length;
    const proCount = profiles.filter((p) => p.is_pro).length;
    const creditHolders = profiles.filter((p) => p.credits > 0).length;
    const totalCredits = profiles.reduce((s, p) => s + (p.credits || 0), 0);
    const lineCount = profiles.filter((p) => p.provider === "line").length;
    const googleCount = profiles.filter((p) => p.provider === "google").length;
    return { total, proCount, creditHolders, totalCredits, lineCount, googleCount };
  }, [profiles]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (filter === "pro" && !p.is_pro) return false;
      if (filter === "free" && p.is_pro) return false;
      if (filter === "credits" && (p.credits || 0) <= 0) return false;
      if (!q) return true;
      return (
        p.display_name.toLowerCase().includes(q) ||
        p.major.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        (p.email || "").toLowerCase().includes(q)
      );
    });
  }, [profiles, search, filter]);

  const showNotice = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const handleTogglePro = (p: KruRankAdminProfile) => {
    const nextPro = !p.is_pro;
    setBusyUserId(p.user_id);
    startTransition(async () => {
      const res = await toggleKruRankPro(p.user_id, nextPro);
      setBusyUserId(null);
      if ("error" in res && res.error) {
        showNotice("err", `อัปเดตไม่สำเร็จ: ${res.error}`);
        return;
      }
      setProfiles((prev) =>
        prev.map((item) =>
          item.user_id === p.user_id ? { ...item, is_pro: nextPro } : item
        )
      );
      showNotice(
        "ok",
        nextPro
          ? `เปิดสิทธิ์ 👑 PRO ให้ ${p.display_name} เรียบร้อย`
          : `ปลดสิทธิ์ PRO ของ ${p.display_name} แล้ว`
      );
    });
  };

  const handleAddCredits = (p: KruRankAdminProfile, delta: number) => {
    setBusyUserId(p.user_id);
    startTransition(async () => {
      const res = await addKruRankCredits(p.user_id, delta);
      setBusyUserId(null);
      if ("error" in res && res.error) {
        showNotice("err", `เติมเครดิตไม่สำเร็จ: ${res.error}`);
        return;
      }
      const nextCredits = res.credits ?? (p.credits || 0) + delta;
      setProfiles((prev) =>
        prev.map((item) =>
          item.user_id === p.user_id ? { ...item, credits: nextCredits } : item
        )
      );
      showNotice(
        "ok",
        `เติมเครดิต +${delta} ข้อให้ ${p.display_name} (คงเหลือ ${nextCredits} ข้อ)`
      );
    });
  };

  const handleToggleMajor = (p: KruRankAdminProfile, majorKey: string, majorLabel: string) => {
    setBusyUserId(p.user_id);
    startTransition(async () => {
      const res = await toggleKruRankMajor(p.user_id, majorKey);
      setBusyUserId(null);
      if ("error" in res && res.error) {
        showNotice("err", `อัปเดตวิชาเอกไม่สำเร็จ: ${res.error}`);
        return;
      }
      const nextMajors = res.unlocked_majors ?? p.unlocked_majors;
      setProfiles((prev) =>
        prev.map((item) =>
          item.user_id === p.user_id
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

  return (
    <div className="space-y-5 font-prompt">
      {/* Toast Feedback */}
      {toast && (
        <div
          className={`fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 rounded-2xl px-4 py-3 shadow-lg border text-xs sm:text-sm font-semibold flex items-center gap-2 ${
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

      {/* Quick Action Links */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFFDF7] border border-[#E2E8F0] rounded-2xl p-3">
        <div className="text-xs text-[#475569]">
          ช่องทางสมัคร: <strong className="text-[#052E16]">LINE {stats.lineCount}</strong> •{" "}
          <strong className="text-[#1D4ED8]">Google {stats.googleCount}</strong> •{" "}
          <span>อื่นๆ {Math.max(0, stats.total - stats.lineCount - stats.googleCount)}</span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/krurank"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] px-3 py-1.5 rounded-xl transition-colors"
          >
            <span>เปิดหน้า KruRank</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://supabase.com/dashboard/project/orjizgjkknluzuinyzri/editor"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] px-3 py-1.5 rounded-xl transition-colors"
          >
            <span>Supabase</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* 4 Mobile-First KPI Cards (2x2 on phone, 4-col on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#475569] mb-1">
            <span>สมาชิกทั้งหมด</span>
            <Users className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {stats.total}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">บัญชีใน KruRank</div>
        </div>

        <div className="bg-[#FEF9EF] border border-[#FDE68A] rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#92400E] mb-1">
            <span>สมาชิก PRO</span>
            <Crown className="w-4 h-4 text-[#D97706]" />
          </div>
          <div className="text-2xl font-extrabold text-[#78350F] tabular-nums">
            {stats.proCount}
          </div>
          <div className="text-[11px] text-[#92400E] mt-0.5">
            ประมาณ {(stats.proCount * 199).toLocaleString()} ฿
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#475569] mb-1">
            <span>ผู้มีเครดิต</span>
            <Zap className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {stats.creditHolders}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">
            คงเหลือรวม {stats.totalCredits.toLocaleString()} ข้อ
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#475569] mb-1">
            <span>โหวตวิชาเอก</span>
            <BarChart3 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {totalVotes}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">Demand จากผู้สอบ</div>
        </div>
      </div>

      {/* Top 5 Major Demand Votes */}
      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A] flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-[#2563EB]" />
            <span>Top 5 วิชาเอกที่ครูโหวตอยากให้เปิดขายก่อน</span>
          </h2>
          <span className="text-xs font-bold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] px-2.5 py-0.5 rounded-full">
            รวม {totalVotes} โหวต
          </span>
        </div>

        {majorVotes.length === 0 ? (
          <p className="text-xs text-[#64748B] py-2">
            ยังไม่มีผลโหวตวิชาเอกเข้ามาครับ
          </p>
        ) : (
          <div className="space-y-2.5">
            {majorVotes.slice(0, 5).map((item, idx) => {
              const pct = totalVotes > 0 ? Math.round((item.count / totalVotes) * 100) : 0;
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

      {/* Member Directory + 1-Click PRO/Credits Controls */}
      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
            👥 รายชื่อผู้สมัคร KruRank ({filteredProfiles.length} คน)
          </h2>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                ["all", "ทั้งหมด"],
                ["pro", "👑 PRO"],
                ["free", "ฟรี"],
                ["credits", "⚡ มีเครดิต"],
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
            placeholder="ค้นหาชื่อเล่น, วิชาเอก, เขต สพม./สพป. หรืออีเมล..."
            className="w-full min-h-[42px] bg-[#FAF8F5] border border-[#CBD5E1] focus:border-[#2563EB] rounded-xl pl-10 pr-3.5 py-2 text-xs sm:text-sm text-[#0F172A] focus:outline-none"
          />
        </div>

        {/* Mobile-First Cards List */}
        {filteredProfiles.length === 0 ? (
          <div className="text-center py-8 text-xs sm:text-sm text-[#64748B] bg-[#FAF8F5] rounded-2xl border border-dashed border-[#CBD5E1]">
            ไม่พบรายชื่อที่ตรงกับเงื่อนไขครับ
          </div>
        ) : (
          <div className="space-y-3">
            {filteredProfiles.map((p) => {
              const acc =
                p.answered > 0 ? Math.round((p.correct / p.answered) * 100) : 0;
              const isBusy = busyUserId === p.user_id;
              return (
                <div
                  key={p.user_id}
                  className={`rounded-2xl p-3.5 border space-y-2.5 transition-colors ${
                    p.is_pro
                      ? "bg-[#FEF9EF]/60 border-[#FDE68A]"
                      : "bg-[#FAF8F5] border-[#E2E8F0]"
                  }`}
                >
                  {/* Top Row: Name + Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-extrabold text-sm text-[#0F172A] truncate">
                          {p.display_name}
                        </span>
                        {p.is_pro ? (
                          <span className="text-[11px] font-extrabold bg-[#F59E0B] text-[#0F172A] px-2 py-0.5 rounded-full">
                            👑 PRO
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold bg-white text-[#475569] border border-[#E2E8F0] px-2 py-0.5 rounded-full">
                            ฟรี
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
                      <div className="text-xs text-[#475569] mt-1">
                        {p.major} • {p.area}
                      </div>
                      {p.email && !p.email.endsWith("@line.aiaon.tech") && (
                        <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {p.email}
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

                  {/* 1-Click Admin Controls */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleTogglePro(p)}
                      className={`min-h-[40px] rounded-xl text-xs font-extrabold px-3 py-2 transition-colors cursor-pointer disabled:opacity-50 ${
                        p.is_pro
                          ? "bg-white hover:bg-rose-50 text-rose-700 border border-rose-200"
                          : "bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] shadow-2xs"
                      }`}
                    >
                      {isBusy
                        ? "กำลังอัปเดต..."
                        : p.is_pro
                        ? "ปลดสิทธิ์ PRO"
                        : "👑 เปิด PRO (1 คลิก)"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAddCredits(p, 100)}
                      className="min-h-[40px] rounded-xl text-xs font-bold px-3 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? "กำลังอัปเดต..." : "⚡ เติม +100 ข้อ"}
                    </button>
                  </div>

                  {/* 1-Click Major Add-on Unlock Pills (All 14 Majors) */}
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
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
