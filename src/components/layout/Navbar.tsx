"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  LogIn,
  LogOut,
  LayoutDashboard,
  GraduationCap,
  Gift,
  Briefcase,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  Music,
  BookOpen,
  Search,
  Crown,
  Database,
  PawPrint,
  Target,
  Backpack,
  Cat,
  Sliders,
  Radio,
  UserRound,
  Zap,
  ScrollText,
  ArrowUpRight,
  Globe,
} from "lucide-react";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import { useCommandMenu } from "@/components/command-menu/CommandMenuProvider";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { logout } from "@/app/login/actions";
import { cn } from "@/lib/utils";
import { createClient as createBrowserSupabase } from "@/utils/supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import {
  NAVIGATION_PILLARS,
  type NavIconKey,
  type NavPillarGroup,
  type PillarId,
} from "@/config/navigationRegistry";

const ICON_MAP: Record<NavIconKey, React.ComponentType<{ className?: string }>> = {
  crown: Crown,
  database: Database,
  sparkles: Sparkles,
  "shield-check": ShieldCheck,
  briefcase: Briefcase,
  "paw-print": PawPrint,
  "book-open": BookOpen,
  "graduation-cap": GraduationCap,
  target: Target,
  backpack: Backpack,
  music: Music,
  cat: Cat,
  sliders: Sliders,
  radio: Radio,
  "user-round": UserRound,
  zap: Zap,
  "scroll-text": ScrollText,
};

const STATIC_EXAM_ROUTES = new Set([
  "/KruRank",
  "/krurank",
  "/TGATPro",
  "/tgatpro",
  "/KuruPro",
  "/kurupro",
  "/DirectorPro",
  "/directorpro",
  "/ICPro",
  "/icpro",
  "/OmsinPro",
  "/omsinpro",
  "/GorPorPro",
  "/gorporpro",
  "/SobTongtin",
  "/sobtongtin",
  "/PolicePro",
  "/policepro",
  "/M1Pro",
  "/m1pro",
  "/M4Pro",
  "/m4pro",
]);

function getPillarIconStyles(pillar: PillarId) {
  switch (pillar) {
    case "tech":
      return "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]";
    case "edu":
      return "bg-[#FEF9EF] text-[#92400E] border-[#FDE68A]";
    case "audio":
      return "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]";
    case "studio":
      return "bg-[#FAF5FF] text-[#6D28D9] border-[#DDD6FE]";
    case "about":
    default:
      return "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]";
  }
}

function getBadgeStyles(tone?: "blue" | "amber" | "violet" | "teal" | "rose") {
  switch (tone) {
    case "blue":
      return "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]";
    case "violet":
      return "bg-[#FAF5FF] text-[#6D28D9] border-[#DDD6FE]";
    case "teal":
      return "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]";
    case "rose":
      return "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]";
    case "amber":
    default:
      return "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]";
  }
}

interface NavbarProps {
  /** Optional initial user (e.g. from a server component). Normally resolved client-side. */
  user?: SupabaseUser | null;
}

export function Navbar({ user: initialUser = null }: NavbarProps) {
  const pathname = usePathname();
  const { lang, setLang, t } = useSiteLang();
  const [user, setUser] = useState<SupabaseUser | null>(initialUser);
  const { open: openCommandMenu } = useCommandMenu();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Desktop Mega Menu state (supports hover, click, keyboard & Escape)
  const [activePillarId, setActivePillarId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Single-open Mobile Accordion state (opening one collapses others)
  const [openMobilePillar, setOpenMobilePillar] = useState<string | null>("teacher-systems");

  // Resolve Supabase auth state client-side (gracefully clear expired refresh tokens)
  useEffect(() => {
    const supabase = createBrowserSupabase();
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          supabase.auth.signOut({ scope: "local" }).catch(() => {});
          if (active) setUser(null);
          return;
        }
        if (active) setUser(data.session?.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    setUser(null);
    try {
      await createBrowserSupabase().auth.signOut();
    } catch {
      // ignore – server action below also clears session
    }
    await logout();
  };

  // Close menus on route change
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setActivePillarId(null);
      setMobileOpen(false);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Scroll shadow effect
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      setIsScrolled(scrollTop > 12);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Outside click & Escape key dismissal
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActivePillarId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePillarId(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const openDesktopMenu = (id: string) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setActivePillarId(id);
  };

  const scheduleCloseDesktopMenu = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setActivePillarId(null);
    }, 160);
  };

  const activeGroup: NavPillarGroup | undefined = NAVIGATION_PILLARS.find(
    (g) => g.id === activePillarId
  );

  if (pathname === "/go") {
    return null;
  }

  return (
    <header
      ref={navRef}
      data-aiaon-shell=""
      className={cn(
        "aiaon-smart-sticky-bar sticky top-0 z-50 w-full transition-all duration-200 border-b border-[#E2E8F0] bg-[#F8FAFC]/95 backdrop-blur-md text-[#0F172A]",
        isScrolled && "shadow-[0_8px_24px_rgba(15,23,42,0.07)] bg-[#F8FAFC]/98"
      )}
    >
      <div className="max-w-[1360px] mx-auto flex h-[62px] lg:h-[72px] items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-5">
        {/* Master Brand Logo (Official Outlined SVG — AiAon Brand Kit V2.0) */}
        <Link
          href="/"
          aria-label={t("AiAon Tech — หน้าแรก", "AiAon Tech — Home")}
          className="shrink-0 inline-flex items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-xl py-1"
        >
          <img
            src="/brand/svg/aiaon-tech_lockup_horizontal_fullcolor-on-light.svg"
            alt="AiAon Tech"
            className="h-6 sm:h-7 xl:h-8 w-auto max-w-[132px] sm:max-w-none object-contain transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </Link>

        {/* Desktop 4-Flagship + More Navigation (>= 1024px) */}
        <nav
          aria-label={t("เมนูหลัก 4 เรือธง", "Main 4-flagship navigation")}
          className="hidden lg:flex items-center gap-0.5 shrink-0"
          onMouseLeave={scheduleCloseDesktopMenu}
        >
          {NAVIGATION_PILLARS.map((group) => {
            if (group.directHref) {
              const isDirectActive = pathname.startsWith(group.directHref);
              return (
                <Link
                  key={group.id}
                  href={group.directHref}
                  onMouseEnter={() => setActivePillarId(null)}
                  onClick={() => setActivePillarId(null)}
                  className={cn(
                    "inline-flex items-center gap-1 px-1.5 xl:px-2.5 py-2 rounded-xl text-[12px] xl:text-[13px] font-prompt font-semibold transition-colors select-none whitespace-nowrap shrink-0",
                    isDirectActive
                      ? "bg-[#FAF5FF] text-[#6D28D9] ring-1 ring-[#DDD6FE] shadow-2xs"
                      : "text-[#0F172A] hover:text-[#6D28D9] hover:bg-[#FAF5FF]"
                  )}
                >
                  {group.number && (
                    <span className="hidden 2xl:inline text-[11px] font-mono font-bold text-[#7C3AED]">
                      {group.number}
                    </span>
                  )}
                  <span>{t(group.labelTh, group.label)}</span>
                </Link>
              );
            }

            const isOpen = activePillarId === group.id;
            const isMore = group.id === "more";
            const isHubActive = group.hubHref
              ? pathname === group.hubHref || pathname.startsWith(`${group.hubHref}/`)
              : false;
            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => openDesktopMenu(group.id)}
              >
                {group.hubHref ? (
                  <Link
                    href={group.hubHref}
                    aria-expanded={isOpen}
                    aria-controls={`mega-menu-${group.id}`}
                    onClick={() => setActivePillarId(null)}
                    className={cn(
                      "inline-flex items-center gap-1 px-1.5 xl:px-2.5 py-2 rounded-xl text-[12px] xl:text-[13px] font-prompt font-semibold transition-colors cursor-pointer select-none whitespace-nowrap shrink-0",
                      isOpen || isHubActive
                        ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                        : "text-[#0F172A] hover:text-[#2563EB] hover:bg-white/80"
                    )}
                  >
                    {group.number && (
                      <span
                        className="hidden 2xl:inline text-[11px] font-mono font-bold"
                        style={{ color: group.accentHex }}
                      >
                        {group.number}
                      </span>
                    )}
                    <span>{t(group.labelTh, group.label)}</span>
                    <ChevronDown
                      className={cn(
                        "w-3.5 h-3.5 text-[#64748B] transition-transform duration-200",
                        isOpen && "rotate-180 text-[#0F172A]"
                      )}
                    />
                  </Link>
                ) : (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`mega-menu-${group.id}`}
                    onClick={() =>
                      setActivePillarId(isOpen ? null : group.id)
                    }
                    className={cn(
                      "inline-flex items-center gap-1 px-1.5 xl:px-2.5 py-2 rounded-xl text-[12px] xl:text-[13px] font-prompt transition-colors cursor-pointer select-none whitespace-nowrap shrink-0",
                      isMore ? "font-medium" : "font-semibold",
                      isOpen
                        ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                        : isMore
                          ? "text-[#64748B] hover:text-[#0F172A] hover:bg-white/70"
                          : "text-[#0F172A] hover:text-[#2563EB] hover:bg-white/80"
                    )}
                  >
                    {group.number && (
                      <span
                        className="hidden 2xl:inline text-[11px] font-mono font-bold"
                        style={{ color: group.accentHex }}
                      >
                        {group.number}
                      </span>
                    )}
                    <span>{t(group.labelTh, group.label)}</span>
                    <ChevronDown
                      className={cn(
                        "w-3.5 h-3.5 text-[#64748B] transition-transform duration-200",
                        isOpen && "rotate-180 text-[#0F172A]"
                      )}
                    />
                  </button>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Action Controls (Desktop) */}
        <div className="hidden lg:flex items-center gap-1 xl:gap-1.5 shrink-0">
          {/* Global Language Switcher (TH | EN) */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-xl bg-white border border-[#E2E8F0] p-0.5 text-[11px] font-bold shadow-2xs shrink-0"
          >
            <button
              type="button"
              onClick={() => setLang("th")}
              className={cn(
                "px-2 py-1 rounded-lg transition-colors cursor-pointer",
                lang === "th"
                  ? "bg-[#0F172A] text-white"
                  : "text-[#475569] hover:text-[#0F172A]"
              )}
            >
              TH
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={cn(
                "px-2 py-1 rounded-lg transition-colors cursor-pointer",
                lang === "en"
                  ? "bg-[#0F172A] text-white"
                  : "text-[#475569] hover:text-[#0F172A]"
              )}
            >
              EN
            </button>
          </div>

          {/* Quick Search (⌘K) */}
          <button
            type="button"
            onClick={openCommandMenu}
            aria-label={t("ค้นหาด่วน (Ctrl+K)", "Quick Search (Ctrl+K)")}
            className="inline-flex items-center gap-1.5 px-2 xl:px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#2563EB]/40 text-[#475569] hover:text-[#0F172A] text-xs font-prompt transition-all cursor-pointer shadow-2xs shrink-0"
          >
            <Search className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="hidden 2xl:inline">{t("ค้นหา...", "Search...")}</span>
            <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
              ⌘K
            </kbd>
          </button>

          {/* 🎁 Freebies Lead Magnet CTA (WCAG AA 8.15:1) */}
          <Link
            href="/freebies"
            className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#78350F] border border-[#FDE68A] text-[12px] xl:text-[13px] font-prompt font-semibold transition-all whitespace-nowrap shadow-2xs shrink-0"
          >
            <Gift className="w-3.5 h-3.5 shrink-0" />
            <span>{t("แจกฟรี", "Freebies")}</span>
          </Link>

          {/* Auth-Aware Console CTA */}
          {user ? (
            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-[12px] xl:text-[13px] font-prompt font-semibold transition-all whitespace-nowrap"
              >
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                <span>{t("แผงควบคุม", "Console")}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label={t("ออกจากระบบ", "Sign Out")}
                title={t("ออกจากระบบ", "Sign Out")}
                className="inline-flex items-center justify-center p-2 rounded-xl border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#BE123C] hover:border-[#FECDD3] hover:bg-[#FFF1F2] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-[12px] xl:text-[13px] font-prompt font-semibold transition-all whitespace-nowrap shadow-xs shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>{t("เข้าสู่ระบบ", "Sign In")}</span>
            </Link>
          )}
        </div>

        {/* Mobile Actions (< 1024px) */}
        <div className="flex lg:hidden items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setLang(lang === "th" ? "en" : "th")}
            aria-label="Switch Language"
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] text-[11px] sm:text-xs font-extrabold cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={openCommandMenu}
            aria-label={t("ค้นหาด่วน (Ctrl+K)", "Quick Search")}
            className="p-2 sm:p-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <Search className="h-4 w-4 text-[#2563EB]" />
          </button>

          <Link
            href="/freebies"
            className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A] text-[11px] sm:text-xs font-prompt font-semibold whitespace-nowrap"
          >
            <Gift className="w-3.5 h-3.5" />
            <span>{t("ฟรี", "Free")}</span>
          </Link>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label={t("เปิดเมนูหลัก", "Open main menu")}
              className="p-2 sm:p-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[88vw] max-w-[380px] bg-[#F8FAFC] text-[#0F172A] border-l border-[#E2E8F0] overflow-y-auto px-5 pt-6 pb-24"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) setMobileOpen(false);
              }}
            >
              <SheetTitle className="text-left font-prompt text-lg font-bold text-[#0F172A] flex items-center gap-2 pb-4 border-b border-[#E2E8F0]">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                AiAon Universe
              </SheetTitle>

              {/* Single-Open 4-Flagship + More Drawer */}
              <div className="flex flex-col gap-2.5 mt-4">
                {NAVIGATION_PILLARS.map((group) => {
                  if (group.directHref) {
                    return (
                      <Link
                        key={group.id}
                        href={group.directHref}
                        className="rounded-2xl bg-[#FAF5FF] border border-[#DDD6FE] px-4 py-3.5 flex items-center justify-between gap-2 font-prompt shadow-2xs hover:bg-[#F3E8FF] transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {group.number && (
                            <span
                              className="text-xs font-mono font-bold shrink-0"
                              style={{ color: group.accentHex }}
                            >
                              {group.number}
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-[#0F172A] truncate">
                                {t(group.labelTh, group.label)}
                              </span>
                              {group.directBadge && (
                                <span
                                  className={cn(
                                    "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                                    getBadgeStyles(group.directBadgeTone)
                                  )}
                                >
                                  {t(
                                    group.directBadge,
                                    group.directBadgeEn ?? group.directBadge
                                  )}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#64748B] truncate">
                              {t(group.thaiLabel, group.enSubtitle)}
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#6D28D9] shrink-0" />
                      </Link>
                    );
                  }

                  const isExpanded = openMobilePillar === group.id;
                  return (
                    <div
                      key={group.id}
                      className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden shadow-2xs"
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setOpenMobilePillar(isExpanded ? null : group.id)
                        }
                        className="w-full flex items-center justify-between px-4 py-3.5 text-left font-prompt cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          {group.number && (
                            <span
                              className="text-xs font-mono font-bold"
                              style={{ color: group.accentHex }}
                            >
                              {group.number}
                            </span>
                          )}
                          <div>
                            <div className="text-sm font-bold text-[#0F172A]">
                              {t(group.labelTh, group.label)}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {t(group.thaiLabel, group.enSubtitle)}
                            </div>
                          </div>
                        </div>
                        <ChevronDown
                          className={cn(
                            "w-4 h-4 text-[#64748B] transition-transform duration-200",
                            isExpanded && "rotate-180 text-[#0F172A]"
                          )}
                        />
                      </button>

                      {isExpanded && (
                        <div className="px-3 pb-3 pt-1 flex flex-col gap-1.5 border-t border-[#F1F5F9]">
                          {group.items.map((item) => {
                            const IconComp = ICON_MAP[item.icon];
                            const isZip = item.href.endsWith(".zip");
                            const isPdf = item.href.endsWith(".pdf");
                            const isStaticHtmlOrFile =
                              STATIC_EXAM_ROUTES.has(item.href) || isZip || isPdf;
                            const inner = (
                              <>
                                <div
                                  className={cn(
                                    "w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5",
                                    getPillarIconStyles(group.pillar)
                                  )}
                                >
                                  <IconComp className="w-4 h-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-sm font-semibold text-[#0F172A] truncate">
                                      {t(item.label, item.labelEn)}
                                    </span>
                                    {item.badge && (
                                      <span
                                        className={cn(
                                          "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                                          getBadgeStyles(item.badgeTone)
                                        )}
                                      >
                                        {t(item.badge, item.badgeEn ?? item.badge)}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-[#475569] line-clamp-1 mt-0.5">
                                    {t(item.description, item.descriptionEn)}
                                  </p>
                                </div>
                              </>
                            );
                            return isStaticHtmlOrFile ? (
                              <a
                                key={item.id}
                                href={item.href}
                                download={isZip || undefined}
                                target={isPdf ? "_blank" : undefined}
                                rel={isPdf ? "noopener noreferrer" : undefined}
                                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F8FAFC] transition-colors"
                              >
                                {inner}
                              </a>
                            ) : (
                              <Link
                                key={item.id}
                                href={item.href}
                                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F8FAFC] transition-colors"
                              >
                                {inner}
                              </Link>
                            );
                          })}

                          {group.quickChips && group.quickChips.length > 0 && (
                            <div className="mt-2 pt-2.5 border-t border-[#F1F5F9]">
                              <div className="text-[11px] font-semibold text-[#64748B] mb-2 px-1">
                                {t(
                                  group.quickChipsTitleTh ?? "ทางลัดเพิ่มเติม:",
                                  group.quickChipsTitleEn ?? "Quick-Jump:"
                                )}
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {group.quickChips.map((chip) => {
                                  const isStatic = STATIC_EXAM_ROUTES.has(chip.href);
                                  const chipClass =
                                    "inline-flex items-center px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#BFDBFE] text-[11px] font-semibold text-[#334155] hover:text-[#1D4ED8] transition-colors";
                                  return isStatic ? (
                                    <a key={chip.id} href={chip.href} className={chipClass}>
                                      {t(chip.label, chip.labelEn)}
                                    </a>
                                  ) : (
                                    <Link key={chip.id} href={chip.href} className={chipClass}>
                                      {t(chip.label, chip.labelEn)}
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Mobile Freebies & Auth */}
                <Link
                  href="/freebies"
                  className="mt-2 flex items-center justify-between px-4 py-3 rounded-2xl bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A] font-prompt text-sm font-bold"
                >
                  <span className="flex items-center gap-2">
                    <Gift className="w-4 h-4" />
                    {t("คลังของแจกฟรี (Freebies)", "Freebies Vault (0 THB)")}
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

                {user ? (
                  <div className="flex flex-col gap-2 mt-2">
                    <Link
                      href="/dashboard"
                      className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#0F172A] text-white font-prompt text-sm font-semibold"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      {t("แผงควบคุมสมาชิก", "Member Console")}
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] font-prompt text-sm font-semibold cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      {t("ออกจากระบบ", "Sign Out")}
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="mt-2 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#0F172A] text-white font-prompt text-sm font-semibold"
                  >
                    <LogIn className="w-4 h-4" />
                    {t("เข้าสู่ระบบ / คอนโซล", "Sign In / Console")}
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Desktop 2-Column Floating Mega Menu Panel */}
      {activeGroup && (
        <div
          id={`mega-menu-${activeGroup.id}`}
          onMouseEnter={() => openDesktopMenu(activeGroup.id)}
          onMouseLeave={scheduleCloseDesktopMenu}
          className="hidden lg:block absolute left-0 right-0 top-full pt-2 px-6 pointer-events-none"
        >
          <div className="max-w-[820px] mx-auto pointer-events-auto bg-white border border-[#E2E8F0] rounded-[20px] shadow-[0_20px_50px_rgba(15,23,42,0.10)] p-5 animate-in fade-in slide-in-from-top-1 duration-150">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F1F5F9]">
              <div className="flex items-center gap-2">
                {activeGroup.number && (
                  <span
                    className="text-xs font-mono font-bold"
                    style={{ color: activeGroup.accentHex }}
                  >
                    {activeGroup.number}
                  </span>
                )}
                <span className="font-prompt text-sm font-bold text-[#0F172A]">
                  {t(activeGroup.labelTh, activeGroup.label)}
                </span>
                <span className="text-xs font-prompt text-[#64748B]">
                  · {t(activeGroup.thaiLabel, activeGroup.enSubtitle)}
                </span>
              </div>
              {activeGroup.hubHref ? (
                <Link
                  href={activeGroup.hubHref}
                  onClick={() => setActivePillarId(null)}
                  className="inline-flex items-center gap-1 text-xs font-prompt font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                >
                  <span>{t("เข้าหน้าหลักหมวดนี้", "Open Hub")}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <span className="text-[11px] font-prompt text-[#64748B]">
                  AiAon Creative Studio
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {activeGroup.items.map((item) => {
                const IconComp = ICON_MAP[item.icon];
                const isZip = item.href.endsWith(".zip");
                const isPdf = item.href.endsWith(".pdf");
                const isStaticHtmlOrFile =
                  STATIC_EXAM_ROUTES.has(item.href) || isZip || isPdf;
                const inner = (
                  <>
                    <div
                      className={cn(
                        "w-[42px] h-[42px] rounded-[13px] border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105",
                        getPillarIconStyles(activeGroup.pillar)
                      )}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-prompt text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors truncate">
                          {t(item.label, item.labelEn)}
                        </span>
                        {item.badge && (
                          <span
                            className={cn(
                              "text-[10px] font-prompt font-semibold px-2 py-0.5 rounded-full border shrink-0",
                              getBadgeStyles(item.badgeTone)
                            )}
                          >
                            {t(item.badge, item.badgeEn ?? item.badge)}
                          </span>
                        )}
                      </div>
                      <p className="font-prompt text-xs text-[#475569] line-clamp-1 mt-0.5">
                        {t(item.description, item.descriptionEn)}
                      </p>
                    </div>
                  </>
                );
                return isStaticHtmlOrFile ? (
                  <a
                    key={item.id}
                    href={item.href}
                    download={isZip || undefined}
                    target={isPdf ? "_blank" : undefined}
                    rel={isPdf ? "noopener noreferrer" : undefined}
                    onClick={() => setActivePillarId(null)}
                    className="group flex items-start gap-3.5 p-3 rounded-2xl border border-transparent hover:border-[#E2E8F0] hover:bg-[#F8FAFC] transition-all"
                  >
                    {inner}
                  </a>
                ) : (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setActivePillarId(null)}
                    className="group flex items-start gap-3.5 p-3 rounded-2xl border border-transparent hover:border-[#E2E8F0] hover:bg-[#F8FAFC] transition-all"
                  >
                    {inner}
                  </Link>
                );
              })}
            </div>

            {activeGroup.quickChips && activeGroup.quickChips.length > 0 && (
              <div className="mt-3.5 pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-prompt font-semibold text-[#64748B] mr-1">
                  {t(
                    activeGroup.quickChipsTitleTh ?? "ทางลัดเพิ่มเติม:",
                    activeGroup.quickChipsTitleEn ?? "Quick-Jump:"
                  )}
                </span>
                {activeGroup.quickChips.map((chip) => {
                  const isStatic = STATIC_EXAM_ROUTES.has(chip.href);
                  const chipClass =
                    "inline-flex items-center px-2.5 py-1 rounded-full bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#BFDBFE] text-[11px] font-prompt font-semibold text-[#334155] hover:text-[#1D4ED8] transition-colors";
                  return isStatic ? (
                    <a
                      key={chip.id}
                      href={chip.href}
                      onClick={() => setActivePillarId(null)}
                      className={chipClass}
                    >
                      {t(chip.label, chip.labelEn)}
                    </a>
                  ) : (
                    <Link
                      key={chip.id}
                      href={chip.href}
                      onClick={() => setActivePillarId(null)}
                      className={chipClass}
                    >
                      {t(chip.label, chip.labelEn)}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
