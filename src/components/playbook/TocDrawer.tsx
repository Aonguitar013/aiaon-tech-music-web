"use client";

import React from "react";
import {
  BookOpen,
  List,
  X,
  Lock,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { PLAYBOOK_CHAPTERS } from "@/data/playbook/ai-teacher-playbook-data";

interface TocDrawerProps {
  themeMode: "light" | "dark";
  activeSectionId: string;
  isUnlocked: boolean;
  isOpenMobile: boolean;
  onOpenMobile: () => void;
  onCloseMobile: () => void;
  onJumpTo: (elementId: string) => void;
  progressPercent: number;
}

export function TocDrawer({
  themeMode,
  activeSectionId,
  isUnlocked,
  isOpenMobile,
  onOpenMobile,
  onCloseMobile,
  onJumpTo,
  progressPercent,
}: TocDrawerProps) {
  const isDark = themeMode === "dark";
  const renderNavList = (closeOnSelect: boolean) => (
    <nav className="space-y-2 font-prompt" aria-label="สารบัญหนังสือ">
      {/* Prologue Item */}
      <button
        type="button"
        onClick={() => {
          onJumpTo("chapter-prologue");
          if (closeOnSelect) onCloseMobile();
        }}
        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
          activeSectionId === "chapter-prologue"
            ? "bg-[#0E7490] text-white shadow-2xs"
            : "hover:opacity-85"
        }`}
        style={
          activeSectionId !== "chapter-prologue"
            ? { color: "var(--pb-heading)", backgroundColor: "var(--pb-subtle)" }
            : undefined
        }
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#F59E0B]" />
          <span className="truncate">ปฐมบท: Creative Laziness</span>
        </span>
        <span className="text-[10px] opacity-80 shrink-0">ฟรี</span>
      </button>

      {/* 5 Chapters + Subgroups */}
      {PLAYBOOK_CHAPTERS.map((ch) => {
        const chDomId = `chapter-${ch.id}`;
        const isChActive = activeSectionId === chDomId || activeSectionId.startsWith(`${ch.id}-`);
        const chUnlocked = isUnlocked || ch.number === 1;

        return (
          <div
            key={ch.id}
            className="rounded-2xl border p-2 transition"
            style={{
              backgroundColor: "var(--pb-card)",
              borderColor: isChActive ? "var(--pb-teal)" : "var(--pb-border)",
            }}
          >
            <button
              type="button"
              onClick={() => {
                onJumpTo(chDomId);
                if (closeOnSelect) onCloseMobile();
              }}
              className="w-full text-left px-2 py-1.5 rounded-lg flex items-start justify-between gap-2 cursor-pointer"
            >
              <div className="min-w-0">
                <div
                  className="text-[10px] pb-mono-font font-bold"
                  style={{ color: "var(--pb-teal)" }}
                >
                  บทที่ {ch.number} ({ch.promptRange})
                </div>
                <div
                  className="text-xs font-extrabold leading-snug line-clamp-2"
                  style={{ color: "var(--pb-heading)" }}
                >
                  {ch.title}
                </div>
              </div>
              {chUnlocked ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-1" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-[#F59E0B] shrink-0 mt-1" />
              )}
            </button>

            {/* Sub-group jump links */}
            <div className="mt-1 pl-2 border-l space-y-1" style={{ borderColor: "var(--pb-border)" }}>
              {ch.subGroups.map((sg) => (
                <button
                  key={sg.id}
                  type="button"
                  onClick={() => {
                    onJumpTo(`subgroup-${sg.id}`);
                    if (closeOnSelect) onCloseMobile();
                  }}
                  className="w-full text-left px-2 py-1 rounded-md text-[11px] flex items-center justify-between gap-1 hover:underline cursor-pointer"
                  style={{
                    color:
                      activeSectionId === sg.id
                        ? "var(--pb-teal)"
                        : "var(--pb-muted)",
                    fontWeight: activeSectionId === sg.id ? 700 : 500,
                  }}
                >
                  <span className="truncate">{sg.label}</span>
                  <span className="pb-mono-font text-[10px] opacity-75 shrink-0">
                    {sg.rangeLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {/* Special Page 65: Printable Teacher Desk Cheat Sheet */}
      <button
        type="button"
        onClick={() => {
          onJumpTo("chapter-cheatsheet");
          if (closeOnSelect) onCloseMobile();
        }}
        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition cursor-pointer border ${
          activeSectionId === "chapter-cheatsheet"
            ? "bg-[#0E7490] text-white border-[#0E7490]"
            : "hover:opacity-85"
        }`}
        style={
          activeSectionId !== "chapter-cheatsheet"
            ? {
                color: "var(--pb-heading)",
                backgroundColor: "var(--pb-amber-soft)",
                borderColor: "var(--pb-amber-border)",
              }
            : undefined
        }
      >
        <span className="truncate">📌 หน้า 65: โพยลัดแปะโต๊ะครู</span>
        <span className="text-[10px] font-mono shrink-0">QR A4</span>
      </button>
    </nav>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="pb-no-print hidden lg:block w-72 shrink-0">
        <div
          className="sticky top-28 rounded-3xl border p-4 max-h-[calc(100vh-8.5rem)] overflow-y-auto"
          style={{
            backgroundColor: "var(--pb-card)",
            borderColor: "var(--pb-border)",
            boxShadow: "var(--pb-shadow)",
          }}
        >
          <div className="mb-3 pb-3 border-b space-y-2" style={{ borderColor: "var(--pb-border)" }}>
            <img
              src={
                isDark
                  ? "/brand/svg/aiaon-tech_lockup_horizontal_fullcolor-on-dark.svg"
                  : "/brand/svg/aiaon-tech_lockup_horizontal_fullcolor-on-light.svg"
              }
              alt="AiAon Tech Publishing"
              className="h-6 w-auto object-contain"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" style={{ color: "var(--pb-teal)" }} />
                <span className="font-prompt text-[11px] font-extrabold uppercase tracking-wider" style={{ color: "var(--pb-muted)" }}>
                  สารบัญ 5 บท (100 ข้อ)
                </span>
              </div>
              <span className="pb-mono-font text-[11px] font-bold" style={{ color: "var(--pb-teal)" }}>
                {Math.round(progressPercent)}%
              </span>
            </div>
          </div>
          {renderNavList(false)}
        </div>
      </aside>

      {/* Mobile Floating TOC Trigger Pill (375px Safe) */}
      <div className="pb-no-print lg:hidden fixed bottom-20 left-4 z-40">
        <button
          type="button"
          onClick={onOpenMobile}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0F172A] text-white border border-slate-700 shadow-lg font-prompt text-xs font-extrabold cursor-pointer active:scale-95"
        >
          <List className="w-4 h-4 text-[#F59E0B]" />
          <span>สารบัญ 5 บท ({Math.round(progressPercent)}%)</span>
        </button>
      </div>

      {/* Mobile Slide-Up Drawer */}
      {isOpenMobile && (
        <div
          className="pb-no-print lg:hidden fixed inset-0 z-50 flex items-end justify-center"
          onClick={onCloseMobile}
        >
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs" />
          <div
            className="relative z-10 w-full max-h-[82vh] rounded-t-3xl border-t p-4 overflow-y-auto"
            style={{
              backgroundColor: "var(--pb-canvas)",
              borderColor: "var(--pb-border)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3 pb-2.5 border-b" style={{ borderColor: "var(--pb-border)" }}>
              <span className="font-prompt text-sm font-extrabold" style={{ color: "var(--pb-heading)" }}>
                📑 สารบัญข้ามบทด่วน (100 คำสั่ง AI)
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-full border cursor-pointer"
                style={{
                  backgroundColor: "var(--pb-card)",
                  borderColor: "var(--pb-border)",
                  color: "var(--pb-heading)",
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderNavList(true)}
          </div>
        </div>
      )}
    </>
  );
}
