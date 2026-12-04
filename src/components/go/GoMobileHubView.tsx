"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Search,
  ChevronRight,
  Sparkles,
  Laptop,
  PawPrint,
  BookOpen,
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
  FileCheck2,
  Music,
  ExternalLink,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Wrench,
  Palette,
  Award,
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

interface KidsPlaylistTrack {
  id: string;
  code: string;
  titleTh: string;
  titleEn: string;
  tagTh: string;
  tagEn: string;
  durationLabel: string;
  cover: string;
  audioSrc: string;
}

const KIDS_PLAYLIST_TRACKS: KidsPlaylistTrack[] = [
  {
    id: "mus-ac02",
    code: "MUS-AC02",
    titleTh: "วางจอแล้วมาขยับตัว (ท่อนฮุค)",
    titleEn: "Screen-Free Move & Groove (Hook)",
    tagTh: "กิจกรรมไร้จอ • ขยับร่างกาย",
    tagEn: "Screen-Free Action Song",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-ac02.webp",
    audioSrc: "/audio/kids-preview/mus-ac02.mp3?v=hook",
  },
  {
    id: "mus-rt01",
    code: "MUS-RT01",
    titleTh: "แปรงฟันชึกๆ ชั่กๆ (ท่อนฮุค)",
    titleEn: "Sparkly Toothbrushing Song (Hook)",
    tagTh: "กิจวัตรเช้า-ก่อนนอน • แก๊ง 6 แมว",
    tagEn: "Morning & Bedtime Routine • 6 Cats",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-rt01.webp",
    audioSrc: "/audio/kids-preview/mus-rt01.mp3?v=hook",
  },
  {
    id: "mus-ac01",
    code: "MUS-AC01",
    titleTh: "กลองหัวใจตึกตัก (ท่อนฮุค)",
    titleEn: "Heartbeat Drum Rhythm (Hook)",
    tagTh: "ดนตรี & จังหวะ • ข้าวต้ม",
    tagEn: "Music & Rhythm • KhaoTom",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-ac01.webp",
    audioSrc: "/audio/kids-preview/mus-ac01.mp3?v=hook",
  },
  {
    id: "mus-ef01",
    code: "MUS-EF01",
    titleTh: "ไปโรงเรียนไม่ร้องไห้ (ท่อนฮุค)",
    titleEn: "Brave First Day at School (Hook)",
    tagTh: "EF เปิดเทอม • น้องบ็อบ",
    tagEn: "Brave School Prep • Bob",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-ef01.webp",
    audioSrc: "/audio/kids-preview/mus-ef01.mp3?v=hook",
  },
  {
    id: "mus-rt02",
    code: "MUS-RT02",
    titleTh: "ล้างมือฟองนุ่ม ปุ๊งๆ (ท่อนฮุค)",
    titleEn: "7-Step Happy Handwashing (Hook)",
    tagTh: "สุขอนามัยก่อนกินข้าว",
    tagEn: "Hygiene & Handwashing",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-rt02.webp",
    audioSrc: "/audio/kids-preview/mus-rt02.mp3?v=hook",
  },
  {
    id: "mus-rt03",
    code: "MUS-RT03",
    titleTh: "เก็บของเล่นเข้ากล่อง (ท่อนฮุค)",
    titleEn: "Tidy Up Toys Together (Hook)",
    tagTh: "ฝึกวินัย & รับผิดชอบ",
    tagEn: "Clean-Up & Discipline",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-rt03.webp",
    audioSrc: "/audio/kids-preview/mus-rt03.mp3?v=hook",
  },
  {
    id: "mus-ef02",
    code: "MUS-EF02",
    titleTh: "นักสืบจิ๋วส่องหาสมาธิ (ท่อนฮุค)",
    titleEn: "Little Detective Focus Song (Hook)",
    tagTh: "EF สมาธิ ป.1 • แซลมอน",
    tagEn: "Grade 1 EF Focus • Salmon",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-ef02.webp",
    audioSrc: "/audio/kids-preview/mus-ef02.mp3?v=hook",
  },
  {
    id: "mus-rt04",
    code: "MUS-RT04",
    titleTh: "ตื่นเช้าจัดกระเป๋าไปโรงเรียน (ท่อนฮุค)",
    titleEn: "Morning Backpack Ready (Hook)",
    tagTh: "กิจวัตรตอนเช้า • ทำเองได้",
    tagEn: "Morning Independence Routine",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-rt04.webp",
    audioSrc: "/audio/kids-preview/mus-rt04.mp3?v=hook",
  },
  {
    id: "mus-ed01",
    code: "MUS-ED01",
    titleTh: "สงกรานต์แสนดี (ท่อนฮุค)",
    titleEn: "Sweet Songkran Manners (Hook)",
    tagTh: "มารยาทไทย • น้องดำ & มามิ",
    tagEn: "Thai Manners & Family",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-ed01.webp",
    audioSrc: "/audio/kids-preview/mus-ed01.mp3?v=hook",
  },
];

function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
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

  // Interactive WOW Studio states (Real Spotify-style Kids Music Playlist)
  const [wowTab, setWowTab] = useState<"audio" | "gas">("audio");
  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(35);
  const [gasCompareMode, setGasCompareMode] = useState<"after" | "before">(
    "after"
  );

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = KIDS_PLAYLIST_TRACKS[currentTrackIdx];

  const stopAudioPreview = () => {
    const el = audioElRef.current;
    if (el) {
      el.pause();
    }
    setIsPlayingAudio(false);
  };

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
          // Fallback: if browser needs canplay before playing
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

  const handleSeekAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    const el = audioElRef.current;
    if (el && Number.isFinite(nextTime)) {
      el.currentTime = nextTime;
      setAudioCurrentTime(nextTime);
    }
  };

  useEffect(() => {
    const el = audioElRef.current;
    if (el && !el.getAttribute("src")) {
      el.setAttribute("src", KIDS_PLAYLIST_TRACKS[0].audioSrc);
    }
    return () => {
      if (el) {
        el.pause();
      }
    };
  }, []);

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
    "สวัสดีครับครูอ้น ทักมาจากหน้าเว็บ aiaon.tech สนใจสอบถามระบบโรงเรียน / สื่อการสอน / จ้างทำระบบหรือสติกเกอร์ 3D ครับ 🙏"
  );

  const lineHireHref = getLineOrderUrl(
    "สวัสดีครับครูอ้น สนใจปรึกษาจ้างทำระบบโรงเรียน / บอทแจ้งเตือน / สติกเกอร์ 3D หรือเชิญบรรยายครับ 🙏"
  );

  const impactStats = [
    { value: "20+", label: t("ระบบ GAS", "GAS Apps") },
    { value: "30+", label: t("อีบุ๊กครู", "E-Books") },
    { value: "16", label: t("สื่อเด็ก", "Kids Kits") },
    { value: "9", label: t("เพลงเด็ก", "Songs") },
  ];

  const pillarCards = [
    {
      id: "tech",
      href: "/digital-vault",
      audience: t("สำหรับครู/รร.", "For Teachers"),
      title: t("ระบบโรงเรียน GAS", "School GAS Apps"),
      subtitle: t("20+ ระบบ 0฿/เดือน & ว.PA", "20+ Zero-Fee Apps"),
      count: t(HOME_PILLAR_COUNTS.tech.th, HOME_PILLAR_COUNTS.tech.en),
      thumb: "/images/mockups/aona09_repair_telegram_mockup.jpg",
      thumbAlt: "ระบบแจ้งซ่อมและบริหารโรงเรียน GAS",
      bg: "bg-[#EFF5FF]",
      pillBg: "bg-[#DBEAFE] text-[#1D4ED8]",
    },
    {
      id: "prep",
      href: "/teacher-prep",
      audience: t("สำหรับสอบครู", "For Exam Prep"),
      title: t("ระบบช่วยครูเตรียมสอบ", "Teacher Exam System"),
      subtitle: t(
        "ติวสอบครูด้วยระบบฝึกทำข้อสอบอัจฉริยะ และเพลงจำ",
        "Smart exam practice system & mnemonic songs"
      ),
      count: t("สอบครูผู้ช่วย", "Teacher Exam"),
      thumb: "/images/v2/ebook-vol1-active-learning.webp",
      thumbAlt: "ระบบช่วยครูเตรียมสอบและเพลงช่วยจำสอบครูผู้ช่วย",
      bg: "bg-[#F6F2FF]",
      pillBg: "bg-[#E9DDFD] text-[#6D28D9]",
    },
    {
      id: "student",
      href: "/student-vault",
      audience: t("สำหรับนักเรียน", "For Students"),
      title: t("พอร์ต & สติกเกอร์ 3D", "TCAS & 3D Art"),
      subtitle: t("เว็บพอร์ต TCAS & สติกเกอร์", "Portfolio & Stickers"),
      count: t("Student & 3D", "Student & 3D"),
      thumb: "/images/stickers/set3_khaotom/01.png",
      thumbAlt: "ผลงานสติกเกอร์ LINE 3D และพอร์ต TCAS",
      bg: "bg-[#EEFBF7]",
      pillBg: "bg-[#CCFBF1] text-[#0F766E]",
    },
    {
      id: "edu",
      href: "/edu",
      audience: t("สำหรับพ่อแม่", "For Parents"),
      title: t("สื่อเด็ก Edu-Verse", "Edu-Verse Kids"),
      subtitle: t("นิทาน ใบงานไร้จอ เพลงเด็ก", "Books & Kids Songs"),
      count: t(HOME_PILLAR_COUNTS.edu.th, HOME_PILLAR_COUNTS.edu.en),
      thumb: "/edu/st05/01_cover.webp",
      thumbAlt: "นิทานภาพสีน้ำและใบงานแก๊ง 6 แมว",
      bg: "bg-[#FFF5EB]",
      pillBg: "bg-[#FDE6CE] text-[#B45309]",
    },
  ];

  const capabilities = [
    {
      id: "cap-gas",
      href: "/services",
      title: t("สร้างระบบโรงเรียน & SME", "School & SME Systems"),
      desc: t("เช็กชื่อ แจ้งซ่อม เกียรติบัตร QR • 0฿/เดือน", "Attendance, QR repair & bots • 0฿/mo"),
      tag: t("รับทำ & พร้อมใช้", "Custom & Ready"),
      iconBg: "bg-[#DBEAFE] text-[#1D4ED8]",
      Icon: Wrench,
    },
    {
      id: "cap-edu",
      href: "/edu",
      title: t("สื่อเด็ก & คู่มือครู AI", "Kids Media & AI Books"),
      desc: t("นิทาน 2 ภาษา ใบงาน EF คัมภีร์ ว.PA", "Bilingual books, EF sheets & E-Books"),
      tag: t("ใช้ได้ทั้งบ้าน/รร.", "Home & Class"),
      iconBg: "bg-[#FDE6CE] text-[#B45309]",
      Icon: BookOpen,
    },
    {
      id: "cap-music",
      href: "/music-store",
      title: t("แต่งเพลงเด็ก & เพลงจำ", "Kids & Mnemonic Music"),
      desc: t("เพลงท่าทางอนุบาล เพลงกฎหมายครู BGM", "Action songs, exam songs & BGM"),
      tag: t("ลิขสิทธิ์แท้", "Original Audio"),
      iconBg: "bg-[#CCFBF1] text-[#0F766E]",
      Icon: Music,
    },
    {
      id: "cap-3d",
      href: "/line-stickers",
      title: t("สติกเกอร์ 3D & บอท AI", "3D Stickers & AI Bots"),
      desc: t("ปั้นคาแรกเตอร์ 3D พอร์ต TCAS บอทตรวจสลิป", "3D LINE stickers, portfolios & bots"),
      tag: t("ออกแบบเฉพาะคุณ", "Bespoke 3D"),
      iconBg: "bg-[#E9DDFD] text-[#6D28D9]",
      Icon: Palette,
    },
  ];

  const notifications = [
    {
      tag: t("ใหม่ล่าสุด", "NEW"),
      tagColor: "bg-[#DBEAFE] text-[#1D4ED8]",
      title: t(
        "เปิดตัว 6 เพลงเด็กเล็ก + ชีตเนื้อเพลงแจกฟรี!",
        "6 Kids Action Songs + Free Lyric Sheets!"
      ),
      desc: t(
        "ฟังตัวอย่าง 30 วิ พร้อมดาวน์โหลดชีตและคลังเพลงลิขสิทธิ์",
        "Preview 30s audio & explore our music store."
      ),
      href: "/music-store",
    },
    {
      tag: t("แจกฟรี 0฿", "FREE"),
      tagColor: "bg-[#FEF3C7] text-[#B45309]",
      title: t(
        "คู่มือครู AI 100 คำสั่งลับ (Interactive Playbook)",
        "100 AI Teacher Prompts Interactive Playbook"
      ),
      desc: t(
        "เปิดอ่าน ก๊อปปี้คำสั่ง และสั่งพิมพ์ A4 ลง GoodNotes ได้เลย",
        "Read online, 1-click copy prompts, or print A4."
      ),
      href: "/playbook",
    },
    {
      tag: t("เบิกงบได้", "SCHOOL"),
      tagColor: "bg-[#DCFCE7] text-[#15803D]",
      title: t(
        "ออกใบเสร็จรับเงิน / ใบเสนอราคาให้โรงเรียน & SME",
        "Official Receipts & Quotations for Schools"
      ),
      desc: t(
        "รองรับชุดระบบ GAS 20 ระบบ และ Boxset ครู AI Vol. 1–5",
        "Available for all GAS systems & Mastery E-Books."
      ),
      href: "/bundles",
    },
  ];

  const audioProgressPercent =
    audioDuration > 0
      ? Math.min(100, Math.round((audioCurrentTime / audioDuration) * 100))
      : 0;

  return (
    <div className="min-h-screen w-full bg-[#EAF2FC] font-prompt text-[#0F172A] overflow-x-hidden selection:bg-[#2563EB]/20">
      {/* Centered Mobile-App Shell */}
      <div className="relative mx-auto min-h-screen w-full max-w-[480px] bg-[#F4F8FE] shadow-[0_0_60px_rgba(37,99,235,0.10)] pb-32">
        {/* ============================================================
            BLOCK 1. AUTHORITY SUNLIT HERO + REAL KRU AON PORTRAIT
        ============================================================ */}
        <section className="relative overflow-hidden pt-4 pb-11 px-5 bg-gradient-to-b from-[#C7E3FF] via-[#E4F1FF] to-[#F4F8FE]">
          {/* Real Kru Aon Portrait — crisp contrast, clear of top-right controls */}
          <div className="pointer-events-none absolute top-11 bottom-0 -right-2 w-[54%] overflow-hidden">
            <img
              src="/images/kru_aon_profile.webp"
              alt="ครูอ้น จิรวัฒน์ เดชเส้ง — AiAon Tech"
              className="h-full w-full object-cover object-top"
            />
            {/* Gentle edge blend without washing out portrait */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#DCEEFF] via-[#E4F1FF]/35 via-22% to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#F4F8FE] via-[#F4F8FE]/75 to-transparent" />
          </div>

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full py-1 pr-2 focus:outline-none"
            >
              <span className="text-[21px] font-bold tracking-tight text-[#0F172A]">
                AiAon<span className="text-[#165DFC]">Tech</span>
              </span>
              <Sparkles className="h-4 w-4 text-[#2563EB]" />
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleLang}
                aria-label="สลับภาษา TH / EN"
                className="flex h-10 items-center justify-center rounded-full border border-white/90 bg-white/80 px-3 text-xs font-bold text-[#1E3A8A] shadow-[0_6px_16px_rgba(30,64,175,0.08)] backdrop-blur-md transition active:scale-95 cursor-pointer"
              >
                {lang === "th" ? "TH" : "EN"}
              </button>

              <button
                type="button"
                onClick={() => setShowNotifModal(true)}
                aria-label="ประกาศและของใหม่"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/90 bg-white/80 text-[#0F172A] shadow-[0_6px_16px_rgba(30,64,175,0.08)] backdrop-blur-md transition active:scale-95 cursor-pointer"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white shadow-sm">
                  3
                </span>
              </button>
            </div>
          </div>

          {/* Authority Identity Block (Left 62%) */}
          <div className="relative z-10 mt-5 max-w-[62%]">
            <div className="inline-flex items-center gap-1 rounded-full border border-white/95 bg-white/85 px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8] shadow-[0_4px_12px_rgba(30,64,175,0.08)] backdrop-blur-md">
              <span>✨</span>
              <span>{t("ครูจริง · Maker · นักแต่งเพลง", "Teacher · Maker · Musician")}</span>
            </div>

            <h1 className="mt-2.5 text-[24px] font-extrabold leading-[1.15] tracking-tight text-[#0F172A]">
              {t("ครูอ้น AiAon", "Kru Aon • AiAon")}
            </h1>

            <p className="mt-1.5 text-[12.5px] font-medium leading-snug text-[#334155]">
              {t(
                "สร้างระบบโรงเรียน 0฿ · สื่อเด็ก 2 ภาษา · เพลง & งาน 3D ครบในที่เดียว",
                "Zero-fee school apps · bilingual kids kits · music & 3D art"
              )}
            </p>

            {/* Primary Freebie Hook Pill */}
            <Link
              href={HOME_ANNOUNCEMENT.href}
              className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#FDE68A] bg-[#FEF3C7] px-3.5 py-2 text-[12px] font-bold leading-snug text-[#78350F] shadow-[0_6px_16px_rgba(245,158,11,0.16)] transition hover:bg-[#FDE68A] active:scale-[0.98]"
            >
              <span className="shrink-0">🎁</span>
              <span>{t(HOME_ANNOUNCEMENT.th, HOME_ANNOUNCEMENT.en)}</span>
            </Link>
          </div>
        </section>

        {/* ============================================================
            1.5 IMPACT PROOF STRIP + FLOATING SEARCH BAR
        ============================================================ */}
        <div className="relative z-20 -mt-5 px-5 space-y-3">
          {/* Proof Counter Strip */}
          <div className="grid grid-cols-4 gap-1.5 rounded-[20px] border border-white bg-white/95 p-2.5 shadow-[0_10px_26px_-8px_rgba(37,99,235,0.12)] backdrop-blur-md">
            {impactStats.map((stat, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center justify-center rounded-xl bg-[#F8FBFF] py-1.5 px-1 text-center"
              >
                <span className="text-[15px] font-extrabold leading-none text-[#165DFC] tabular-nums">
                  {stat.value}
                </span>
                <span className="mt-1 text-[10.5px] font-semibold leading-none text-[#475569]">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

          {/* Search Pill */}
          <div className="relative flex items-center rounded-full border border-white bg-white px-4 py-2.5 shadow-[0_10px_26px_-8px_rgba(37,99,235,0.12)]">
            <Search className="h-4 w-4 shrink-0 text-[#475569]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(
                "ค้นหา เช่น ใบงานเด็ก, เช็กชื่อ, ว.PA, เพลง...",
                "Search worksheets, GAS apps, E-books..."
              )}
              className="ml-2.5 w-full bg-transparent text-[13px] font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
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
                className="ml-2 shrink-0 rounded-full bg-[#EFF5FF] px-3 py-1 text-[11.5px] font-bold text-[#1D4ED8] transition hover:bg-[#DBEAFE] cursor-pointer"
              >
                {t("ทั้งหมด", "All")}
              </button>
            )}
          </div>

          {/* Live Inline Search Dropdown */}
          {searchQuery.trim().length > 0 && (
            <div className="rounded-[22px] border border-[#E4EEFA] bg-white p-2 shadow-[0_14px_34px_-8px_rgba(37,99,235,0.16)]">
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
                        <p className="truncate text-[12px] text-[#64748B]">
                          {item.description}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#2563EB]" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="px-3 py-4 text-center text-xs text-[#64748B]">
                  {t(
                    "ไม่พบรายการที่ตรงกัน — ลองกดค้นหาทั้งหมดดูนะครับ",
                    "No matches found."
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ============================================================
            BLOCK 2. VISUAL BENTO 4 WORLDS (WITH REAL WORK THUMBNAILS)
        ============================================================ */}
        <section className="mt-6 px-5">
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

          <div className="mt-3 grid grid-cols-2 gap-3">
            {pillarCards.map((card) => (
              <Link
                key={card.id}
                href={card.href}
                className={`group flex flex-col justify-between rounded-[24px] ${card.bg} border border-white p-3.5 shadow-[0_8px_22px_-6px_rgba(37,99,235,0.09)] transition duration-200 hover:-translate-y-0.5 active:scale-[0.98]`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-sm">
                      <img
                        src={card.thumb}
                        alt={card.thumbAlt}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                      />
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-bold ${card.pillBg}`}
                    >
                      {card.audience}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-[14px] font-bold leading-snug text-[#0F172A]">
                    {card.title}
                  </h3>
                  <p className="mt-0.5 text-[12px] font-medium leading-snug text-[#475569]">
                    {card.subtitle}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${card.pillBg}`}
                  >
                    {card.count}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#64748B] transition group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================================================
            BLOCK 3. INTERACTIVE WOW STUDIO (SPOTIFY-STYLE KIDS PLAYLIST + GAS)
        ============================================================ */}
        <section className="mt-7 px-5">
          <audio
            ref={audioElRef}
            preload="metadata"
            onPlay={() => setIsPlayingAudio(true)}
            onPause={() => setIsPlayingAudio(false)}
            onTimeUpdate={(e) =>
              setAudioCurrentTime(e.currentTarget.currentTime)
            }
            onLoadedMetadata={(e) => {
              if (Number.isFinite(e.currentTarget.duration)) {
                setAudioDuration(e.currentTarget.duration);
              }
            }}
            onEnded={() => playTrackAtIndex(currentTrackIdx + 1)}
          />

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-bold tracking-tight text-[#0F172A]">
                {t(
                  "ลองฟังท่อนฮุค & สัมผัสของจริง ✨",
                  "Try Live Hook Previews & Tools ✨"
                )}
              </h2>
              <p className="text-[12px] font-medium text-[#64748B]">
                {t(
                  "คัดท่อนฮุค 35 วิ เพลงเด็กตัวจริงให้กดฟังทันที หรือเทียบระบบ GAS",
                  "Stream 35s catchy kids song hooks or compare school GAS speed"
                )}
              </p>
            </div>
          </div>

          <div className="mt-3 rounded-[26px] border border-[#E4EEFA] bg-white p-4 shadow-[0_12px_30px_-8px_rgba(37,99,235,0.10)]">
            {/* 2-Tab Segmented Control (Kids Music FIRST) */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F1F6FD] p-1">
              <button
                type="button"
                onClick={() => setWowTab("audio")}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-[12.5px] font-bold transition cursor-pointer ${
                  wowTab === "audio"
                    ? "bg-white text-[#0F766E] shadow-xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Volume2 className="h-4 w-4" />
                <span>{t("🐾 เพลงเด็ก Edu-Verse", "🐾 Kids Playlist")}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAudioPreview();
                  setWowTab("gas");
                }}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-[12.5px] font-bold transition cursor-pointer ${
                  wowTab === "gas"
                    ? "bg-white text-[#1D4ED8] shadow-xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Zap className="h-4 w-4" />
                <span>{t("⚡ เทียบระบบ GAS", "⚡ Before / After")}</span>
              </button>
            </div>

            {wowTab === "audio" ? (
              <div className="mt-3.5">
                {/* Spotify-Style Now Playing Deck (Warm Editorial) */}
                <div className="rounded-2xl border border-[#CCFBF1] bg-gradient-to-br from-[#F0FDFA] via-[#FFFDF7] to-[#FFF7ED] p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-md">
                      <img
                        src={currentTrack.cover}
                        alt={t(currentTrack.titleTh, currentTrack.titleEn)}
                        className="h-full w-full object-cover"
                      />
                      {isPlayingAudio && (
                        <span className="absolute right-1 bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#0F766E] text-white shadow-xs">
                          <Music className="h-3 w-3 animate-pulse" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center rounded-full bg-[#CCFBF1] px-2 py-0.5 text-[10px] font-bold text-[#0F766E]">
                          {isPlayingAudio
                            ? t("กำลังเล่น • ท่อนฮุค 35 วิ", "PLAYING • 35s HOOK")
                            : t("ท่อนฮุค 35 วิ • ครบ 9 เพลง", "35s HOOK • ALL 9 SONGS")}
                        </span>
                        <span className="text-[11px] font-bold text-[#64748B] tabular-nums">
                          {currentTrackIdx + 1}/{KIDS_PLAYLIST_TRACKS.length}
                        </span>
                      </div>

                      <h3 className="mt-1 truncate text-[15px] font-extrabold text-[#0F172A]">
                        {t(currentTrack.titleTh, currentTrack.titleEn)}
                      </h3>
                      <p className="truncate text-[12px] font-medium text-[#475569]">
                        {t(currentTrack.tagTh, currentTrack.tagEn)} •{" "}
                        {currentTrack.code}
                      </p>
                    </div>
                  </div>

                  {/* Scrubbable Progress Bar */}
                  <div className="mt-3">
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, Math.floor(audioDuration))}
                      value={Math.min(
                        Math.floor(audioDuration),
                        Math.floor(audioCurrentTime)
                      )}
                      onChange={handleSeekAudio}
                      aria-label={t("เลื่อนเวลาเพลง", "Seek audio position")}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#CCFBF1] accent-[#0F766E]"
                      style={{
                        background: `linear-gradient(to right, #0F766E ${audioProgressPercent}%, #CCFBF1 ${audioProgressPercent}%)`,
                      }}
                    />
                    <div className="mt-1 flex items-center justify-between text-[11px] font-semibold text-[#64748B] tabular-nums">
                      <span>{formatAudioTime(audioCurrentTime)}</span>
                      <span>{formatAudioTime(audioDuration)}</span>
                    </div>
                  </div>

                  {/* Spotify-Style Playback Bar */}
                  <div className="mt-2.5 flex items-center justify-between gap-2">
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
                          isPlayingAudio
                            ? t("หยุดชั่วคราว", "Pause")
                            : t("เล่นเพลง", "Play")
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
                      href="/music-store"
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#CCFBF1] bg-white px-3.5 text-[12px] font-bold text-[#0F766E] transition hover:bg-[#F0FDFA]"
                    >
                      <span>{t("ดูเพลงเต็ม + ชีตฟรี", "Full Album")}</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Spotify-Style Clickable Playlist Rows (All 9 Songs) */}
                <div className="mt-3 max-h-[320px] overflow-y-auto divide-y divide-[#F1F5F9] rounded-2xl border border-[#E4EEFA] bg-[#FAFBFD] px-2 py-1">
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
              </div>
            ) : (
              <div className="mt-3.5">
                {/* Before / After Toggle */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setGasCompareMode("before")}
                    className={`flex-1 rounded-xl border px-3 py-2 text-[12px] font-bold transition cursor-pointer ${
                      gasCompareMode === "before"
                        ? "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]"
                        : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                    }`}
                  >
                    {t("😓 งานเอกสารแบบเดิม", "😓 Manual Paperwork")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGasCompareMode("after")}
                    className={`flex-1 rounded-xl border px-3 py-2 text-[12px] font-bold transition cursor-pointer ${
                      gasCompareMode === "after"
                        ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                    }`}
                  >
                    {t("🚀 ระบบ GAS ครูอ้น", "🚀 AiAon GAS Apps")}
                  </button>
                </div>

                <div
                  className={`mt-3 rounded-2xl border p-3.5 transition ${
                    gasCompareMode === "after"
                      ? "border-[#BFDBFE] bg-gradient-to-br from-[#EFF6FF] via-white to-[#F0F9FF]"
                      : "border-[#FECDD3] bg-gradient-to-br from-[#FFF1F2] via-white to-[#FFF7ED]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        gasCompareMode === "after"
                          ? "bg-[#DBEAFE] text-[#1D4ED8]"
                          : "bg-[#FFE4E6] text-[#BE123C]"
                      }`}
                    >
                      {gasCompareMode === "after"
                        ? t("ประหยัดเวลา 95%", "95% Time Saved")
                        : t("ปัญหาครูไทยส่วนใหญ่", "Common School Bottleneck")}
                    </span>
                    <span className="text-[13px] font-extrabold text-[#0F172A] tabular-nums">
                      {gasCompareMode === "after"
                        ? t("0฿ / เดือน", "0 THB / mo")
                        : t("3+ ชม. / สัปดาห์", "3+ hrs / wk")}
                    </span>
                  </div>

                  <ul className="mt-3 space-y-2 text-[12.5px] font-medium text-[#1E293B]">
                    {gasCompareMode === "after" ? (
                      <>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                          <span>
                            {t(
                              "เช็กชื่อ-แจ้งซ่อมผ่านมือถือ แจ้งเตือน Telegram ทันทีใน 10 วิ",
                              "Mobile attendance & repair alerts to Telegram in 10 sec"
                            )}
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                          <span>
                            {t(
                              "ออกเกียรติบัตร QR + รายงาน PDF 1 คลิก เก็บเป็นผลงาน ว.PA ได้เลย",
                              "1-click QR certificates & executive PDF reports"
                            )}
                          </span>
                        </li>
                      </>
                    ) : (
                      <>
                        <li className="flex items-start gap-2">
                          <X className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                          <span>
                            {t(
                              "จดกระดาษ ถ่ายรูปลงไลน์กลุ่ม ข้อมูลกระจัดกระจาย ตามงานยาก",
                              "Scattered paper logs and buried group chat messages"
                            )}
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <X className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                          <span>
                            {t(
                              "ต้องมานั่งพิมพ์เกียรติบัตรและสรุปรายงานทีละใบช่วงสิ้นเทอม",
                              "Hours spent manually typing certificates & term reports"
                            )}
                          </span>
                        </li>
                      </>
                    )}
                  </ul>

                  <Link
                    href="/digital-vault"
                    className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 text-[13px] font-bold text-white shadow-[0_6px_16px_-3px_rgba(29,78,216,0.35)] transition hover:bg-[#1E40AF] active:scale-[0.98]"
                  >
                    <span>{t("ดูคลัง 20+ ระบบโรงเรียน GAS", "Explore 20+ School GAS Apps")}</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ============================================================
            BLOCK 4. WHAT I CAN BUILD FOR YOU (CAPABILITIES & SERVICES)
        ============================================================ */}
        <section className="mt-7 px-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-bold tracking-tight text-[#0F172A]">
                {t("ครูอ้นทำอะไรได้บ้าง? 🛠️", "What I Can Build 🛠️")}
              </h2>
              <p className="text-[12px] font-medium text-[#64748B]">
                {t(
                  "มีทั้งระบบพร้อมใช้ และรับออกแบบเฉพาะโรงเรียน/ธุรกิจ",
                  "Ready-to-use digital kits & custom builds for your team"
                )}
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {capabilities.map((cap) => {
              const Icon = cap.Icon;
              return (
                <Link
                  key={cap.id}
                  href={cap.href}
                  className="group flex flex-col justify-between rounded-[22px] border border-[#E4EEFA] bg-white p-3.5 shadow-[0_8px_22px_-8px_rgba(37,99,235,0.08)] transition hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${cap.iconBg}`}
                      >
                        <Icon className="h-4 w-4 stroke-[2.2]" />
                      </span>
                      <span className="rounded-full bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-bold text-[#475569] border border-[#E2E8F0]">
                        {cap.tag}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-[13.5px] font-bold leading-snug text-[#0F172A]">
                      {cap.title}
                    </h3>
                    <p className="mt-1 text-[12px] leading-snug text-[#64748B]">
                      {cap.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Direct Hire / Custom Consultation Strip */}
          <a
            href={lineHireHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex min-h-[48px] items-center justify-between gap-2 rounded-[20px] border border-[#BFDBFE] bg-gradient-to-r from-[#EFF6FF] to-[#FFFFFF] px-4 py-2.5 shadow-xs transition hover:border-[#93C5FD] active:scale-[0.99]"
          >
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-[#0F172A]">
                {t(
                  "อยากสั่งทำระบบ · บอท · สติกเกอร์ 3D?",
                  "Need a custom app, bot, or 3D set?"
                )}
              </p>
              <p className="truncate text-[11.5px] text-[#475569]">
                {t(
                  "ทักปรึกษาครูอ้นตรงได้เลย ออกใบเสนอราคาได้",
                  "Chat directly with Kru Aon • Official quotation ready"
                )}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#165DFC] px-3 py-1.5 text-[12px] font-bold text-white">
              {t("ปรึกษาเลย", "Consult")}
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          </a>
        </section>

        {/* ============================================================
            BLOCK 5. FLAGSHIP BESTSELLERS (SSOT)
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

          {/* Filter Pills */}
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
                    className={`inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold ${item.badgeClass}`}
                  >
                    {t(item.badgeTh, item.badgeEn)}
                  </span>
                  <h3 className="mt-1 line-clamp-1 text-[14px] font-bold text-[#0F172A]">
                    {t(item.titleTh, item.titleEn)}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[12px] text-[#64748B]">
                    {t(item.subtitleTh, item.subtitleEn)}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[14px] font-extrabold text-[#165DFC] tabular-nums">
                        {item.price}
                      </span>
                      {item.oldPrice && (
                        <span className="text-[11.5px] font-medium text-[#94A3B8] line-through tabular-nums">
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
            BLOCK 6. CREATOR CREDIBILITY & ZERO-FRICTION CTA CARD
        ============================================================ */}
        <section className="mt-7 px-5">
          <div className="rounded-[26px] border border-[#E4EEFA] bg-white p-4 shadow-[0_12px_30px_-8px_rgba(37,99,235,0.09)]">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 rounded-full ring-2 ring-[#DBEAFE]">
                <img
                  src="/images/kru_aon_profile.webp"
                  alt="ครูอ้น จิรวัฒน์ เดชเส้ง"
                  className="h-full w-full rounded-full object-cover object-top"
                />
                <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-[#06C755] ring-2 ring-white" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-[14px] font-bold text-[#0F172A]">
                    {t("ครูอ้น จิรวัฒน์ เดชเส้ง", "Kru Aon • Jirawat D.")}
                  </p>
                  <Award className="h-4 w-4 shrink-0 text-[#2563EB]" />
                </div>
                <p className="truncate text-[12px] text-[#64748B]">
                  {t(
                    "ครูตัวจริง รร.หาดใหญ่วิทยาลัย • ผู้ก่อตั้ง AiAon Tech",
                    "Real Educator & Founder of AiAon Tech"
                  )}
                </p>
              </div>
            </div>

            {/* Trust Micro-Badges */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t("ใช้งานจริงในโรงเรียน", "School-Tested")}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-bold text-[#15803D]">
                <FileCheck2 className="h-3.5 w-3.5" />
                {t("ออกใบเสร็จ/ใบเสนอราคาได้", "Official Receipt")}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF9C3] px-2.5 py-1 text-[11px] font-bold text-[#854D0E]">
                <Zap className="h-3.5 w-3.5" />
                {t("ส่งลิงก์อัตโนมัติ 24 ชม.", "24/7 Instant")}
              </span>
            </div>

            {/* Dual Primary Action Buttons */}
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <Link
                href="/freebies"
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] px-3 text-[13px] font-bold text-[#78350F] transition hover:bg-[#FDE68A] active:scale-[0.98]"
              >
                <Gift className="h-4 w-4" />
                <span>{t("รับของแจกฟรี 0฿", "Freebies 0฿")}</span>
              </Link>

              <a
                href={lineChatHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl bg-[#007A36] px-3 text-[13px] font-bold text-white shadow-[0_6px_16px_-3px_rgba(0,122,54,0.35)] transition hover:bg-[#00662D] active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t("ทัก LINE OA", "Chat LINE OA")}</span>
              </a>
            </div>

            {/* Compact Utility Strip */}
            <div className="mt-3 flex items-center justify-between border-t border-[#F1F5F9] pt-3 text-[12px] font-semibold text-[#475569]">
              <Link
                href="/playbook"
                className="inline-flex items-center gap-1 hover:text-[#165DFC]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>{t("คู่มือ AI ฟรี", "AI Playbook")}</span>
              </Link>

              {onRequestFullSite ? (
                <button
                  type="button"
                  onClick={onRequestFullSite}
                  className="inline-flex items-center gap-1 hover:text-[#165DFC] cursor-pointer"
                >
                  <Globe className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>{t("ดูเว็บเต็ม", "Full Site")}</span>
                </button>
              ) : (
                <Link
                  href="/?full=1"
                  className="inline-flex items-center gap-1 hover:text-[#165DFC]"
                >
                  <Globe className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>{t("ดูเว็บเต็ม", "Full Site")}</span>
                </Link>
              )}

              <button
                type="button"
                onClick={handleCopyGoLink}
                className="inline-flex items-center gap-1 text-[#1D4ED8] cursor-pointer"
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
          </div>
        </section>

        {/* ============================================================
            7. FLOATING PILL BOTTOM DOCK + POP-OUT REAL KRU AON AVATAR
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
            MODAL B: KRU AON QUICK CONCIERGE (Center Avatar Tap)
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
                      {t(
                        "เลือกทางลัดที่ตรงกับสิ่งที่กำลังหาได้เลย",
                        "Pick a quick shortcut below"
                      )}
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
                  href="/music-store"
                  onClick={() => setShowConciergeModal(false)}
                  className="flex items-center justify-between rounded-2xl border border-[#FDE6CE] bg-[#FFF5EB] px-4 py-3 text-[13.5px] font-bold text-[#B45309]"
                >
                  <span className="flex items-center gap-2.5">
                    <Music className="h-4 w-4" />
                    {t(
                      "หาเพลงเด็ก & ใบงานลูก 3–6 ขวบ",
                      "Kids Songs & Worksheets (3–6 yrs)"
                    )}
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
                    {t(
                      "หาระบบโรงเรียน GAS / เบิกงบ",
                      "School GAS Systems / Quotation"
                    )}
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
                  <span>
                    {t(
                      `ทักแชต LINE OA (${LINE_OA_ID})`,
                      `Chat on LINE OA (${LINE_OA_ID})`
                    )}
                  </span>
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
