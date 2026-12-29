"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  GraduationCap,
  Laptop,
  MessageSquare,
  Music,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import { getLineOrderUrl } from "@/lib/line";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import { HomeExamCountdownStrip } from "@/components/arenas/HomeExamCountdownStrip";
import { HOME_FLAGSHIP_PICKS } from "@/data/homeFlagshipData";

const SSOT_BY_ID = Object.fromEntries(
  HOME_FLAGSHIP_PICKS.map((p) => [p.id, p])
);

export function HomeView() {
  const { openLineModal } = useLineModal();
  const { lang } = useSiteLang();
  const t = (th: string, en: string) => (lang === "en" ? en : th);

  const defaultLineMsg = t(
    "สวัสดีครับครูอ้น สนใจสอบถามสินค้า/ระบบจากหน้าแรก aiaon.tech ครับ",
    "Hello Teacher Aon, I would like to inquire about products on aiaon.tech"
  );

  const handleLineClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        message: defaultLineMsg,
        title: t(
          "ติดต่อปรึกษาครูอ้นโดยตรง (@deu6776s)",
          "Contact Teacher Aon (@deu6776s)"
        ),
      });
    }
  };

  const doors = [
    {
      id: "arena",
      badge: t("11 สนาม • 5,540 ข้อ", "11 Arenas • 5,540 Qs"),
      badgeClass: "bg-blue-100 text-blue-900 border-blue-200",
      borderClass: "border-blue-200 hover:border-blue-400",
      iconBg: "bg-blue-50 text-[#2563EB]",
      icon: Trophy,
      title: t("ซ้อมสอบ & ชีตสรุปลายมือ", "Exam Arenas & ShortNotes"),
      audience: t("สำหรับผู้เตรียมสอบราชการ / ครู / นสต. / TCAS", "For Civil Service, Teacher, Police & TCAS Exams"),
      desc: t(
        "ซ้อมทำข้อสอบฟรีพร้อมเฉลย 4 มิติชี้จุดหลอก ห้องสอบจำลอง OMR 2B และชีตสรุปลายมืออ่านก่อนสอบ 49 ฿",
        "Free daily practice with 4D trap explanations, timed OMR 2B mock exams, and 49 THB handwritten ShortNotes."
      ),
      primaryHref: "/arenas",
      primaryLabel: t("เข้าสนามซ้อมสอบทั้งหมด", "Explore 11 Exam Arenas"),
      ctaClass: "bg-[#2563EB] hover:bg-[#1D4ED8] text-white",
      quickLinks: [
        { label: "PolicePro", href: "/PolicePro", fullNav: true },
        { label: "TGATPro", href: "/TGATPro", fullNav: true },
        { label: "GorPorPro", href: "/GorPorPro", fullNav: true },
        { label: "KruRank", href: "/krurank", fullNav: true },
      ],
    },
    {
      id: "edu",
      badge: t("แก๊ง 6 แมว • ฟรี 80 หน้า", "6-Cats Series • 80 Free Pages"),
      badgeClass: "bg-amber-100 text-amber-950 border-amber-200",
      borderClass: "border-amber-200 hover:border-amber-400",
      iconBg: "bg-amber-50 text-[#D97706]",
      icon: BookOpen,
      title: t("นิทาน เพลง & ใบงานเด็ก 3–7 ปี", "Bilingual Stories, Songs & Kids Kits"),
      audience: t("สำหรับคุณพ่อคุณแม่ & ครูอนุบาล–ป.1", "For Parents & Early Childhood Teachers"),
      desc: t(
        "สื่อลดลูกติดจอครบชุด: นิทาน 2 ภาษา เพลงท่าทาง และใบงาน EF ระบายสี โหลดชุดทดลองฟรี 80 หน้าได้ทันที",
        "Screen-free learning kits: bilingual storybooks, action songs, and EF worksheets. Download 80 free pages."
      ),
      primaryHref: "/edu",
      primaryLabel: t("รับของฟรี & ดูคลังสื่อเด็ก", "Get 80 Free Pages & Kits"),
      ctaClass: "bg-[#D97706] hover:bg-[#B45309] text-white",
      quickLinks: [
        { label: t("คัดลายมือ TR01", "Tracing TR01"), href: "/edu/tr01", fullNav: false },
        { label: t("เพลงเด็ก 9 เพลง", "9 Kids Songs"), href: "/music-store", fullNav: false },
      ],
    },
    {
      id: "tech",
      badge: t("20+ ระบบ GAS • 0฿/เดือน", "20+ GAS Systems • 0฿/mo"),
      badgeClass: "bg-sky-100 text-sky-900 border-sky-200",
      borderClass: "border-sky-200 hover:border-sky-400",
      iconBg: "bg-sky-50 text-[#0284C7]",
      icon: Laptop,
      title: t("ระบบโรงเรียน GAS & คู่มือครู AI", "School GAS Systems & AI Teacher Guides"),
      audience: t("สำหรับคุณครู โรงเรียน & องค์กร", "For Teachers, Schools & Teams"),
      desc: t(
        "ระบบแจ้งซ่อม QR เช็กชื่อ เกียรติบัตร จ่ายครั้งเดียวไม่มีรายเดือน พร้อมคู่มือ 100 คำสั่งลับครู AI อ่านฟรี",
        "QR repair, attendance & certificate apps on your Google Drive with zero monthly fees, plus 100 free AI prompts."
      ),
      primaryHref: "/digital-vault",
      primaryLabel: t("ดูคลังระบบโรงเรียน", "Explore Digital Vault"),
      ctaClass: "bg-[#0284C7] hover:bg-[#0369A1] text-white",
      quickLinks: [
        { label: t("100 คำสั่งครู AI ฟรี", "Free 100 AI Prompts"), href: "/playbook", fullNav: false },
        { label: t("ซีรีส์ E-Book Vol.1–5", "E-Book Vol.1–5"), href: "/ebooks", fullNav: false },
      ],
    },
  ];

  const bestSellers = [
    {
      id: "arenas-shortnotes",
      tag: t("โค้งสุดท้าย • ขายดีสุด", "Peak Season • Hot"),
      tagClass: "bg-blue-100 text-blue-900",
      title: t("สนามซ้อมสอบ 11 สนาม + ชีตสรุป 49฿", "11 Exam Arenas + 49฿ ShortNotes"),
      subtitle: t(
        "PolicePro, TGATPro, GorPorPro, KruRank ซ้อมฟรีทุกวัน • PRO เริ่ม 99฿ • ชีตลายมือ 49฿",
        "PolicePro, TGATPro, GorPorPro & KruRank. Free daily drills, PRO from 99฿, ShortNotes 49฿."
      ),
      price: t("ฟรี / 49฿", "Free / 49฿"),
      oldPrice: undefined,
      image: SSOT_BY_ID["krurank"]?.image || "/krurank/assets/icon.webp",
      imageClass: "object-contain p-4 bg-[#EFF6FF]",
      href: "/arenas",
      cta: t("เลือกสนามสอบ", "Choose Arena"),
      ctaClass: "bg-[#2563EB] hover:bg-[#1D4ED8] text-white",
    },
    {
      id: "edu-boxset",
      tag: t("ลดลูกติดจอ • ฟรี 80 หน้า", "Screen-Free • 80 Free"),
      tagClass: "bg-amber-100 text-amber-950",
      title: SSOT_BY_ID["edu-6cats"]?.titleTh || t("ชุดสื่อกิจกรรม & นิทานแก๊ง 6 แมว", "6-Cats Kids Learning Boxset"),
      subtitle: t(
        "ใบงาน EF + นิทาน 2 ภาษา + เพลงท่าทาง ครบชุดบ้าน/ห้องเรียน โหลดฟรีลองเล่นก่อนซื้อ",
        "EF worksheets, bilingual storybooks & action songs. Try 80 free pages first."
      ),
      price: t("เริ่ม 49฿", "From 49฿"),
      oldPrice: "449฿",
      image: SSOT_BY_ID["edu-6cats"]?.image || "/edu/st05/01_cover.webp",
      imageClass: "object-cover object-[50%_70%]",
      href: "/edu",
      cta: t("ดูชุดสื่อแก๊ง 6 แมว", "Explore 6-Cats"),
      ctaClass: "bg-[#D97706] hover:bg-[#B45309] text-white",
    },
    {
      id: "digital-vault",
      tag: t("จ่ายครั้งเดียว • 0฿/เดือน", "One-Time • 0฿/mo"),
      tagClass: "bg-sky-100 text-sky-900",
      title: t("Digital Vault 20+ ระบบโรงเรียน GAS", "Digital Vault (20+ School Apps)"),
      subtitle: t(
        "แจ้งซ่อม QR Telegram, เช็กชื่อ, เยี่ยมบ้าน, เกียรติบัตร ออกใบเสนอราคาเบิกงบโรงเรียนได้",
        "QR repair, attendance & certificate automation on your own Google Drive."
      ),
      price: SSOT_BY_ID["digital-vault"]?.price || "เริ่ม 390฿",
      oldPrice: SSOT_BY_ID["digital-vault"]?.oldPrice || "990฿",
      image: SSOT_BY_ID["digital-vault"]?.image || "/brand/visuals/hero_aiaon_tech.webp",
      imageClass: "object-cover object-[65%_center]",
      href: "/digital-vault",
      cta: t("ดูระบบทั้งหมด", "View Systems"),
      ctaClass: "bg-[#0284C7] hover:bg-[#0369A1] text-white",
    },
    {
      id: "teacher-ai-ebooks",
      tag: t("คู่มือครู AI • Vol. 1–5", "AI Teacher Vol. 1–5"),
      tagClass: "bg-indigo-100 text-indigo-900",
      title: t("E-Book ครู AI 5 เล่ม + Playbook ฟรี", "AI Teacher Series + Free Playbook"),
      subtitle: t(
        "แผนสอน Active Learning, ข้อสอบ HOTS, ว.PA, วิจัย PLC & GAS 0 บาท พร้อมอ่าน /playbook ฟรี",
        "Lesson plans, HOTS exams, V.PA, PLC research & 0-baht GAS guides."
      ),
      price: SSOT_BY_ID["ai-mastery-ebooks"]?.price || "590฿",
      oldPrice: SSOT_BY_ID["ai-mastery-ebooks"]?.oldPrice || "875฿",
      image: SSOT_BY_ID["ai-mastery-ebooks"]?.image || "/images/v2/ebook-vol1-active-learning.webp",
      imageClass: "object-cover object-[50%_80%]",
      href: "/ebooks",
      cta: t("ดูซีรีส์ E-Book", "View E-Books"),
      ctaClass: "bg-[#4F46E5] hover:bg-[#4338CA] text-white",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0F172A] overflow-x-hidden">
      {/* =================================================================
          BLOCK 1: ABOVE THE FOLD — 3-DOOR SMART ROUTER (3-SECOND CLARITY)
      ================================================================= */}
      <section className="pt-8 pb-10 sm:pt-12 sm:pb-14 bg-linear-to-b from-white via-[#FAF8F5] to-[#FAF8F5] border-b border-[#E2E8F0]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-7">
          {/* Clean Brand Header */}
          <div className="max-w-3xl mx-auto text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#E2E8F0] shadow-2xs text-xs font-extrabold text-[#1E3A8A]">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>AIAON TECH • BY TEACHER AON</span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black text-[#0F172A] leading-tight tracking-tight">
              {t(
                "เลือกพื้นที่ที่คุณต้องการใช้งานวันนี้",
                "Choose Your Destination Today"
              )}
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              {t(
                "สนามซ้อมสอบ AI 11 สนาม • สื่อนิทาน-เพลงเด็กแก๊ง 6 แมว • และคลังระบบโรงเรียน Google Apps Script — เข้าถึงได้ใน 1 คลิก",
                "11 AI Exam Arenas, 6-Cats Kids Learning Kits, and 20+ School GAS Systems — all one click away."
              )}
            </p>
          </div>

          {/* 3 Main Doors Visible Simultaneously */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {doors.map((door) => {
              const Icon = door.icon;
              return (
                <article
                  key={door.id}
                  className={`rounded-3xl bg-white border-2 ${door.borderClass} p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-5`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${door.iconBg}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-xs font-extrabold px-3 py-1 rounded-full border ${door.badgeClass}`}
                      >
                        {door.badge}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#64748B]">
                        {door.audience}
                      </p>
                      <h2 className="text-xl font-black text-[#0F172A] leading-snug">
                        {door.title}
                      </h2>
                    </div>

                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {door.desc}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <Link
                      href={door.primaryHref}
                      className={`w-full min-h-[46px] px-4 py-3 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors ${door.ctaClass}`}
                    >
                      <span>{door.primaryLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {door.quickLinks.map((ql) =>
                        ql.fullNav ? (
                          <a
                            key={ql.href}
                            href={ql.href}
                            className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 text-[#334155] border border-[#E2E8F0] transition-colors"
                          >
                            {ql.label}
                          </a>
                        ) : (
                          <Link
                            key={ql.href}
                            href={ql.href}
                            className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 text-[#334155] border border-[#E2E8F0] transition-colors"
                          >
                            {ql.label}
                          </Link>
                        )
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Subtle Secondary Strip for Studio & Freebies (Zero Visual Clutter) */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-xs sm:text-sm font-semibold text-[#475569]">
            <Link
              href="/freebies"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E2E8F0] hover:border-blue-300 text-[#0F172A] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{t("คลังของแจกฟรี 0 ฿ ทั้งหมด", "All 0฿ Freebies")}</span>
            </Link>
            <Link
              href="/music-store"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E2E8F0] hover:border-teal-300 text-[#0F172A] transition-colors"
            >
              <Music className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>{t("04 สตูดิโอ & งานสร้างสรรค์ — ร้านเพลง & BGM ว.PA", "04 Studio & Creative — Songs & BGM")}</span>
            </Link>
            <Link
              href="/line-stickers"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E2E8F0] hover:border-violet-300 text-[#0F172A] transition-colors"
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>{t("04 สตูดิโอ & งานสร้างสรรค์ — สติกเกอร์ LINE 3D", "04 Studio & Creative — 3D LINE Stickers")}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Compact Exam Countdown Strip (High-Urgency Conversion Anchor) */}
      <HomeExamCountdownStrip variant="desktop" />

      {/* =================================================================
          BLOCK 2: BEST SELLERS SHELF (4 FLAGSHIPS — 1 CLICK TO VALUE)
      ================================================================= */}
      <section className="py-12 sm:py-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                {t("TOP PICKS • 1 คลิกถึงของดี", "TOP PICKS • 1 CLICK AWAY")}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A]">
                {t("4 สินค้าและคลังยอดนิยมสูงสุด", "4 Most Popular Flagships")}
              </h2>
            </div>
            <Link
              href="/freebies"
              className="text-xs sm:text-sm font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              <span>{t("หรือเริ่มจากของแจกฟรี 0 ฿", "Or start with 0฿ freebies")}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bestSellers.map((item) => (
              <article
                key={item.id}
                className="rounded-3xl bg-white border border-[#E2E8F0] hover:border-slate-300 shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      className={item.imageClass}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>
                  <div className="p-5 space-y-2.5">
                    <span
                      className={`inline-block text-[11px] font-extrabold px-2.5 py-1 rounded-full ${item.tagClass}`}
                    >
                      {item.tag}
                    </span>
                    <h3 className="text-base font-extrabold text-[#0F172A] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-black text-[#0F172A]">
                      {item.price}
                    </span>
                    {item.oldPrice && (
                      <span className="text-xs text-[#64748B] line-through">
                        {item.oldPrice}
                      </span>
                    )}
                  </div>
                  <Link
                    href={item.href}
                    className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors ${item.ctaClass}`}
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          BLOCK 3: FOUNDER TRUST SECTION (CONCISE & HUMAN)
      ================================================================= */}
      <section className="pb-12 sm:pb-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-3xl border border-amber-200/90 bg-white shadow-sm overflow-hidden">
            <div className="h-1.5 w-full bg-linear-to-r from-[#2563EB] via-[#F59E0B] to-[#0D9488]" />

            <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
              <div className="lg:col-span-4 flex flex-col items-center">
                <div className="relative w-52 h-52 sm:w-60 sm:h-60 rounded-[2rem] overflow-hidden border-4 border-white shadow-lg bg-[#F0ECE4] ring-1 ring-amber-200/80">
                  <Image
                    src="/images/kru_aon_profile.webp"
                    alt="ครูจิรวัฒน์ เดชเส้ง (ครูอ้น)"
                    fill
                    className="object-cover object-top"
                    sizes="240px"
                  />
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#475569]">
                  <Award className="w-4 h-4 text-[#2563EB]" />
                  <span>{t("ครู ค.ศ.2 รร.หาดใหญ่วิทยาลัย • Google AI Certified", "Music Educator • Google AI Certified")}</span>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4 text-center lg:text-left">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-extrabold text-amber-900">
                  <span>FOUNDER &amp; CREATOR • AIAON TECH</span>
                </span>

                <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A]">
                  {t("ครูจิรวัฒน์ เดชเส้ง (ครูอ้น)", "Jirawat Dechseng (Teacher Aon)")}
                </h2>

                <blockquote className="text-sm sm:text-base font-semibold text-[#1E3A8A] bg-[#EFF6FF]/80 border-l-4 border-[#2563EB] px-4 py-3 rounded-r-2xl text-left">
                  {t(
                    "“งานอะไรที่ต้องทำซ้ำๆ ให้ AI และโค้ดทำแทน เพื่อให้เราเหลือเวลาไปสอนเด็ก เล่นดนตรี และอยู่กับครอบครัว”",
                    "“Let AI and clean code handle repetitive work so we have more time to teach, make music, and be with family.”"
                  )}
                </blockquote>

                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  {[
                    { num: "4,000+", lbl: t("นักเรียนใช้งานจริง", "Real Students"), bg: "bg-blue-50/70 border-blue-200/80 text-blue-900" },
                    { num: "5,540 ข้อ", lbl: t("คลังข้อสอบ 11 สนาม", "11 Exam Arenas"), bg: "bg-amber-50/80 border-amber-200/80 text-amber-950" },
                    { num: "100%", lbl: t("ดูแลตรงทุกเคส", "Direct Support"), bg: "bg-emerald-50/80 border-emerald-200/80 text-emerald-900" },
                  ].map((chip) => (
                    <div key={chip.lbl} className={`rounded-2xl border p-3 text-center ${chip.bg}`}>
                      <div className="text-base sm:text-lg font-black">{chip.num}</div>
                      <div className="text-[11px] sm:text-xs font-bold opacity-85">{chip.lbl}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs sm:text-sm text-[#1E293B] font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      {t("ผ่านการใช้งานจริงในโรงเรียนใหญ่", "Field-tested in real schools")}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      {t("ส่งมอบไฟล์ไว ใช้งานได้ตลอดชีพ", "Instant lifetime access")}
                    </span>
                  </div>
                  <Link
                    href="/about"
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors"
                  >
                    <span>{t("อ่านเรื่องราวครูอ้น", "About Teacher Aon")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          BLOCK 4: SINGLE CLEAR FINAL CTA (LINE OA + FREEBIES)
      ================================================================= */}
      <section className="pb-14 sm:pb-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-3xl bg-white border-2 border-blue-200/80 p-8 sm:p-12 text-center space-y-5 shadow-xs">
            <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] max-w-2xl mx-auto leading-tight">
              {t(
                "ไม่แน่ใจว่าเหมาะกับชุดไหน? ทักปรึกษาตรงได้เลยครับ",
                "Not sure which kit fits you best? Chat with us directly"
              )}
            </h2>

            <p className="text-sm sm:text-base text-[#475569] max-w-xl mx-auto">
              {t(
                "สอบถามสนามสอบ, ชุดสื่อเด็ก 6 แมว, หรือขอใบเสนอราคาระบบโรงเรียนได้ที่ LINE OA",
                "Ask about exam arenas, 6-Cats learning kits, or school GAS systems on LINE OA"
              )}{" "}
              <span className="font-mono font-bold text-[#0F172A]">@deu6776s</span>
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <a
                href={getLineOrderUrl(defaultLineMsg)}
                onClick={handleLineClick}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-sm sm:text-base shadow-sm transition-colors"
              >
                <MessageSquare className="w-5 h-5" />
                <span>{t("ทักปรึกษาที่ LINE OA (@deu6776s)", "Chat on LINE OA (@deu6776s)")}</span>
              </a>

              <Link
                href="/freebies"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#F8FAFC] hover:bg-slate-100 text-[#0F172A] border border-[#E2E8F0] font-bold text-sm sm:text-base transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>{t("เปิดคลังของแจกฟรี 0 ฿", "Browse 0฿ Freebies")}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
