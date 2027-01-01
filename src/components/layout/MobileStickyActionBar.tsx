"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Search,
  Trophy,
  Database,
  PawPrint,
  X,
  ChevronRight,
  ExternalLink,
  Target,
  Palette,
} from "lucide-react";
import { FaLine } from "react-icons/fa6";
import { useCommandMenu } from "@/components/command-menu/CommandMenuProvider";
import { TEACHER_QUICK_ACTIONS } from "@/components/command-menu/teacherQuickActions";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import { getLineOrderUrl } from "@/lib/line";

export function MobileStickyActionBar() {
  const pathname = usePathname() || "/";
  const { open: openCommandMenu } = useCommandMenu();
  const { lang, t } = useSiteLang();
  const [showConcierge, setShowConcierge] = useState(false);

  // Dynamic context-aware LINE CTA button config
  const lineConfig = useMemo(() => {
    const isEn = lang === "en";
    if (pathname.startsWith("/edu")) {
      return {
        label: isEn ? "Order Kids Books / Ask Kru Aon" : "สั่งสื่อเด็ก / ปรึกษาครูอ้น",
        badge: "AiAon Edu-Verse 🐾",
        message: isEn
          ? "Hi Kru Aon! I'm interested in AiAon Edu-Verse screen-free kids activity books & storybooks. Could you recommend a set for my child's age? 🐾🙏"
          : "สวัสดีครับครูอ้น สนใจสื่อกิจกรรมไร้จอ & นิทานภาพแก๊ง 6 แมว AiAon Edu-Verse ครับ รบกวนแนะนำชุดที่เหมาะกับวัยลูกด้วยครับ 🐾🙏",
      };
    }
    if (pathname.startsWith("/ebooks") || pathname.startsWith("/playbook")) {
      return {
        label: isEn ? "Order E-Books / Get Magic Link" : "สั่ง E-Book / ขอ Magic Link",
        badge: "AiAon E-Books 📚",
        message: isEn
          ? "Hi Kru Aon! I'm interested in your AI Teacher E-Books / Playbook. Could you share details and how to unlock? 🙏"
          : "สวัสดีครับครูอ้น สนใจสั่งซื้อ E-Book สื่อการสอน AI ครับ รบกวนขอรายละเอียดและวิธีสั่งซื้อด้วยครับ 🙏",
      };
    }
    if (pathname.startsWith("/freebies")) {
      return {
        label: isEn ? "Get Freebies Unlock Code" : "ขอรหัสปลดล็อกไฟล์ฟรี",
        badge: isEn ? "Freebies Vault 0 THB 🎁" : "คลังของแจกฟรี 0฿ 🎁",
        message: isEn
          ? "Hi Kru Aon! I'd like to get the unlock code and download links for the Freebies Vault 🎁🙏"
          : "สวัสดีครับครูอ้น ขอรับรหัสปลดล็อกและลิงก์ดาวน์โหลดคลังของแจกฟรี (Freebies) ครับ 🎁🙏",
      };
    }
    if (pathname.startsWith("/bundles")) {
      return {
        label: isEn ? "Order Bundle / Request Quote" : "สั่งแพ็กเกจ / ขอใบเสนอราคา",
        badge: "VIP Bundles 🧾",
        message: isEn
          ? "Hi Kru Aon! I'm interested in VIP Bundle Deals for my school/team. Could you recommend the best bundle? 🙏"
          : "สวัสดีครับครูอ้น สนใจโปรโมชัน VIP Bundle Deals อยากปรึกษาแพ็กเกจเหมาที่เหมาะกับโรงเรียนครับ 🙏",
      };
    }
    if (pathname.startsWith("/student-vault")) {
      return {
        label: isEn ? "Order 3D Student Portfolio" : "สั่งทำพอร์ต TCAS 3D",
        badge: "Student Vault 🎓",
        message: isEn
          ? "Hi Kru Aon! I'm interested in the 3D Web Portfolio service for students 🙏"
          : "สวัสดีครับครูอ้น สนใจบริการสร้างเว็บพอร์ตฟอลิโอ 3D TCAS สำหรับนักเรียนครับ 🙏",
      };
    }
    if (
      pathname.startsWith("/music-store") ||
      pathname.startsWith("/music-templates")
    ) {
      return {
        label: isEn ? "Order Royalty-Free BGM / Songs" : "สั่งเพลงลิขสิทธิ์ / BGM",
        badge: "AiAon Audio 🎵",
        message: isEn
          ? "Hi Kru Aon! I'm interested in royalty-free BGM / educational songs from AiAon Audio 🎵🙏"
          : "สวัสดีครับครูอ้น สนใจสั่งซื้อเพลงลิขสิทธิ์ / เพลงช่วยจำสอบครูผู้ช่วย Suno AI ครับ 🎵🙏",
      };
    }
    if (pathname.startsWith("/line-stickers")) {
      return {
        label: isEn ? "Order Custom 3D LINE Stickers" : "สั่งทำสติกเกอร์ LINE 3D",
        badge: "AiAon Studio 🎨",
        message: isEn
          ? "Hi Kru Aon! I'm interested in custom 3D LINE Stickers / LINE Emoji from photos. Could you share package details? 🎨🙏"
          : "สวัสดีครับครูอ้น สนใจสั่งทำสติกเกอร์ LINE 3D / LINE Emoji คาแรกเตอร์ส่วนตัวครับ รบกวนขอรายละเอียดแพ็กเกจด้วยครับ 🎨🙏",
      };
    }
    if (pathname.startsWith("/arenas")) {
      return {
        label: isEn ? "Ask About 11 Exam Arenas / PRO" : "ปรึกษาสนามสอบ / สมัคร PRO",
        badge: isEn ? "Exam Arenas · 11 Live 🏆" : "สนามซ้อมสอบ 11 สนาม 🏆",
        message: isEn
          ? "Hi Kru Aon! I'm interested in the 11 Exam Arenas & ShortNotes on aiaon.tech/arenas. Could you recommend the right arena? 🏆🙏"
          : "สวัสดีครับครูอ้น สนใจสนามซ้อมสอบ 11 สนาม / ชีตสรุปลายมือจาก aiaon.tech/arenas ครับ รบกวนแนะนำด้วยครับ 🏆🙏",
      };
    }
    if (pathname.startsWith("/teacher-prep")) {
      return {
        label: isEn ? "Join Teacher Prep VIP" : "สมัครติวสอบครูผู้ช่วย",
        badge: "AiAon Prep 📘",
        message: isEn
          ? "Hi Kru Aon! I'm interested in joining the AiAon Prep Telegram VIP study group 🙏"
          : "สวัสดีครับครูอ้น สนใจสมัครเข้ากลุ่ม Telegram VIP ติวสอบครูผู้ช่วย AiAon Prep ครับ 🙏",
      };
    }
    if (pathname.startsWith("/services") || pathname.startsWith("/ai-caretaker")) {
      return {
        label: isEn ? "Consult System / Invite Speaker" : "ปรึกษาระบบ / เชิญวิทยากร",
        badge: "AiAon Services ⚡",
        message: isEn
          ? "Hi Kru Aon! I'd like to inquire about custom web/AI development or AI Caretaker services from aiaon.tech 🙏"
          : "สวัสดีครับครูอ้น สนใจปรึกษาบริการพัฒนาระบบตามสั่ง / AI Caretaker จากเว็บไซต์ aiaon.tech ครับ 🙏",
      };
    }
    if (pathname.startsWith("/saas") || pathname.startsWith("/digital-vault")) {
      return {
        label: isEn ? "Order System / Request Receipt" : "สั่งซื้อระบบ / ขอใบเสร็จ",
        badge: isEn ? "Digital Vault · 20 Systems 💻" : "Digital Vault 20 ระบบ 💻",
        message: isEn
          ? "Hi Kru Aon! I'm interested in ordering Google Apps Script systems from the Digital Vault 🙏"
          : "สวัสดีครับครูอ้น สนใจสั่งซื้อระบบ Google Apps Script จากคลัง Digital Vault ครับ 🙏",
      };
    }

    return {
      label: isEn ? "Chat on LINE OA (@deu6776s)" : "ทักแชต LINE OA (@deu6776s)",
      badge: "AiAon Tech ✨",
      message: isEn
        ? "Hi Kru Aon! I visited aiaon.tech and would like to ask about your automation systems & learning media 🙏"
        : "สวัสดีครับครูอ้น สนใจปรึกษาระบบอัตโนมัติ / สื่อการสอน จากเว็บไซต์ aiaon.tech ครับ 🙏",
    };
  }, [pathname, lang]);

  const lineHref = getLineOrderUrl(lineConfig.message);
  const isHome = pathname === "/";
  const isArenas =
    pathname.startsWith("/arenas") || pathname.startsWith("/teacher-prep");
  const isEdu = pathname.startsWith("/edu");
  const isSystems =
    pathname.startsWith("/digital-vault") ||
    pathname.startsWith("/saas") ||
    pathname.startsWith("/bundles") ||
    pathname.startsWith("/services") ||
    pathname.startsWith("/ebooks");

  if (pathname === "/go" || pathname === "/login" || pathname.startsWith("/login/")) {
    return null;
  }

  return (
    <>
      <aside
        aria-label={t("เมนูลัดบนมือถือ", "Mobile quick navigation")}
        className="lg:hidden fixed bottom-3 left-1/2 z-40 w-[calc(100%-24px)] max-w-[456px] -translate-x-1/2 font-prompt print:hidden"
      >
        <div
          className={`relative flex items-center justify-between rounded-[28px] border px-2.5 py-2 backdrop-blur-xl ${
            isEdu
              ? "border-amber-100/95 bg-[#FFFDF9]/95 shadow-[0_14px_36px_-6px_rgba(217,119,6,0.18),0_4px_12px_rgba(15,23,42,0.06)]"
              : "border-white/95 bg-white/95 shadow-[0_14px_36px_-6px_rgba(37,99,235,0.22),0_4px_12px_rgba(15,23,42,0.06)]"
          }`}
        >
          {/* Tab 1: Home (Auto Mobile Hub) */}
          <Link
            href="/"
            className={`flex flex-1 flex-col items-center justify-center rounded-2xl py-1.5 transition active:scale-95 ${
              isHome
                ? "bg-[#E8F2FF] text-[#165DFC] font-bold"
                : "text-[#64748B] hover:text-[#0F172A] font-semibold"
            }`}
          >
            <Home className="h-5 w-5 stroke-[2]" />
            <span className="mt-0.5 text-[11px]">{t("หน้าแรก", "Home")}</span>
          </Link>

          {/* Tab 2: Exam Arenas (11) */}
          <Link
            href="/arenas"
            className={`flex flex-1 flex-col items-center justify-center rounded-2xl py-1.5 transition active:scale-95 ${
              isArenas
                ? "bg-[#E8F2FF] text-[#165DFC] font-bold"
                : "text-[#64748B] hover:text-[#0F172A] font-semibold"
            }`}
          >
            <Trophy className="h-5 w-5 stroke-[1.9]" />
            <span className="mt-0.5 text-[11px]">{t("สนามสอบ", "Arenas")}</span>
          </Link>

          {/* Center Pop-out Circular Real Kru Aon Avatar (Context-Aware Concierge & LINE OA Trigger) */}
          <div className="relative flex w-20 shrink-0 justify-center">
            <button
              type="button"
              onClick={() => setShowConcierge(true)}
              aria-label={t("เปิดผู้ช่วยครูอ้น และทัก LINE OA", "Open Kru Aon Concierge & LINE OA")}
              className="group absolute -top-9 flex flex-col items-center focus:outline-none cursor-pointer"
            >
              <span className="relative block h-[62px] w-[62px] rounded-full ring-[3px] ring-white shadow-[0_8px_20px_rgba(22,93,252,0.28)] transition duration-200 group-hover:-translate-y-1 group-active:scale-95">
                <img
                  src="/images/kru_aon_profile.webp"
                  alt={t("ครูอ้น ผู้ช่วย", "Kru Aon Assistant")}
                  className="h-full w-full rounded-full object-cover object-top"
                />
                <span className="absolute right-0.5 bottom-0.5 h-3.5 w-3.5 rounded-full bg-[#06C755] ring-2 ring-white" />
              </span>
            </button>
          </div>

          {/* Tab 3: Edu-Verse */}
          <Link
            href="/edu"
            className={`flex flex-1 flex-col items-center justify-center rounded-2xl py-1.5 transition active:scale-95 ${
              isEdu
                ? "bg-[#FEF3C7] text-[#B45309] font-bold"
                : "text-[#64748B] hover:text-[#0F172A] font-semibold"
            }`}
          >
            <PawPrint className="h-5 w-5 stroke-[1.9]" />
            <span className="mt-0.5 text-[11px]">{t("สื่อเด็ก", "Kids")}</span>
          </Link>

          {/* Tab 4: School Systems */}
          <Link
            href="/digital-vault"
            className={`flex flex-1 flex-col items-center justify-center rounded-2xl py-1.5 transition active:scale-95 ${
              isSystems
                ? "bg-[#E8F2FF] text-[#165DFC] font-bold"
                : "text-[#64748B] hover:text-[#0F172A] font-semibold"
            }`}
          >
            <Database className="h-5 w-5 stroke-[1.9]" />
            <span className="mt-0.5 text-[11px]">{t("ระบบ", "Systems")}</span>
          </Link>
        </div>
      </aside>

      {/* Context-Aware Quick Concierge Sheet (Opens when tapping 3D Chibi Kru Aon) */}
      {showConcierge && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/40 p-3 backdrop-blur-xs font-prompt"
          onClick={() => setShowConcierge(false)}
        >
          <div
            className="w-full max-w-[440px] rounded-[28px] border border-white bg-[#F8FBFF] p-5 shadow-[0_24px_60px_rgba(15,23,42,0.24)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 rounded-full ring-2 ring-white shadow-sm">
                  <img
                    src="/images/kru_aon_profile.webp"
                    alt="ครูอ้น จิรวัฒน์ เดชเส้ง"
                    className="h-full w-full rounded-full object-cover object-top"
                  />
                  <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-[#06C755] ring-2 ring-white" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-[#E8F2FF] px-2.5 py-0.5 text-[10.5px] font-bold text-[#1D4ED8]">
                    {lineConfig.badge}
                  </span>
                  <h3 className="mt-0.5 text-[15.5px] font-bold text-[#0F172A]">
                    {t("ให้ครูอ้นช่วยเรื่องไหนดีครับ? ♡", "How can Kru Aon help you? ♡")}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowConcierge(false)}
                aria-label={t("ปิดหน้าต่าง", "Close modal")}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#64748B] shadow-xs cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {/* Primary Context-Aware LINE OA Button */}
              <a
                href={lineHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowConcierge(false)}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#2570FF] to-[#165DFC] px-4 py-3 text-[13.5px] font-bold text-white shadow-[0_8px_20px_-4px_rgba(22,93,252,0.38)] active:scale-[0.98]"
              >
                <FaLine className="h-4 w-4" />
                <span>{lineConfig.label}</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>

              {/* Quick Search Trigger */}
              <button
                type="button"
                onClick={() => {
                  setShowConcierge(false);
                  openCommandMenu();
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-[#DBEAFE] bg-[#EFF5FF] px-4 py-3 text-[13px] font-bold text-[#1D4ED8] active:scale-[0.98] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Search className="h-4 w-4" />
                  {t("ค้นหาด่วน ⌘K & ทางลัดภาษาครู", "Quick Search ⌘K & Teacher Shortcuts")}
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* Mobile Teacher-Language Intent Trigger Chips (Phase 3.3) */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {TEACHER_QUICK_ACTIONS.slice(0, 4).map((qa) => (
                  <Link
                    key={qa.id}
                    href={qa.url}
                    onClick={() => setShowConcierge(false)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#E7E2DA] bg-white px-3 py-1 text-[11.5px] font-bold text-[#1C1917] shadow-2xs active:scale-95"
                  >
                    <span>{qa.emoji}</span>
                    <span>{qa.shortLabelTh}</span>
                  </Link>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <Link
                  href="/digital-vault"
                  onClick={() => setShowConcierge(false)}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#DBEAFE] bg-white px-3 py-2.5 text-[12.5px] font-bold text-[#0F172A]"
                >
                  <Database className="h-4 w-4 text-[#2563EB]" />
                  <span>{t("ระบบงานครู", "Teacher Apps")}</span>
                </Link>
                <Link
                  href="/arenas"
                  onClick={() => setShowConcierge(false)}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#CCFBF1] bg-white px-3 py-2.5 text-[12.5px] font-bold text-[#0F172A]"
                >
                  <Target className="h-4 w-4 text-[#0F766E]" />
                  <span>{t("สนามสอบ (11)", "Exam Arenas")}</span>
                </Link>
                <Link
                  href="/edu"
                  onClick={() => setShowConcierge(false)}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#FDE68A] bg-white px-3 py-2.5 text-[12.5px] font-bold text-[#0F172A]"
                >
                  <PawPrint className="h-4 w-4 text-[#D97706]" />
                  <span>{t("สื่อเด็กเล็ก", "Kids Media")}</span>
                </Link>
                <Link
                  href="/line-stickers"
                  onClick={() => setShowConcierge(false)}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#DDD6FE] bg-white px-2.5 py-2.5 text-[12px] font-bold text-[#0F172A] whitespace-nowrap"
                >
                  <Palette className="h-4 w-4 text-[#7C3AED] shrink-0" />
                  <span>{t("สตูดิโอ & สร้างสรรค์", "Studio & Creative")}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
