"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Download,
  Gift,
  Laptop,
  MessageSquare,
  Palette,
  PawPrint,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import { getLineOrderUrl } from "@/lib/line";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import { HomeExamCountdownStrip } from "@/components/arenas/HomeExamCountdownStrip";
import { InstantPreviewDrawer } from "@/components/preview/InstantPreviewDrawer";
import {
  HOME_BENTO_CATEGORIES,
  HOME_HERO_BENTO_CARDS,
  HOME_V4_FEATURED_PRODUCTS,
  HOME_V4_FREEBIES,
  type HomeBentoCategoryId,
} from "@/data/homeFlagshipData";

interface HomeViewProps {
  sandboxSlot?: React.ReactNode;
  bentoSlot?: React.ReactNode;
  trustSlot?: React.ReactNode;
}

export function HomeView({ sandboxSlot, bentoSlot, trustSlot }: HomeViewProps = {}) {
  const { openLineModal } = useLineModal();
  const { lang } = useSiteLang();
  const t = (th: string, en: string) => (lang === "en" ? en : th);
  const [activeCategory, setActiveCategory] =
    useState<HomeBentoCategoryId>("all");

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

  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") return HOME_V4_FEATURED_PRODUCTS;
    return HOME_V4_FEATURED_PRODUCTS.filter(
      (item) => item.category === activeCategory
    );
  }, [activeCategory]);

  const roleQuickJumps = [
    {
      id: "role-teacher",
      icon: Laptop,
      label: t("คุณครู & โรงเรียน", "Teachers & Schools"),
      sub: t("20+ ระบบ GAS & ว.PA", "20+ GAS Apps & Guides"),
      href: "/digital-vault",
      accent: "border-[#BFDBFE] hover:border-[#2563EB] bg-[#EFF6FF]/60 hover:bg-[#EFF6FF]",
      iconClass: "bg-[#2563EB] text-white",
    },
    {
      id: "role-exam",
      icon: Trophy,
      label: t("คนเตรียมสอบ (11 สนาม)", "Exam Candidates (11)"),
      sub: t("5,540 ข้อ 4 มิติ + ชีต", "5,540 4D Qs & Notes"),
      href: "/arenas",
      accent: "border-[#99F6E4] hover:border-[#0F766E] bg-[#F0FDFA]/60 hover:bg-[#F0FDFA]",
      iconClass: "bg-[#0F766E] text-white",
    },
    {
      id: "role-parent",
      icon: PawPrint,
      label: t("พ่อแม่ & อนุบาล (3–7 ปี)", "Parents & Preschool"),
      sub: t("สื่อลดติดจอ • ฟรี 80 หน้า", "Screen-Free • 80 Free"),
      href: "/edu",
      accent: "border-[#FDE68A] hover:border-[#D97706] bg-[#FEF9EF]/70 hover:bg-[#FEF3C7]/60",
      iconClass: "bg-[#D97706] text-white",
    },
    {
      id: "role-creator",
      icon: Palette,
      label: t("สติกเกอร์ 3D & เพลง", "3D Stickers & Audio"),
      sub: t("ปั้นจากรูปจริง & BGM", "Custom 3D & BGM"),
      href: "/line-stickers",
      accent: "border-[#DDD6FE] hover:border-[#7C3AED] bg-[#FAF5FF]/70 hover:bg-[#FAF5FF]",
      iconClass: "bg-[#7C3AED] text-white",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0F172A] overflow-x-hidden font-prompt">
      {/* =================================================================
          ZONE 1: APPLE-STYLE BENTO HERO (LEFT: H1 + 4 ROLE JUMP | RIGHT: 4-CARD BENTO)
      ================================================================= */}
      <section className="pt-7 pb-10 sm:pt-10 sm:pb-14 bg-linear-to-b from-white via-[#FAF8F5] to-[#FAF8F5] border-b border-[#E2E8F0]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center">
            {/* Left Column: Editorial Headline + Role Quick-Jump 4 Buttons */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] shadow-2xs text-xs font-extrabold text-[#1E3A8A]">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>
                  {t(
                    "AIAON TECH • โดย ครูอ้น (Teacher · Musician · Maker)",
                    "AIAON TECH • BY KRU AON (TEACHER · MUSICIAN · MAKER)"
                  )}
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="text-[28px] sm:text-4xl lg:text-[42px] font-black text-[#0F172A] leading-[1.18] tracking-tight">
                  {t(
                    "เครื่องมือ AI สนามซ้อมสอบ และสื่อการเรียนรู้ที่ใช้งานได้จริง",
                    "Practical AI Tools, Exam Arenas & Screen-Free Learning Kits"
                  )}
                </h1>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
                  {t(
                    "เลือกเส้นทางที่ตรงกับคุณใน 1 คลิก — ระบบโรงเรียน 0฿/เดือน, 11 สนามซ้อมสอบ 5,540 ข้อ, สื่อเด็กแก๊ง 6 แมว และสตูดิโอ 3D",
                    "Jump straight to what you need in 1 click — 0฿/mo school apps, 11 exam arenas, 6-Cats kids kits, and 3D creative studio."
                  )}
                </p>
              </div>

              {/* Role Quick-Jump 4 Buttons */}
              <div className="space-y-2.5 pt-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  {t("วันนี้คุณมาในบทบาทไหน? กดเข้าพื้นที่ของคุณได้เลย", "Choose your role to jump right in")}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {roleQuickJumps.map((role) => {
                    const Icon = role.icon;
                    return (
                      <Link
                        key={role.id}
                        href={role.href}
                        className={`group min-h-[56px] flex items-center justify-between gap-3 p-3 rounded-2xl border transition-all shadow-2xs ${role.accent}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${role.iconClass}`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-extrabold text-[#0F172A] truncate">
                              {role.label}
                            </div>
                            <div className="text-xs font-medium text-[#475569] truncate">
                              {role.sub}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#0F172A] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Compact Trust & Freebies Bar */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-semibold text-[#475569]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {t("4,000+ ผู้ใช้งานจริง", "4,000+ Real Users")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {t("ลองฟรี 0฿ ก่อนซื้อทุกหมวด", "0฿ Free Preview Available")}
                </span>
                <Link
                  href="/freebies"
                  className="inline-flex items-center gap-1 text-[#92400E] bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#FDE68A] px-2.5 py-1 rounded-full font-bold transition-colors"
                >
                  <Gift className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("ดูของแจกฟรีทั้งหมด", "All 0฿ Freebies")}</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Apple-Style 4-Card Real Product Visual Bento Grid */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {HOME_HERO_BENTO_CARDS.map((card) => {
                  const cardContent = (
                    <>
                      <div
                        className={`relative h-32 sm:h-40 w-full overflow-hidden border-b border-[#E2E8F0]/80 ${card.surfaceClass}`}
                      >
                        <Image
                          src={card.image}
                          alt={t(card.titleTh, card.titleEn)}
                          fill
                          className={`${card.imageClass} transition-transform duration-300 group-hover:scale-[1.04]`}
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 280px"
                          priority={card.id === "bento-arenas" || card.id === "bento-edu"}
                        />
                        <span
                          className={`absolute top-2.5 left-2.5 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border shadow-2xs backdrop-blur-xs ${card.tagClass}`}
                        >
                          {t(card.pillarTagTh, card.pillarTagEn)}
                        </span>
                      </div>
                      <div className="p-3 sm:p-4 flex items-center justify-between gap-2 bg-white">
                        <div className="min-w-0">
                          <h2 className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate group-hover:text-[#2563EB] transition-colors">
                            {t(card.titleTh, card.titleEn)}
                          </h2>
                          <p className="text-[11px] sm:text-xs text-[#475569] truncate mt-0.5">
                            {t(card.metaTh, card.metaEn)}
                          </p>
                        </div>
                        <span className="w-7 h-7 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] group-hover:bg-[#0F172A] group-hover:text-white group-hover:border-[#0F172A] flex items-center justify-center shrink-0 transition-colors">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </>
                  );

                  const cardClass =
                    "group rounded-3xl bg-white border border-[#E2E8F0] hover:border-slate-300 shadow-[0_8px_22px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)] overflow-hidden flex flex-col transition-all";

                  return card.fullNav ? (
                    <a key={card.id} href={card.href} className={cardClass}>
                      {cardContent}
                    </a>
                  ) : (
                    <Link key={card.id} href={card.href} className={cardClass}>
                      {cardContent}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 1.5 (PHASE 2.1): INTERACTIVE 4-PILLAR MICRO-SANDBOX (15 วิ)
      ================================================================= */}
      {sandboxSlot}

      {/* =================================================================
          ZONE 1.8 (PHASE 2.1): ECOSYSTEM BENTO 3-COLUMN (0 KB SERVER)
      ================================================================= */}
      {bentoSlot}

      {/* =================================================================
          ZONE 2: FEATURED FLAGSHIPS (8 ITEMS + 5-CATEGORY FILTER TABS)
      ================================================================= */}
      <section id="featured-storefront" className="py-12 sm:py-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                {t("FEATURED STOREFRONT • ครบ 4 เสาหลัก", "FEATURED STOREFRONT • ALL 4 PILLARS")}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A]">
                {t("สินค้าและคลังยอดนิยมของ AiAon", "Featured Flagship Products")}
              </h2>
            </div>

            {/* 5 Category Filter Tabs */}
            <div
              role="tablist"
              aria-label={t("กรองหมวดหมู่สินค้าเด่น", "Filter featured products")}
              className="flex flex-wrap items-center gap-2"
            >
              {HOME_BENTO_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:border-slate-300 hover:text-[#0F172A]"
                    }`}
                  >
                    {t(cat.labelTh, cat.labelEn)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8-Card Responsive Storefront Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map((item) => {
              const ctaButtonClass = `w-full min-h-[44px] py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors ${item.ctaClass}`;
              return (
                <article
                  key={item.id}
                  className="rounded-3xl bg-white border border-[#E2E8F0] hover:border-slate-300 shadow-[0_8px_22px_rgba(15,23,42,0.04)] hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-44 w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
                      <Image
                        src={item.image}
                        alt={t(item.titleTh, item.titleEn)}
                        fill
                        className={item.imageClass}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <span
                        className={`inline-block text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${item.badgeClass}`}
                      >
                        {t(item.badgeTh, item.badgeEn)}
                      </span>
                      <h3 className="text-base font-extrabold text-[#0F172A] leading-snug">
                        {t(item.titleTh, item.titleEn)}
                      </h3>
                      <p className="text-xs text-[#475569] leading-relaxed">
                        {t(item.subtitleTh, item.subtitleEn)}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg sm:text-xl font-black text-[#0F172A]">
                        {t(item.priceTh, item.priceEn)}
                      </span>
                      {item.oldPrice && (
                        <span className="text-xs text-[#64748B] line-through">
                          {item.oldPrice}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {item.category === "edu" && (
                        <InstantPreviewDrawer
                          presetId="edu-6cats"
                          triggerLabel="พรีวิวไว"
                          triggerClassName="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[#FDE68A] bg-[#FEF3E2] px-3 py-2 text-xs font-extrabold text-[#9A3412] transition hover:bg-[#FDE68A]/70 cursor-pointer"
                        />
                      )}
                      {item.category === "tech" && (
                        <InstantPreviewDrawer
                          presetId="gas-systems"
                          triggerLabel="พรีวิวไว"
                          triggerClassName="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-xs font-extrabold text-[#1E40AF] transition hover:bg-[#DBEAFE] cursor-pointer"
                        />
                      )}
                      {item.fullNav ? (
                        <a href={item.href} className={ctaButtonClass}>
                          <span>{t(item.ctaTh, item.ctaEn)}</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </a>
                      ) : (
                        <Link href={item.href} className={ctaButtonClass}>
                          <span>{t(item.ctaTh, item.ctaEn)}</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 3: 0฿ TRY-FREE STRIP (3 HIGH-VALUE FREEBIES)
      ================================================================= */}
      <section className="pb-12 sm:pb-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-3xl bg-[#FFFDF7] border border-[#FDE68A] p-6 sm:p-8 shadow-[0_8px_22px_rgba(15,23,42,0.04)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A]">
                  <Gift className="w-3.5 h-3.5" />
                  <span>{t("ลองฟรี 0฿ • ไม่มีเงื่อนไขผูกมัด", "TRY FREE 0฿ • ZERO RISK")}</span>
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] pt-1">
                  {t(
                    "ยังไม่แน่ใจ? ลองหยิบของฟรี 3 ชิ้นนี้ไปใช้จริงก่อนได้เลย",
                    "Not sure yet? Try these 3 free kits first"
                  )}
                </h2>
              </div>
              <Link
                href="/freebies"
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A] text-xs sm:text-sm font-bold transition-colors shrink-0 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>{t("เปิดคลังของแจกฟรีทั้งหมด", "Browse All Freebies")}</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {HOME_V4_FREEBIES.map((freebie) => (
                <article
                  key={freebie.id}
                  className="rounded-2xl bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4 shadow-2xs"
                >
                  <div className="space-y-2">
                    <span
                      className={`inline-block text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${freebie.accentBg} ${freebie.accentText}`}
                    >
                      {t(freebie.tagTh, freebie.tagEn)}
                    </span>
                    <h3 className="text-base font-extrabold text-[#0F172A] leading-snug">
                      {t(freebie.titleTh, freebie.titleEn)}
                    </h3>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {t(freebie.descTh, freebie.descEn)}
                    </p>
                  </div>
                  <Link
                    href={freebie.href}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>{t(freebie.ctaTh, freebie.ctaEn)}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          ZONE 4: EXAM COUNTDOWN STRIP (HIGH-URGENCY CONVERSION ANCHOR)
      ================================================================= */}
      <HomeExamCountdownStrip variant="desktop" />

      {/* =================================================================
          ZONE 5: FOUNDER TRUST PROOF + DIRECT LINE OA (@deu6776s)
      ================================================================= */}
      {trustSlot}
      <section className="py-12 sm:py-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white shadow-[0_8px_22px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="h-1.5 w-full bg-linear-to-r from-[#2563EB] via-[#F59E0B] to-[#0D9488]" />

            <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
              <div className="lg:col-span-4 flex flex-col items-center">
                <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-[2rem] overflow-hidden border-4 border-white shadow-lg bg-[#F0ECE4] ring-1 ring-[#E2E8F0]">
                  <Image
                    src="/images/kru_aon_profile.webp"
                    alt="ครูจิรวัฒน์ เดชเส้ง (ครูอ้น)"
                    fill
                    className="object-cover object-top"
                    sizes="224px"
                  />
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#475569] text-center">
                  <Award className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>
                    {t(
                      "ครู ค.ศ.2 รร.หาดใหญ่วิทยาลัย • Google AI Certified",
                      "Music Educator • Google AI Certified"
                    )}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4 text-center lg:text-left">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF9EF] border border-[#FDE68A] text-xs font-extrabold text-[#92400E]">
                  <span>FOUNDER &amp; CREATOR • AIAON TECH</span>
                </span>

                <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A]">
                  {t(
                    "ครูจิรวัฒน์ เดชเส้ง (ครูอ้น)",
                    "Jirawat Dechseng (Teacher Aon)"
                  )}
                </h2>

                <blockquote className="text-sm sm:text-base font-semibold text-[#1E3A8A] bg-[#EFF6FF]/80 border-l-4 border-[#2563EB] px-4 py-3 rounded-r-2xl text-left">
                  {t(
                    "“งานอะไรที่ต้องทำซ้ำๆ ให้ AI และโค้ดทำแทน เพื่อให้เราเหลือเวลาไปสอนเด็ก เล่นดนตรี และอยู่กับครอบครัว”",
                    "“Let AI and clean code handle repetitive work so we have more time to teach, make music, and be with family.”"
                  )}
                </blockquote>

                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  {[
                    {
                      num: "4,000+",
                      lbl: t("นักเรียนใช้งานจริง", "Real Students"),
                      bg: "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]",
                    },
                    {
                      num: "5,540 ข้อ",
                      lbl: t("คลังข้อสอบ 11 สนาม", "11 Exam Arenas"),
                      bg: "bg-[#FEF9EF] border-[#FDE68A] text-[#92400E]",
                    },
                    {
                      num: "100%",
                      lbl: t("ดูแลตรงทุกเคส", "Direct Support"),
                      bg: "bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]",
                    },
                  ].map((chip) => (
                    <div
                      key={chip.lbl}
                      className={`rounded-2xl border p-3 text-center ${chip.bg}`}
                    >
                      <div className="text-base sm:text-lg font-black">
                        {chip.num}
                      </div>
                      <div className="text-[11px] sm:text-xs font-bold opacity-90">
                        {chip.lbl}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <a
                    href={getLineOrderUrl(defaultLineMsg)}
                    onClick={handleLineClick}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-sm shadow-xs transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" />
                    <span>
                      {t(
                        "ทักปรึกษาตรง LINE OA (@deu6776s)",
                        "Chat on LINE OA (@deu6776s)"
                      )}
                    </span>
                  </a>

                  <Link
                    href="/about"
                    className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-5 py-3 text-sm font-bold text-white transition-colors"
                  >
                    <span>{t("อ่านเรื่องราวครูอ้น", "About Teacher Aon")}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
