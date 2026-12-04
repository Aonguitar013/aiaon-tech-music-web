"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Search,
  ChevronRight,
  Sparkles,
  Laptop,
  PawPrint,
  BookOpen,
  Palette,
  Gift,
  Zap,
  MessageCircle,
  Globe,
  CheckCircle2,
  Home,
  Database,
  X,
  Check,
  Copy,
  Clock,
  FileCheck2,
  Music,
  ExternalLink,
} from "lucide-react";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import { useCommandMenu } from "@/components/command-menu/CommandMenuProvider";
import { COMMAND_MENU_ITEMS } from "@/components/command-menu/commandMenuData";
import { getLineOrderUrl, LINE_OA_ID } from "@/lib/line";
import {
  HOME_ANNOUNCEMENT,
  HOME_FLAGSHIP_PICKS,
  HOME_PILLAR_COUNTS,
  type FlagshipCategoryId,
} from "@/data/homeFlagshipData";

interface GoMobileHubViewProps {
  embeddedOnHome?: boolean;
  onRequestFullSite?: () => void;
}

export function GoMobileHubView({
  embeddedOnHome = false,
  onRequestFullSite,
}: GoMobileHubViewProps = {}) {
  const { lang, toggleLang, t } = useSiteLang();
  const { open: openCommandMenu } = useCommandMenu();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFlagshipTab, setActiveFlagshipTab] =
    useState<FlagshipCategoryId>("all");
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showConciergeModal, setShowConciergeModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const filteredFlagshipPicks = useMemo(() => {
    if (activeFlagshipTab === "all") return HOME_FLAGSHIP_PICKS;
    return HOME_FLAGSHIP_PICKS.filter(
      (item) => item.category === activeFlagshipTab
    );
  }, [activeFlagshipTab]);

  // Hide global site chrome: on /go always hide; on / hide only on mobile (<1024px) via CSS
  useEffect(() => {
    if (embeddedOnHome) {
      document.body.dataset.mobileHub = "true";
      return () => {
        delete document.body.dataset.mobileHub;
      };
    }

    const footer = document.getElementById("footer");
    const bgGrid = document.querySelector("[data-bg-grid]") as HTMLElement | null;
    const mainEl = document.querySelector("main") as HTMLElement | null;
    const prevFooter = footer?.style.display;
    const prevBg = bgGrid?.style.display;
    const prevMainPadding = mainEl?.style.padding;

    if (footer) footer.style.display = "none";
    if (bgGrid) bgGrid.style.display = "none";
    if (mainEl) mainEl.style.padding = "0";

    return () => {
      if (footer) footer.style.display = prevFooter || "";
      if (bgGrid) bgGrid.style.display = prevBg || "";
      if (mainEl) mainEl.style.padding = prevMainPadding || "";
    };
  }, [embeddedOnHome]);

  const quickSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return COMMAND_MENU_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.keywords ?? []).some((kw) => kw.toLowerCase().includes(q))
    ).slice(0, 5);
  }, [searchQuery]);

  const handleCopyGoLink = async () => {
    try {
      await navigator.clipboard.writeText("https://www.aiaon.tech/go");
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard errors on non-https
    }
  };

  const lineChatHref = getLineOrderUrl(
    "สวัสดีครับครูอ้น ทักมาจากหน้าศูนย์รวมลิงก์ aiaon.tech/go สนใจสอบถามสื่อการสอน / ระบบโรงเรียน / ของแจกฟรีครับ 🙏"
  );

  const pillarCards = [
    {
      id: "tech",
      href: "/digital-vault",
      audience: t("สำหรับครูข้าราชการ", "For Teachers"),
      title: t("ระบบโรงเรียน GAS", "School Systems"),
      subtitle: t("20+ ระบบ 0฿/เดือน & ว.PA", "20+ Zero-Fee Apps"),
      count: t(HOME_PILLAR_COUNTS.tech.th, HOME_PILLAR_COUNTS.tech.en),
      bg: "bg-[#EFF5FF]",
      iconBg: "bg-[#DBEAFE]",
      iconColor: "text-[#2563EB]",
      pillBg: "bg-[#DBEAFE]/80 text-[#1D4ED8]",
      Icon: Laptop,
    },
    {
      id: "prep",
      href: "/teacher-prep",
      audience: t("สำหรับครูกำลังสอบ", "For Exam Prep"),
      title: t("KruRank & เพลงจำ", "KruRank & Songs"),
      subtitle: t("ติวสอบครูผู้ช่วย & เพลงจำ", "Exam Prep & Songs"),
      count: t("สอบครูผู้ช่วย", "Teacher Exam"),
      bg: "bg-[#F6F2FF]",
      iconBg: "bg-[#E9DDFD]",
      iconColor: "text-[#7C3AED]",
      pillBg: "bg-[#E9DDFD]/80 text-[#6D28D9]",
      Icon: BookOpen,
    },
    {
      id: "student",
      href: "/student-vault",
      audience: t("สำหรับนักเรียน", "For Students"),
      title: t("พอร์ต TCAS & สติกเกอร์", "TCAS & 3D Stickers"),
      subtitle: t("เว็บพอร์ต 3D & สติกเกอร์", "Portfolio & 3D Art"),
      count: t("Student & 3D", "Student & 3D"),
      bg: "bg-[#EEFBF7]",
      iconBg: "bg-[#CCFBF1]",
      iconColor: "text-[#0D9488]",
      pillBg: "bg-[#CCFBF1]/80 text-[#0F766E]",
      Icon: Palette,
    },
    {
      id: "edu",
      href: "/edu",
      audience: t("สำหรับพ่อแม่", "For Parents"),
      title: t("สื่อเด็ก Edu-Verse", "Edu-Verse Kids"),
      subtitle: t("นิทาน ใบงานไร้จอ เพลงเด็ก", "Books & Kids Songs"),
      count: t(HOME_PILLAR_COUNTS.edu.th, HOME_PILLAR_COUNTS.edu.en),
      bg: "bg-[#FFF5EB]",
      iconBg: "bg-[#FDE6CE]",
      iconColor: "text-[#D97706]",
      pillBg: "bg-[#FDE6CE]/80 text-[#B45309]",
      Icon: PawPrint,
    },
  ];

  const promoBanners = [
    {
      id: "freebies",
      badge: "AiAon Freebies ✨",
      headlineTop: t("โหลดฟรีได้เลย...", "Download Free..."),
      headlineHighlight: t("ใบงาน 80 หน้า + คู่มือ AI", "80-Page Kit + AI Guide"),
      sub: t("แจกฟรี 0฿ ไม่มีค่าใช้จ่ายแอบแฝง", "100% Free • Instant Access"),
      ctaText: t("รับของแจกฟรี", "Get Freebies"),
      href: "/freebies",
      checklist: [
        t("ใบงานเด็ก Edu-Verse 80 หน้า", "80-Page Kids Worksheets"),
        t("คู่มือครู AI 100 คำสั่งลับ", "100 AI Teacher Prompts"),
        t("ระบบโรงเรียนแจกฟรี 0฿", "Free School GAS Tools"),
        t("ชีตเนื้อเพลงเด็ก 6 เพลง", "6 Kids Song Sheets"),
      ],
      accent: "from-[#DFF0FF] via-[#EEF6FF] to-[#FFFFFF]",
    },
    {
      id: "edu-boxset",
      badge: "Edu-Verse Best Seller 🐾",
      headlineTop: t("ชุดสื่อไร้จอ 6 แมว", "6-Cats Screen-Free"),
      headlineHighlight: t("ครบทั้งบ้านและห้องเรียน", "Home & Classroom Kit"),
      sub: t("เริ่มเพียง 49฿ • Boxset 349฿–449฿", "Starts 49 THB • Full Boxset"),
      ctaText: t("ดูชุด Edu-Verse", "Explore Edu-Verse"),
      href: "/edu",
      checklist: [
        t("นิทานภาพสีน้ำ + เสียงเล่านิทาน", "Storybooks + Audio App"),
        t("ใบงานฝึก EF อนุบาล–ป.1", "EF & School Prep Sheets"),
        t("เพลงเด็กพร้อมท่าทาง 6 เพลง", "6 Action Kids Songs"),
        t("แถมโบนัสสติกเกอร์แก๊ง 6 แมว", "Bonus 6-Cats Stickers"),
      ],
      accent: "from-[#FFF3E3] via-[#FFF9F2] to-[#FFFFFF]",
    },
    {
      id: "school-bundles",
      badge: "School & SME Ready 🧾",
      headlineTop: t("ลดงานเอกสารครู...", "Automate School..."),
      headlineHighlight: t("ระบบ GAS 0฿/เดือน", "Zero-Fee GAS Suite"),
      sub: t("ออกใบเสร็จ / ใบเสนอราคาเบิกงบได้", "Official Receipt Supported"),
      ctaText: t("ดูแพ็กเกจเหมา", "View Bundles"),
      href: "/bundles",
      checklist: [
        t("ระบบเช็กชื่อ & รายงานผู้ปกครอง", "Attendance & Parent Bot"),
        t("ระบบเกียรติบัตร QR อัตโนมัติ", "Auto QR Certificates"),
        t("บริการติดตั้งพร้อมใช้ VIP", "Optional VIP Setup"),
        t("ไม่มีค่ารายเดือนตลอดชีพ", "Zero Monthly Subscription"),
      ],
      accent: "from-[#E8F1FF] via-[#F2F7FF] to-[#FFFFFF]",
    },
  ];

  const notifications = [
    {
      tag: t("ใหม่ล่าสุด", "NEW"),
      tagColor: "bg-[#DBEAFE] text-[#1D4ED8]",
      title: t("เปิดตัว 6 เพลงเด็กเล็ก + ชีตเนื้อเพลงแจกฟรี!", "6 Kids Action Songs + Free Lyric Sheets!"),
      desc: t("ฟังตัวอย่าง 30 วิ พร้อมดาวน์โหลดชีตขาวดำฟรีบน /edu/music", "Preview 30s audio & download free printable sheets."),
      href: "/edu/music",
    },
    {
      tag: t("แจกฟรี 0฿", "FREE"),
      tagColor: "bg-[#FEF3C7] text-[#B45309]",
      title: t("คู่มือครู AI 100 คำสั่งลับ (Interactive Playbook)", "100 AI Teacher Prompts Interactive Playbook"),
      desc: t("เปิดอ่าน ก๊อปปี้คำสั่ง และสั่งพิมพ์ A4 ลง GoodNotes ได้เลย", "Read online, 1-click copy prompts, or print A4."),
      href: "/playbook",
    },
    {
      tag: t("เบิกงบได้", "SCHOOL"),
      tagColor: "bg-[#DCFCE7] text-[#15803D]",
      title: t("ออกใบเสร็จรับเงิน / ใบเสนอราคาให้โรงเรียน & SME", "Official Receipts & Quotations for Schools"),
      desc: t("รองรับชุดระบบ GAS 20 ระบบ และ Boxset ครู AI Vol. 1–5", "Available for all GAS systems & Mastery E-Books."),
      href: "/bundles",
    },
  ];

  return (
    <div className="min-h-screen w-full bg-[#EAF2FC] font-prompt text-[#0F172A] overflow-x-hidden selection:bg-[#2563EB]/20">
      {/* Centered Mobile-App Shell (Full-bleed on phones, sleek phone frame on desktop) */}
      <div className="relative mx-auto min-h-screen w-full max-w-[480px] bg-[#F4F8FE] shadow-[0_0_60px_rgba(37,99,235,0.10)] pb-32">
        {/* ============================================================
            1. ATMOSPHERIC SUNLIT HERO + REAL KRU AON PORTRAIT
        ============================================================ */}
        <section className="relative overflow-hidden pt-4 pb-14 px-5 bg-gradient-to-b from-[#CBE5FF] via-[#E5F2FF] to-[#F4F8FE]">
          {/* Real Kru Aon Sunlit Portrait on Right — positioned cleanly below top controls & clear of left greeting */}
          <div className="pointer-events-none absolute top-7 bottom-0 -right-3 w-[60%] overflow-hidden">
            <img
              src="/images/kru_aon_profile.webp"
              alt="ครูอ้น จิรวัฒน์ เดชเส้ง — AiAon Tech"
              className="h-full w-full object-cover object-top"
            />
            {/* Smooth atmospheric edge fades so portrait melts seamlessly into sunlit hero */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#DCF0FF] via-[#E3F2FF]/60 via-28% to-transparent" />
            <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#D2E9FF]/90 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F4F8FE] via-[#F4F8FE]/80 to-transparent" />
          </div>

          {/* Top Bar: Brand Wordmark + Frosted Glass Controls */}
          <div className="relative z-10 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full py-1 pr-2 focus:outline-none"
            >
              <span className="text-[22px] font-bold tracking-tight text-[#0F172A]">
                AiAon<span className="text-[#165DFC]">Tech</span>
              </span>
              <Sparkles className="h-4 w-4 text-[#2563EB]" />
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleLang}
                aria-label="สลับภาษา TH / EN"
                className="flex h-10 items-center justify-center rounded-full border border-white/90 bg-white/75 px-3 text-xs font-bold text-[#1E3A8A] shadow-[0_6px_16px_rgba(30,64,175,0.08)] backdrop-blur-md transition active:scale-95 cursor-pointer"
              >
                {lang === "th" ? "TH" : "EN"}
              </button>

              <button
                type="button"
                onClick={() => setShowNotifModal(true)}
                aria-label="ประกาศและของใหม่"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/90 bg-white/75 text-[#0F172A] shadow-[0_6px_16px_rgba(30,64,175,0.08)] backdrop-blur-md transition active:scale-95 cursor-pointer"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white shadow-sm">
                  3
                </span>
              </button>
            </div>
          </div>

          {/* Greeting Block (Left side — leaves Chibi Kru Aon's full face & smile 100% clear on right) */}
          <div className="relative z-10 mt-6 max-w-[60%]">
            <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-white/90 bg-white/80 px-2.5 py-1 text-[10.5px] font-bold text-[#1D4ED8] shadow-[0_4px_12px_rgba(30,64,175,0.08)] backdrop-blur-md">
              <span>✨</span>
              <span>{t("ดูแลครบ 4 เสาหลัก ♡", "All 4 Pillars in One ♡")}</span>
            </div>

            <h1 className="text-[28px] font-bold leading-tight tracking-tight text-[#0F172A]">
              {t("สวัสดีครับ", "Hello!")}{" "}
              <span className="text-[#6366F1] font-normal">♡</span>
            </h1>
            <p className="mt-1 text-[13px] font-medium leading-snug text-[#334155]">
              {t(
                "วันนี้ให้ครูอ้นช่วยเรื่องอะไรดีครับ?",
                "What can Kru Aon help you with today?"
              )}
            </p>

            {/* Translucent Sky-Blue Announcement Pill (SSOT) */}
            <Link
              href={HOME_ANNOUNCEMENT.href}
              className="mt-3 inline-flex items-center gap-1.5 rounded-2xl border border-white/75 bg-[#CBE6FF]/90 px-3.5 py-2 text-[12px] font-semibold leading-snug text-[#0C4A6E] shadow-[0_6px_16px_rgba(37,99,235,0.10)] backdrop-blur-md transition hover:bg-[#BAE0FF] active:scale-[0.98]"
            >
              <span className="shrink-0">🎁</span>
              <span>{t(HOME_ANNOUNCEMENT.th, HOME_ANNOUNCEMENT.en)}</span>
            </Link>
          </div>
        </section>

        {/* ============================================================
            2. FLOATING PILL SEARCH BAR (Overlaps Hero Seam)
        ============================================================ */}
        <div className="relative z-20 -mt-6 px-5">
          <div className="relative flex items-center rounded-full border border-white bg-white px-4 py-3 shadow-[0_10px_28px_-6px_rgba(37,99,235,0.14)]">
            <Search className="h-5 w-5 shrink-0 text-[#475569]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(
                "ค้นหา เช่น ใบงานเด็ก, เช็กชื่อ, ว.PA, เพลง...",
                "Search worksheets, GAS apps, E-books..."
              )}
              className="ml-3 w-full bg-transparent text-[13.5px] font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="ล้างคำค้นหา"
                className="ml-1 flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={openCommandMenu}
                className="ml-2 shrink-0 rounded-full bg-[#EFF5FF] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8] transition hover:bg-[#DBEAFE] cursor-pointer"
              >
                {t("ทั้งหมด", "All")}
              </button>
            )}
          </div>

          {/* Live Inline Search Dropdown */}
          {searchQuery.trim().length > 0 && (
            <div className="mt-2 rounded-[22px] border border-[#E4EEFA] bg-white p-2 shadow-[0_14px_34px_-8px_rgba(37,99,235,0.16)]">
              {quickSearchResults.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {quickSearchResults.map((item) => (
                    <Link
                      key={item.id}
                      href={item.url}
                      className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 transition hover:bg-[#F4F8FE]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#0F172A]">
                          {item.title}
                        </p>
                        <p className="truncate text-[11.5px] text-[#64748B]">
                          {item.description}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#2563EB]" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="px-3 py-4 text-center text-xs text-[#64748B]">
                  {t("ไม่พบรายการที่ตรงกัน — ลองกดค้นหาทั้งหมดดูนะครับ", "No matches found.")}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ============================================================
            3. 4 PASTEL TINTED CATEGORY CARDS (4 PILLARS)
        ============================================================ */}
        <section className="mt-7 px-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold tracking-tight text-[#0F172A]">
              {t("โลกทั้ง 4 ของ AiAon", "Explore 4 Worlds")}
            </h2>
            {onRequestFullSite ? (
              <button
                type="button"
                onClick={onRequestFullSite}
                className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
              >
                {t("ดูเว็บเต็ม", "Full Site")}
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <Link
                href="/?full=1"
                className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
              >
                {t("ดูเว็บเต็ม", "Full Site")}
                <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-3">
            {pillarCards.map((card) => {
              const Icon = card.Icon;
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  className={`group flex flex-col justify-between rounded-[24px] ${card.bg} border border-white/95 p-4 shadow-[0_8px_22px_-6px_rgba(37,99,235,0.08)] transition duration-200 hover:-translate-y-0.5 active:scale-[0.98]`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <div
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${card.iconBg} ${card.iconColor} shadow-xs`}
                      >
                        <Icon className="h-5 w-5 stroke-[2.1]" />
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${card.pillBg}`}
                      >
                        {card.audience}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-[14.5px] font-bold leading-snug text-[#0F172A]">
                      {card.title}
                    </h3>
                    <p className="mt-0.5 text-[11.5px] font-medium text-[#64748B]">
                      {card.subtitle}
                    </p>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${card.pillBg}`}
                    >
                      {card.count}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#94A3B8] transition group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ============================================================
            3.5. FLAGSHIP BESTSELLERS (SINGLE SOURCE OF TRUTH WITH DESKTOP)
        ============================================================ */}
        <section className="mt-7 px-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-bold tracking-tight text-[#0F172A]">
                {t("สินค้าตัวเด่นขายดี ✨", "Flagship Picks ✨")}
              </h2>
              <p className="text-[12px] font-medium text-[#64748B]">
                {t(
                  "คัดตัวท็อปทุกเสาหลัก • กดดูรายละเอียดหรือโหลดฟรีได้ทันที",
                  "Top picks across all 4 worlds"
                )}
              </p>
            </div>
          </div>

          {/* Filter Pills (TorraOS Soft Chip Style) */}
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {(
              [
                { id: "all", label: t("ทั้งหมด", "All") },
                { id: "tech", label: t("ระบบ GAS", "GAS Apps") },
                { id: "edu", label: t("สื่อเด็ก", "Kids") },
                { id: "ebooks", label: t("อีบุ๊ก", "E-Books") },
                { id: "audio", label: t("เพลงเด็ก", "Music") },
              ] as { id: FlagshipCategoryId; label: string }[]
            ).map((tab) => {
              const active = activeFlagshipTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFlagshipTab(tab.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition active:scale-95 cursor-pointer ${
                    active
                      ? "bg-[#165DFC] text-white shadow-[0_6px_14px_-3px_rgba(22,93,252,0.40)]"
                      : "border border-[#E4EEFA] bg-white text-[#475569] hover:bg-[#EFF5FF]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Flagship Product Cards List */}
          <div className="mt-3 space-y-3">
            {filteredFlagshipPicks.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group flex items-center gap-3.5 rounded-[24px] border border-[#E4EEFA] bg-white p-3 shadow-[0_10px_26px_-8px_rgba(37,99,235,0.09)] transition hover:-translate-y-0.5 active:scale-[0.99]"
              >
                <div className="relative h-[86px] w-[108px] shrink-0 overflow-hidden rounded-[18px] bg-[#F4F8FE] border border-[#EEF4FC]">
                  <img
                    src={item.image}
                    alt={t(item.titleTh, item.titleEn)}
                    className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${item.imageClass ?? "object-center"}`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${item.badgeClass}`}
                  >
                    {t(item.badgeTh, item.badgeEn)}
                  </span>
                  <h3 className="mt-1 line-clamp-1 text-[14px] font-bold text-[#0F172A]">
                    {t(item.titleTh, item.titleEn)}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[#64748B]">
                    {t(item.subtitleTh, item.subtitleEn)}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[14px] font-extrabold text-[#165DFC] tabular-nums">
                        {item.price}
                      </span>
                      {item.oldPrice && (
                        <span className="text-[11px] font-medium text-[#94A3B8] line-through tabular-nums">
                          {item.oldPrice}
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#EFF5FF] px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8] group-hover:bg-[#165DFC] group-hover:text-white transition">
                      {t(item.ctaTh, item.ctaEn)}
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================================================
            4. "สำหรับคุณ" PROMO CAROUSEL BANNERS (Ref Image 1 Style)
        ============================================================ */}
        <section className="mt-7">
          <div className="px-5">
            <h2 className="text-[18px] font-bold tracking-tight text-[#0F172A]">
              {t("แนะนำสำหรับคุณ", "Recommended for You")}
            </h2>
            <p className="text-[12px] font-medium text-[#64748B]">
              {t("ปัดซ้าย-ขวา เพื่อดูไฮไลต์ยอดนิยม", "Swipe to explore highlights")}
            </p>
          </div>

          <div className="mt-3 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {promoBanners.map((banner) => (
              <div
                key={banner.id}
                className={`w-[88%] shrink-0 snap-center rounded-[26px] border border-white bg-gradient-to-br ${banner.accent} p-4 shadow-[0_12px_28px_-8px_rgba(37,99,235,0.12)]`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold text-[#1D4ED8]">
                    {banner.badge}
                  </span>
                  <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#475569] shadow-xs">
                    AiAon V2
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-12 items-center gap-3">
                  <div className="col-span-6">
                    <p className="text-[13px] font-bold text-[#334155]">
                      {banner.headlineTop}
                    </p>
                    <h3 className="mt-0.5 text-[18px] font-bold leading-snug text-[#165DFC]">
                      {banner.headlineHighlight}
                    </h3>
                    <p className="mt-1 text-[11.5px] font-medium text-[#64748B]">
                      {banner.sub}
                    </p>
                    <Link
                      href={banner.href}
                      className="mt-3 inline-flex min-h-[38px] items-center gap-1 rounded-full bg-gradient-to-b from-[#2570FF] to-[#165DFC] px-4 py-1.5 text-[12px] font-bold text-white shadow-[0_6px_16px_-3px_rgba(22,93,252,0.40)] transition active:scale-95"
                    >
                      {banner.ctaText}
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Frosted Glass Checklist Card (Signature TorraOS Detail) */}
                  <div className="col-span-6 rounded-2xl border border-white/95 bg-white/80 p-2.5 shadow-[0_6px_16px_rgba(30,64,175,0.06)] backdrop-blur-md">
                    <ul className="space-y-1.5">
                      {banner.checklist.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-1.5 text-[11px] font-semibold leading-tight text-[#1E293B]"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================
            5. 2x2 TACTILE ACTION GRID + STATUS STRIP (Ref Image 2 Style)
        ============================================================ */}
        <section className="mt-6 px-5">
          <div className="rounded-[26px] border border-[#E4EEFA] bg-white p-4 shadow-[0_10px_30px_-8px_rgba(37,99,235,0.08)]">
            <div className="grid grid-cols-2 gap-2.5">
              {/* Primary Solid Hero CTA */}
              <Link
                href="/freebies"
                className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#2570FF] to-[#165DFC] px-3 py-3 text-[13.5px] font-bold text-white shadow-[0_8px_20px_-4px_rgba(22,93,252,0.38)] transition hover:brightness-105 active:scale-[0.98]"
              >
                <Zap className="h-4 w-4 fill-amber-300 text-amber-300" />
                <span>{t("รับของแจกฟรี 0฿", "Freebies 0 THB")}</span>
              </Link>

              {/* Secondary Tactile White Buttons */}
              <Link
                href="/playbook"
                className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white px-3 py-3 text-[13px] font-bold text-[#0F172A] shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition hover:bg-[#F8FAFC] active:scale-[0.98]"
              >
                <BookOpen className="h-4 w-4 text-[#2563EB]" />
                <span>{t("คู่มือ AI ครูฟรี", "AI Playbook")}</span>
              </Link>

              <a
                href={lineChatHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white px-3 py-3 text-[13px] font-bold text-[#0F172A] shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition hover:bg-[#F0FDF4] active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4 text-[#06C755]" />
                <span>{t("ทัก LINE OA", "Chat LINE OA")}</span>
              </a>

              {onRequestFullSite ? (
                <button
                  type="button"
                  onClick={onRequestFullSite}
                  className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white px-3 py-3 text-[13px] font-bold text-[#0F172A] shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition hover:bg-[#F8FAFC] active:scale-[0.98] cursor-pointer"
                >
                  <Globe className="h-4 w-4 text-[#64748B]" />
                  <span>{t("เข้าเว็บฉบับเต็ม", "Full Website")}</span>
                </button>
              ) : (
                <Link
                  href="/?full=1"
                  className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white px-3 py-3 text-[13px] font-bold text-[#0F172A] shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition hover:bg-[#F8FAFC] active:scale-[0.98]"
                >
                  <Globe className="h-4 w-4 text-[#64748B]" />
                  <span>{t("เข้าเว็บฉบับเต็ม", "Full Website")}</span>
                </Link>
              )}
            </div>

            {/* Status Micro-Strip */}
            <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#EEF4FC] bg-[#F8FBFF] px-3 py-2 text-[11.5px]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="shrink-0 rounded-full bg-[#E8F2FF] px-2.5 py-0.5 font-bold text-[#1D4ED8]">
                  {t("พร้อมบริการ", "Online")}
                </span>
                <span className="truncate text-[#64748B] flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  {t("ส่งลิงก์อัตโนมัติ 24 ชม.", "24/7 Instant Delivery")}
                </span>
              </div>
              <Link
                href="/bundles"
                className="shrink-0 font-bold text-[#2563EB] flex items-center gap-0.5"
              >
                <FileCheck2 className="h-3.5 w-3.5" />
                {t("ใบเสร็จ", "Receipt")}
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================
            6. MINI TRUST & QUICK LINKS STRIP
        ============================================================ */}
        <section className="mt-5 px-5">
          <div className="flex items-center justify-between rounded-[22px] border border-[#E4EEFA] bg-white/90 px-4 py-3 text-[12px] text-[#475569] shadow-[0_6px_18px_rgba(37,99,235,0.05)]">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/images/kru_aon_profile.webp"
                alt="ครูอ้น จิรวัฒน์ เดชเส้ง"
                className="h-9 w-9 shrink-0 rounded-full border-2 border-[#DBEAFE] object-cover object-top"
              />
              <div className="min-w-0">
                <p className="truncate font-bold text-[#0F172A]">
                  {t("พัฒนาโดย ครูอ้น AiAon Tech", "Built by Kru Aon • AiAon Tech")}
                </p>
                <p className="truncate text-[11px] text-[#64748B]">
                  LINE OA: {LINE_OA_ID} • www.aiaon.tech
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyGoLink}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EFF5FF] px-3 py-1.5 text-[11.5px] font-bold text-[#1D4ED8] transition hover:bg-[#DBEAFE] active:scale-95 cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#059669]" />
                  <span>{t("คัดลอกแล้ว", "Copied")}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t("แชร์หน้านี้", "Share")}</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* ============================================================
            7. FLOATING PILL BOTTOM DOCK + POP-OUT 3D CHIBI KRU AON
        ============================================================ */}
        <nav
          aria-label="แถบเมนูล่าง AiAon Hub"
          className="fixed bottom-3 left-1/2 z-40 w-[calc(100%-24px)] max-w-[456px] -translate-x-1/2"
        >
          <div className="relative flex items-center justify-between rounded-[28px] border border-white/95 bg-white/95 px-2.5 py-2 shadow-[0_14px_36px_-6px_rgba(37,99,235,0.22),0_4px_12px_rgba(15,23,42,0.06)] backdrop-blur-xl">
            {/* Tab 1: Home (Active Pill) */}
            <Link
              href={embeddedOnHome ? "/" : "/go"}
              className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-[#E8F2FF] py-1.5 text-[#165DFC] transition active:scale-95"
            >
              <Home className="h-5 w-5 stroke-[2.2]" />
              <span className="mt-0.5 text-[11px] font-bold">
                {t("หน้าแรก", "Home")}
              </span>
            </Link>

            {/* Tab 2: Freebies */}
            <Link
              href="/freebies"
              className="flex flex-1 flex-col items-center justify-center rounded-2xl py-1.5 text-[#64748B] transition hover:text-[#0F172A] active:scale-95"
            >
              <Gift className="h-5 w-5 stroke-[1.9]" />
              <span className="mt-0.5 text-[11px] font-semibold">
                {t("แจกฟรี", "Free")}
              </span>
            </Link>

            {/* Center Spacer + Pop-out Circular Real Kru Aon Avatar */}
            <div className="relative flex w-20 shrink-0 justify-center">
              <button
                type="button"
                onClick={() => setShowConciergeModal(true)}
                aria-label={t("เปิดผู้ช่วยครูอ้น", "Open Kru Aon Concierge")}
                className="group absolute -top-9 flex flex-col items-center focus:outline-none cursor-pointer"
              >
                <span className="relative block h-[62px] w-[62px] rounded-full ring-[3px] ring-white shadow-[0_8px_20px_rgba(22,93,252,0.28)] transition duration-200 group-hover:-translate-y-1 group-active:scale-95">
                  <img
                    src="/images/kru_aon_profile.webp"
                    alt="ครูอ้น จิรวัฒน์ เดชเส้ง"
                    className="h-full w-full rounded-full object-cover object-top"
                  />
                  <span className="absolute right-0.5 bottom-0.5 h-3.5 w-3.5 rounded-full bg-[#06C755] ring-2 ring-white" />
                </span>
              </button>
            </div>

            {/* Tab 3: Edu-Verse */}
            <Link
              href="/edu"
              className="flex flex-1 flex-col items-center justify-center rounded-2xl py-1.5 text-[#64748B] transition hover:text-[#0F172A] active:scale-95"
            >
              <PawPrint className="h-5 w-5 stroke-[1.9]" />
              <span className="mt-0.5 text-[11px] font-semibold">
                {t("สื่อเด็ก", "Kids")}
              </span>
            </Link>

            {/* Tab 4: Digital Vault */}
            <Link
              href="/digital-vault"
              className="flex flex-1 flex-col items-center justify-center rounded-2xl py-1.5 text-[#64748B] transition hover:text-[#0F172A] active:scale-95"
            >
              <Database className="h-5 w-5 stroke-[1.9]" />
              <span className="mt-0.5 text-[11px] font-semibold">
                {t("ระบบ", "Apps")}
              </span>
            </Link>
          </div>
        </nav>

        {/* ============================================================
            MODAL A: NOTIFICATIONS / WHAT'S NEW
        ============================================================ */}
        {showNotifModal && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/35 p-3 backdrop-blur-xs sm:items-center"
            onClick={() => setShowNotifModal(false)}
          >
            <div
              className="w-full max-w-[440px] rounded-[28px] border border-white bg-[#F8FBFF] p-5 shadow-[0_24px_60px_rgba(15,23,42,0.22)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#E8F2FF] text-[#165DFC]">
                    <Bell className="h-4 w-4" />
                  </div>
                  <h3 className="text-[16px] font-bold text-[#0F172A]">
                    {t("ข่าวสาร & ของแจกใหม่", "What's New")}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNotifModal(false)}
                  aria-label="ปิดหน้าต่าง"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#64748B] shadow-xs cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {notifications.map((n, idx) => (
                  <Link
                    key={idx}
                    href={n.href}
                    onClick={() => setShowNotifModal(false)}
                    className="block rounded-2xl border border-[#E4EEFA] bg-white p-3.5 transition hover:border-[#BFDBFE]"
                  >
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${n.tagColor}`}
                    >
                      {n.tag}
                    </span>
                    <p className="mt-1.5 text-[13.5px] font-bold text-[#0F172A]">
                      {n.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#64748B]">{n.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            MODAL B: CHIBI KRU AON QUICK CONCIERGE (Center Mascot Tap)
        ============================================================ */}
        {showConciergeModal && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/35 p-3 backdrop-blur-xs sm:items-center"
            onClick={() => setShowConciergeModal(false)}
          >
            <div
              className="w-full max-w-[440px] rounded-[28px] border border-white bg-[#F8FBFF] p-5 shadow-[0_24px_60px_rgba(15,23,42,0.22)]"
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
                    <h3 className="text-[16px] font-bold text-[#0F172A]">
                      {t("ให้ครูอ้นช่วยเลือกไหมครับ? ♡", "Need help choosing? ♡")}
                    </h3>
                    <p className="text-[12px] text-[#64748B]">
                      {t("เลือกทางลัดที่ตรงกับสิ่งที่กำลังหาได้เลย", "Pick a quick shortcut below")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowConciergeModal(false)}
                  aria-label="ปิดหน้าต่าง"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#64748B] shadow-xs cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2">
                <Link
                  href="/freebies"
                  onClick={() => setShowConciergeModal(false)}
                  className="flex items-center justify-between rounded-2xl border border-[#DBEAFE] bg-[#EFF5FF] px-4 py-3 text-[13.5px] font-bold text-[#1D4ED8]"
                >
                  <span className="flex items-center gap-2.5">
                    <Gift className="h-4 w-4" />
                    {t("อยากลองโหลดของแจกฟรี 0฿ ก่อน", "Try Freebies (0 THB) First")}
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/edu/music"
                  onClick={() => setShowConciergeModal(false)}
                  className="flex items-center justify-between rounded-2xl border border-[#FDE6CE] bg-[#FFF5EB] px-4 py-3 text-[13.5px] font-bold text-[#B45309]"
                >
                  <span className="flex items-center gap-2.5">
                    <Music className="h-4 w-4" />
                    {t("หาเพลงเด็ก & ใบงานลูก 3–6 ขวบ", "Kids Songs & Worksheets (3–6 yrs)")}
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/digital-vault"
                  onClick={() => setShowConciergeModal(false)}
                  className="flex items-center justify-between rounded-2xl border border-[#E4EEFA] bg-white px-4 py-3 text-[13.5px] font-bold text-[#0F172A]"
                >
                  <span className="flex items-center gap-2.5">
                    <Laptop className="h-4 w-4 text-[#2563EB]" />
                    {t("หาระบบโรงเรียน GAS / เบิกงบ", "School GAS Systems / Quotation")}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#94A3B8]" />
                </Link>

                <a
                  href={lineChatHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#2570FF] to-[#165DFC] px-4 py-3 text-[14px] font-bold text-white shadow-[0_8px_20px_-4px_rgba(22,93,252,0.38)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t("ทักแชต LINE OA (@deu6776s)", "Chat on LINE OA (@deu6776s)")}</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
