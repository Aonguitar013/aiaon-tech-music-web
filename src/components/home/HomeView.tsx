"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  MessageSquare,
  Download,
  Award,
  Layers,
  Trophy,
} from "lucide-react";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import { getLineOrderUrl } from "@/lib/line";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import {
  ScrollProgressBar,
  LiveShowcaseMarquee,
  LiveTryItPlayground,
} from "@/components/home/HomeInteractiveWidgets";
import {
  BeforeAfterComparisonSlider,
  FloatingAmbientPlayer,
} from "@/components/home/HomeFuturisticAddons";
import {
  HomeBrandHeroSlider,
  type HomePillarId,
} from "@/components/home/HomeBrandHeroSlider";
import { HomeExamCountdownStrip } from "@/components/arenas/HomeExamCountdownStrip";
import { HOME_FLAGSHIP_PICKS } from "@/data/homeFlagshipData";

const SSOT_BY_ID = Object.fromEntries(
  HOME_FLAGSHIP_PICKS.map((p) => [p.id, p])
);

interface PillarProductCard {
  tag: string;
  tagColor: string;
  cardAccent: string;
  ctaAccent: string;
  title: string;
  subtitle: string;
  price: string;
  oldPrice?: string;
  image: string;
  imageFit?: "cover" | "contain";
  imageBg?: string;
  href: string;
  fullNav?: boolean;
  cta: string;
}

interface PillarWorldConfig {
  id: HomePillarId;
  number: string;
  name: string;
  shortDesc: string;
  logo: string;
  logoAlt: string;
  pageBg: string;
  sectionBorder: string;
  kickerColor: string;
  kickerLabel: string;
  flagshipTitle: string;
  flagshipSubtitle: string;
  exploreAllHref: string;
  exploreAllLabel: string;
  products: PillarProductCard[];
  freebie: {
    boxStyle: string;
    badgeStyle: string;
    badgeText: string;
    title: string;
    desc: string;
    primaryCta: { label: string; href: string; style: string; fullNav?: boolean };
    secondaryCta: { label: string; href: string; style: string; fullNav?: boolean };
  };
  finalCta: {
    title: string;
    desc: string;
    lineButtonLabel: string;
    lineModalTitle: string;
    lineMessage: string;
    secondaryCta: { label: string; href: string };
  };
  switcherCard: {
    pillBg: string;
    borderHover: string;
    audience: string;
  };
}

const PILLAR_WORLDS: Record<HomePillarId, PillarWorldConfig> = {
  tech: {
    id: "tech",
    number: "01",
    name: "AiAon Tech",
    shortDesc: "คลัง 20+ ระบบโรงเรียน GAS, E-Book ครู AI & AI Caretaker",
    logo: "/brand/svg/aiaon-tech_lockup_horizontal_fullcolor-on-light.svg",
    logoAlt: "AiAon Tech",
    pageBg: "bg-[#F8FAFC]",
    sectionBorder: "border-blue-200/80",
    kickerColor: "text-[#2563EB]",
    kickerLabel: "AIAON TECH • ระบบโรงเรียน & นวัตกรรม AI ครูไทย",
    flagshipTitle: "3 โซลูชันตัวท็อปสำหรับครู โรงเรียน และองค์กร",
    flagshipSubtitle:
      "สร้างและใช้งานจริงในโรงเรียนใหญ่ จ่ายครั้งเดียวไม่มีค่ารายเดือน ข้อมูลอยู่บน Google Drive ของคุณ 100%",
    exploreAllHref: "/digital-vault",
    exploreAllLabel: "ดูระบบทั้งหมดใน Digital Vault",
    products: [
      {
        tag: "TEACHER FAVORITE • จ่ายครั้งเดียว",
        tagColor: "bg-blue-100 text-blue-900 border border-blue-200",
        cardAccent: "border-blue-200 hover:border-blue-400",
        ctaAccent: "bg-[#1D4ED8] hover:bg-[#1E40AF] text-white",
        title: SSOT_BY_ID["digital-vault"].titleTh,
        subtitle:
          "แจ้งซ่อม QR Telegram, สุขาภิบาล 3 เวลา, เช็กชื่อ, ห้องเรียนสีขาว 37 หน้า พร้อมคู่มือติดตั้ง",
        price: SSOT_BY_ID["digital-vault"].price,
        oldPrice: SSOT_BY_ID["digital-vault"].oldPrice,
        image: SSOT_BY_ID["digital-vault"].image,
        href: SSOT_BY_ID["digital-vault"].href,
        cta: "เลือกชมระบบทั้งหมด",
      },
      {
        tag: "MASTER SERIES • VOL. 1–5",
        tagColor: "bg-indigo-100 text-indigo-900 border border-indigo-200",
        cardAccent: "border-indigo-200 hover:border-indigo-400",
        ctaAccent: "bg-[#4F46E5] hover:bg-[#4338CA] text-white",
        title: SSOT_BY_ID["ai-mastery-ebooks"].titleTh,
        subtitle:
          "ซีรีส์ E-Book ครู AI 5 เล่มเจาะลึก: แผนสอน, ข้อสอบ HOTS, ว.PA, วิจัย PLC และ GAS 0 บาท",
        price: SSOT_BY_ID["ai-mastery-ebooks"].price,
        oldPrice: SSOT_BY_ID["ai-mastery-ebooks"].oldPrice,
        image: SSOT_BY_ID["ai-mastery-ebooks"].image,
        href: SSOT_BY_ID["ai-mastery-ebooks"].href,
        cta: "ดูซีรีส์ E-Book Vol. 1–5",
      },
      {
        tag: "SCHOOL & SME • ออกใบเสนอราคาได้",
        tagColor: "bg-sky-100 text-sky-900 border border-sky-200",
        cardAccent: "border-sky-200 hover:border-sky-400",
        ctaAccent: "bg-[#0284C7] hover:bg-[#0369A1] text-white",
        title: SSOT_BY_ID["vip-bundles"].titleTh,
        subtitle:
          "แพ็กเหมาสุดคุ้มเบิกงบโรงเรียน/SME หรือติดตั้ง AI เลขาตอบแชต + ตรวจสลิปอัตโนมัติ",
        price: SSOT_BY_ID["vip-bundles"].price,
        oldPrice: SSOT_BY_ID["vip-bundles"].oldPrice,
        image: SSOT_BY_ID["vip-bundles"].image,
        href: SSOT_BY_ID["vip-bundles"].href,
        cta: "ดูแพ็กเกจเหมาสุดคุ้ม",
      },
    ],
    freebie: {
      boxStyle: "bg-[#EFF6FF] border-blue-200",
      badgeStyle: "bg-blue-100 text-blue-900",
      badgeText: "TRY AIAON TECH FREE • 0 BAHT",
      title: "ยังไม่แน่ใจ? ลองใช้ “100 คำสั่งลับครู AI” และระบบ GAS ฟรีก่อนได้เลย 0 ฿",
      desc: "เปิดอ่าน Web Living Book 100 Prompts (/playbook) พร้อมก๊อปคำสั่ง + เซฟ PDF A4 ลง GoodNotes และโหลดระบบ Google Apps Script ตัวอย่างไปทดสอบบน Drive ตัวเองฟรี!",
      primaryCta: {
        label: "เปิดอ่าน /playbook ฟรี 100 Prompts",
        href: "/playbook",
        style: "bg-[#1D4ED8] hover:bg-[#1E40AF] text-white",
      },
      secondaryCta: {
        label: "เปิดคลังของแจกฟรีทั้งหมด",
        href: "/freebies",
        style: "bg-white hover:bg-blue-50 text-[#0F172A] border border-blue-300",
      },
    },
    finalCta: {
      title: "พร้อมลดภาระงานเอกสารโรงเรียนให้คอมทำแทนวันนี้แล้วหรือยัง?",
      desc: "ทักปรึกษาเลือกระบบ GAS, ขอใบเสนอราคาเบิกงบโรงเรียน หรือจ้างพัฒนาเว็บแอปเฉพาะทางได้โดยตรงที่ LINE OA",
      lineButtonLabel: "ปรึกษาระบบ AiAon Tech (@deu6776s)",
      lineModalTitle: "ติดต่อปรึกษาระบบโรงเรียน & AI (AiAon Tech)",
      lineMessage:
        "สวัสดีครับครูอ้น สนใจปรึกษาระบบอัตโนมัติโรงเรียน (Digital Vault / E-Book / บริการ AI) จากหน้าแรก www.aiaon.tech ครับ 🙏",
      secondaryCta: { label: "ประเมินราคาสั่งทำระบบเฉพาะทาง", href: "/services" },
    },
    switcherCard: {
      pillBg: "bg-blue-50 text-[#1D4ED8] border-blue-200",
      borderHover: "hover:border-[#2563EB]/60",
      audience: "01 ระบบงานครู (บรรจุแล้ว)",
    },
  },

  edu: {
    id: "edu",
    number: "03",
    name: "AiAon Edu-Verse",
    shortDesc: "สื่อกิจกรรมเด็กเล็กไร้จอ 16 เล่ม + นิทาน 6 แมว + ฟรี 80 หน้า",
    logo: "/brand/svg/aiaon-edu_lockup_horizontal_fullcolor-on-light.svg",
    logoAlt: "AiAon Edu-Verse by AiAon Tech",
    pageBg: "bg-[#FFFDF7]",
    sectionBorder: "border-amber-200/90",
    kickerColor: "text-[#92400E]",
    kickerLabel: "AIAON EDU-VERSE • สื่อเด็กเล็กไร้จอวัย 3–7 ปี (16 เล่ม LIVE)",
    flagshipTitle: "3 ชุดยอดฮิตที่พ่อแม่ & ครูอนุบาลเลือกให้เจ้าตัวเล็ก",
    flagshipSubtitle:
      "ตรวจโจทย์และภาพทุกหน้าโดยครูจริง ปริ้นท์เล่นไร้จอคู่เว็บแอป QR ไร้โฆษณา พร้อมชุดทดลองฟรี 80 หน้า",
    exploreAllHref: "/edu",
    exploreAllLabel: "ดูครบทั้ง 16 เล่มใน Edu-Verse",
    products: [
      {
        tag: "BEST SELLER • 16 เล่ม LIVE!",
        tagColor: "bg-amber-100 text-amber-950 border border-amber-300",
        cardAccent: "border-amber-200 hover:border-amber-400",
        ctaAccent: "bg-amber-400 hover:bg-amber-500 text-slate-950",
        title: "ชุดสื่อกิจกรรม & นิทานแก๊ง 6 แมว",
        subtitle:
          "ใบงาน EF/กิจวัตร/ป.1 + นิทานสีน้ำ 6 เล่ม + เว็บแอป QR จับเวลาและเกมฝึกคิดไร้โฆษณา",
        price: "เริ่ม 49 ฿",
        image: "/images/v2/edu-mockup-flatlay-01.webp",
        href: "/edu",
        cta: "ดูครบ 16 เล่ม & โหลดฟรี 80 หน้า",
      },
      {
        tag: "NEW RELEASE • 40 หน้า + กระดานนิ้ว",
        tagColor: "bg-rose-100 text-rose-900 border border-rose-200",
        cardAccent: "border-rose-200 hover:border-rose-400",
        ctaAccent: "bg-[#E11D48] hover:bg-[#BE123C] text-white",
        title: "สมุดคัดลายมือเส้นประ TR01 (ก–ฮ, A–Z)",
        subtitle:
          "ฝึกกล้ามเนื้อมัดเล็ก 40 หน้า TH/EN พร้อมเว็บกระดานฝึกเขียนนิ้ว + เสียงอ่านฟรีตลอดชีพ",
        price: "59 ฿",
        oldPrice: "99 ฿",
        image: "/edu/tr01/mockup-01-cover.webp",
        href: "/edu/tr01",
        cta: "ลองกระดานเขียนนิ้ว & โหลดฟรี",
      },
      {
        tag: "PARENT FAVORITE • ระบายสี & การ์ดเสียง",
        tagColor: "bg-pink-100 text-pink-900 border border-pink-200",
        cardAccent: "border-pink-200 hover:border-pink-400",
        ctaAccent: "bg-[#DB2777] hover:bg-[#BE185D] text-white",
        title: "สมุดระบายสี 40 หน้า & แฟลชการ์ด 48 คำ",
        subtitle:
          "เส้นหนาขอบชัดสำหรับวัย 3–6 ปี คู่เว็บระบายสีออนไลน์และแฟลชการ์ดกดฟังเสียง TH/EN",
        price: "เริ่ม 49 ฿",
        image: "/edu/cb01/mockup-01-cover.webp",
        href: "/edu/cb01",
        cta: "เปิดดูสมุดระบายสี CB01",
      },
    ],
    freebie: {
      boxStyle: "bg-[#FEF9EF] border-amber-200",
      badgeStyle: "bg-amber-100 text-amber-950",
      badgeText: "TRY EDU-VERSE FREE • 80 FREE PAGES",
      title: "ลองปริ้นท์ให้ลูกเล่นฟรีก่อนได้เลย 80 หน้า (ครบทั้ง 16 เล่ม) 0 ฿",
      desc: "พ่อแม่และครูอนุบาลโหลดใบงาน นิทานภาพ สมุดระบายสี และแบบฝึกคัดลายมือแก๊ง 6 แมวไปลองใช้จริงฟรีไม่มีเงื่อนไข พร้อมเปิดเว็บแอปไร้โฆษณาให้ลูกเล่นได้ทันที!",
      primaryCta: {
        label: "โหลดสื่อเด็กฟรี 80 หน้า (16 เล่ม)",
        href: "/edu",
        style: "bg-amber-400 hover:bg-amber-500 text-slate-950",
      },
      secondaryCta: {
        label: "ลองกระดานฝึกเขียนนิ้ว TR01",
        href: "/edu/tr01",
        style: "bg-white hover:bg-amber-50 text-[#0F172A] border border-amber-300",
      },
    },
    finalCta: {
      title: "อยากให้ครูอ้นช่วยแนะนำชุดสื่อที่เหมาะกับวัยลูกหรือห้องเรียนอนุบาล?",
      desc: "ทักแชตสอบถามชุด Home / Classroom License หรือสั่งซื้อแพ็กเหมาทั้ง 16 เล่มได้ทันทีที่ LINE OA",
      lineButtonLabel: "ปรึกษาชุดสื่อ Edu-Verse (@deu6776s)",
      lineModalTitle: "สอบถามสื่อเด็กเล็กไร้จอ & นิทาน (AiAon Edu-Verse)",
      lineMessage:
        "สวัสดีครับครูอ้น สนใจสื่อกิจกรรมไร้จอ & นิทานภาพแก๊ง 6 แมว AiAon Edu-Verse ครับ รบกวนแนะนำชุดที่เหมาะกับวัยลูกด้วยครับ 🐾🙏",
      secondaryCta: { label: "ดูครบทั้ง 16 เล่มใน Edu-Verse", href: "/edu" },
    },
    switcherCard: {
      pillBg: "bg-amber-50 text-[#92400E] border-amber-200",
      borderHover: "hover:border-[#F59E0B]/70",
      audience: "03 สื่อเด็กเล็ก (พ่อแม่ & ครูอนุบาล)",
    },
  },

  audio: {
    id: "audio",
    number: "02",
    name: "สอบครูผู้ช่วย & Audio",
    shortDesc: "KruRank 1,920 ข้อ (14 วิชาเอก • ฟรี 15 ข้อ/วัน), เพลงจำ พ.ร.บ. & BGM ว.PA",
    logo: "/brand/svg/aiaon-audio_lockup_horizontal_fullcolor-on-light.svg",
    logoAlt: "AiAon Audio by AiAon Tech",
    pageBg: "bg-[#FFFBF5]",
    sectionBorder: "border-orange-200/90",
    kickerColor: "text-[#C2410C]",
    kickerLabel: "KRURANK & AIAON AUDIO • สนามซ้อมสอบครูผู้ช่วย 1,920 ข้อ & คลังเพลง",
    flagshipTitle: "3 ตัวช่วยสอบครูผู้ช่วย & คลังเสียงระดับสตูดิโอ",
    flagshipSubtitle:
      "ซ้อมสอบครูผู้ช่วยบน KruRank — สนามซ้อมสอบครูผู้ช่วย ครบ 1,920 ข้อ (19 หมวดเต็ม) + เพลงช่วยจำ พ.ร.บ. และคลัง BGM ปลอดลิขสิทธิ์",
    exploreAllHref: "/teacher-prep",
    exploreAllLabel: "ดูครบ 14 วิชาเอก & แพ็กเกจ KruRank",
    products: [
      {
        tag: "LIVE 1,920 ข้อ • ครบ 14 วิชาเอก",
        tagColor: "bg-blue-100 text-blue-900 border border-blue-200",
        cardAccent: "border-blue-300 hover:border-blue-500 ring-1 ring-blue-100",
        ctaAccent: "bg-[#2563EB] hover:bg-[#1D4ED8] text-white",
        title: "KruRank — สนามซ้อมสอบครูผู้ช่วย (1,920 ข้อ)",
        subtitle:
          "ครบ ภาค ก 4 วิชา + ภาค ข + 14 วิชาเอก เฉลยเจาะลึก 4 มิติทุกข้อ + ห้องสอบจำลอง OMR 2B ซ้อมฟรีวันละ 15 ข้อ",
        price: "ฟรี 0 ฿ • PRO 199 ฿",
        image: "/krurank/assets/icon.webp",
        imageFit: "contain",
        imageBg: "bg-[#EFF6FF]",
        href: "/krurank",
        fullNav: true,
        cta: "เข้าซ้อมฟรี 15 ข้อ/วัน (/krurank)",
      },
      {
        tag: "EXAM MEMORY • หูจำแม่น พ.ร.บ.",
        tagColor: "bg-teal-100 text-teal-900 border border-teal-200",
        cardAccent: "border-teal-200 hover:border-teal-400",
        ctaAccent: "bg-[#0F766E] hover:bg-[#115E59] text-white",
        title: "เพลงช่วยจำกฎหมายการศึกษา & แพ็กติวสอบ",
        subtitle:
          "เปลี่ยน พ.ร.บ. และวินัยครูเป็นเมโลดี้ติดหูฟังตอนขับรถ พร้อมชีต 10 จุดหลอก PDF และรายละเอียดครบ 14 วิชาเอก",
        price: "เริ่ม 199 ฿",
        oldPrice: "390 ฿",
        image: "/images/mockups/indie_folk_guitar_cover.png",
        href: "/teacher-prep",
        cta: "ดู 14 วิชาเอก & เพลงช่วยจำ",
      },
      {
        tag: "ROYALTY-FREE 100% • คลิป ว.PA",
        tagColor: "bg-orange-100 text-orange-900 border border-orange-200",
        cardAccent: "border-orange-200 hover:border-orange-400",
        ctaAccent: "bg-[#EA580C] hover:bg-[#C2410C] text-white",
        title: "คลัง BGM ปลอดลิขสิทธิ์สำหรับคลิปการสอน",
        subtitle:
          "ดนตรีอบอุ่นฟังสบายระดับสตูดิโอ ใส่คลิป ว.PA / YouTube / TikTok ได้ตลอดชีพไม่โดนเคลม พร้อมเทมเพลต Cubase",
        price: "เริ่ม 199 ฿",
        oldPrice: "390 ฿",
        image: "/images/v2/audio-banner-16x9-01.webp",
        href: "/music-store",
        cta: "ฟังตัวอย่าง & เลือกเพลง",
      },
    ],
    freebie: {
      boxStyle: "bg-[#EFF6FF] border-blue-200",
      badgeStyle: "bg-blue-100 text-blue-900",
      badgeText: "TRY KRURANK FREE • 1,920 ข้อ LIVE",
      title: "ลองซ้อมสอบครูผู้ช่วย KruRank ฟรีวันละ 15 ข้อ + Mini Mock 5 ข้อ + ลองฟรีวิชาเอกละ 5 ข้อ!",
      desc: "เปิดเล่นบนมือถือได้ทันทีไม่ต้องโหลดแอป พร้อมเฉลย 4 มิติทุกข้อ ห้องสอบจำลอง OMR 2B และช่อง Telegram @krurank_free ซ้อมฟรีวันละ 4 รอบ",
      primaryCta: {
        label: "เข้าซ้อม KruRank ฟรีทันที (/krurank)",
        href: "/krurank",
        fullNav: true,
        style: "bg-[#2563EB] hover:bg-[#1D4ED8] text-white",
      },
      secondaryCta: {
        label: "ดูจุดเด่น 14 วิชาเอก & ชีตฟรี PDF",
        href: "/teacher-prep",
        style: "bg-white hover:bg-blue-50 text-[#0F172A] border border-blue-300",
      },
    },
    finalCta: {
      title: "เตรียมสอบครูผู้ช่วย 1,920 ข้อ หรือมองหาเพลงช่วยจำ & BGM ว.PA?",
      desc: "เข้าซ้อม KruRank ฟรีได้ทันที หรือทักสอบถามแพ็กเกจ KruRank PRO / วิชาเอก Add-on / เพลงช่วยจำ ได้โดยตรงที่ LINE OA",
      lineButtonLabel: "สอบถาม KruRank & เพลงช่วยจำ (@deu6776s)",
      lineModalTitle: "สอบถาม KruRank & เพลงช่วยจำสอบครูผู้ช่วย",
      lineMessage:
        "สวัสดีครับครูอ้น สนใจสอบถาม KruRank 1,920 ข้อ (PRO / วิชาเอก Add-on) หรือเพลงช่วยจำ พ.ร.บ. / BGM ว.PA ครับ 🎯🙏",
      secondaryCta: { label: "ดูรายละเอียด KruRank 14 วิชาเอก", href: "/teacher-prep" },
    },
    switcherCard: {
      pillBg: "bg-blue-50 text-[#1D4ED8] border-blue-200",
      borderHover: "hover:border-[#2563EB]/60",
      audience: "02 สอบครูผู้ช่วย & เพลงจำ",
    },
  },

  studio: {
    id: "studio",
    number: "04",
    name: "AiAon Studio",
    shortDesc: "รับทำสติกเกอร์ LINE 3D จากรูปจริง บุคคลทุกวงการ & อิโมจิ 3D",
    logo: "/brand/svg/aiaon-studio_lockup_horizontal_fullcolor-on-light.svg",
    logoAlt: "AiAon Studio by AiAon Tech",
    pageBg: "bg-[#FCFAFF]",
    sectionBorder: "border-purple-200/90",
    kickerColor: "text-[#6D28D9]",
    kickerLabel: "AIAON STUDIO • สติกเกอร์ LINE 3D บุคคลทุกวงการ",
    flagshipTitle: "3 บริการครีเอทีฟ 3D ที่ทำให้แบรนด์และตัวตนของคุณโดดเด่น",
    flagshipSubtitle:
      "ส่งรูปถ่ายจริงรูปเดียวจบ ดูแลครบวงจรจนอนุมัติขายจริงบน LINE STORE การันตีด้วยพอร์ตผลงานจริง 30+ ชุด On Sale",
    exploreAllHref: "/line-stickers",
    exploreAllLabel: "เข้าสตูดิโอสติกเกอร์ LINE 3D",
    products: [
      {
        tag: "POPULAR SERVICE • 30+ ON SALE",
        tagColor: "bg-purple-100 text-purple-900 border border-purple-200",
        cardAccent: "border-purple-200 hover:border-purple-400",
        ctaAccent: "bg-[#6D28D9] hover:bg-[#5B21B6] text-white",
        title: "รับทำสติกเกอร์ LINE 3D จากรูปจริง",
        subtitle:
          "เลือกจำนวน 8 / 16 / 24 รูป พร้อมโพยคำฮิตบนเว็บ หน้าเป๊ะทุกท่า ดูแลจนขึ้น LINE STORE",
        price: "เริ่ม 990 ฿",
        oldPrice: "1,590 ฿",
        image: "/brand/visuals/hero_aiaon_studio.webp",
        href: "/line-stickers",
        cta: "ดูตัวอย่าง & เลือกแพ็กเกจ",
      },
      {
        tag: "2-IN-1 COMBO • สติกเกอร์ + อิโมจิ",
        tagColor: "bg-pink-100 text-pink-900 border border-pink-200",
        cardAccent: "border-pink-200 hover:border-pink-400",
        ctaAccent: "bg-[#DB2777] hover:bg-[#BE185D] text-white",
        title: "แพ็กคู่สติกเกอร์ 3D + LINE Emoji",
        subtitle:
          "ต่อยอดคาแรกเตอร์เดียวกันเป็น LINE Emoji 24 ตัว + ไฟล์ PNG พื้นใสแต่งปกร้านและแชต",
        price: "+590 ฿",
        image: "/images/stickers/set2/main.png",
        imageFit: "contain",
        imageBg: "bg-[#FAF5FF]",
        href: "/line-stickers",
        cta: "ดูรายละเอียดแพ็กคู่",
      },
      {
        tag: "STUDENT CREATIVE • ม.6 TCAS",
        tagColor: "bg-indigo-100 text-indigo-900 border border-indigo-200",
        cardAccent: "border-indigo-200 hover:border-indigo-400",
        ctaAccent: "bg-[#4F46E5] hover:bg-[#4338CA] text-white",
        title: "เว็บพอร์ตฟอลิโอ TCAS 3D & คลังนักเรียน",
        subtitle:
          "สร้างเว็บพอร์ตฟอลิโออินเทอร์แอกทีฟและสแกน QR ดูผลงานได้จริง เพิ่มความโดดเด่นรอบพอร์ต",
        price: "ดูรายละเอียด",
        image: "/images/v2/tech-banner-16x9-01.webp",
        href: "/student-vault",
        cta: "เข้าคลังนักเรียน Student Vault",
      },
    ],
    freebie: {
      boxStyle: "bg-[#FAF5FF] border-purple-200",
      badgeStyle: "bg-purple-100 text-purple-900",
      badgeText: "TRY AIAON STUDIO • เลือกโพยคำฮิตฟรีบนเว็บ",
      title: "ยังไม่รู้จะใส่คำพูดอะไร? ลองจิ้มเลือก “โพยคำฮิต 8–24 คำ” บนเว็บก่อนได้เลย!",
      desc: "มีโพยคำพูดติดปากแยกตามอาชีพ (ครู, แม่ค้าออนไลน์, คู่รัก, ครอบครัว, สัตว์เลี้ยง) พร้อมดูพอร์ตงานจริง 30+ ชุดที่อนุมัติขายจริงบน LINE STORE แล้ว!",
      primaryCta: {
        label: "เปิดหน้าเลือกโพยคำ & ดูพอร์ต 30+ ชุด",
        href: "/line-stickers",
        style: "bg-[#6D28D9] hover:bg-[#5B21B6] text-white",
      },
      secondaryCta: {
        label: "ดูคลังพอร์ต TCAS นักเรียน",
        href: "/student-vault",
        style: "bg-white hover:bg-purple-50 text-[#0F172A] border border-purple-300",
      },
    },
    finalCta: {
      title: "พร้อมเปลี่ยนรูปถ่ายของคุณ เป็นสติกเกอร์ LINE 3D สุดน่ารักแล้วหรือยัง?",
      desc: "ส่งรูปถ่ายมาปรึกษาสไตล์หรือจองคิวปั้นคาแรกเตอร์ 3D กับครูอ้นได้โดยตรงทาง LINE OA",
      lineButtonLabel: "ส่งรูปปรึกษาทำสติกเกอร์ 3D (@deu6776s)",
      lineModalTitle: "สั่งทำสติกเกอร์ LINE 3D & อิโมจิ (AiAon Studio)",
      lineMessage:
        "สวัสดีครับครูอ้น สนใจสั่งทำสติกเกอร์ LINE 3D / LINE Emoji คาแรกเตอร์ส่วนตัวจากหน้าแรก www.aiaon.tech ครับ 🎨🙏",
      secondaryCta: { label: "เลือกโพยคำ & ดูเรทราคาบนเว็บ", href: "/line-stickers" },
    },
    switcherCard: {
      pillBg: "bg-purple-50 text-[#6D28D9] border-purple-200",
      borderHover: "hover:border-[#7C3AED]/60",
      audience: "04 สติกเกอร์ 3D ทุกวงการ",
    },
  },
};

const PILLAR_ORDER: HomePillarId[] = ["tech", "audio", "edu", "studio"];

export function HomeView() {
  const { openLineModal } = useLineModal();
  const { t } = useSiteLang();
  const [activePillar, setActivePillar] = useState<HomePillarId>("tech");

  // Support deep-linking via /?pillar=edu|tech|audio|studio without Suspense boundary issues
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled || typeof window === "undefined") return;
      const param = new URLSearchParams(window.location.search).get("pillar");
      if (param === "tech" || param === "edu" || param === "audio" || param === "studio") {
        setActivePillar(param);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelectPillar = useCallback(
    (pillar: HomePillarId, scrollToTop = false) => {
      setActivePillar(pillar);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (pillar === "tech") {
          url.searchParams.delete("pillar");
        } else {
          url.searchParams.set("pillar", pillar);
        }
        window.history.replaceState({}, "", url.toString());
        if (scrollToTop) {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    },
    []
  );

  const world = PILLAR_WORLDS[activePillar];
  const otherWorlds = PILLAR_ORDER.filter((id) => id !== activePillar).map(
    (id) => PILLAR_WORLDS[id]
  );

  const handleLineClick = (e: React.MouseEvent) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: world.finalCta.lineModalTitle,
        message: world.finalCta.lineMessage,
      });
    }
  };

  return (
    <div
      className={`w-full ${world.pageBg} text-[#1E293B] font-prompt overflow-x-hidden transition-colors duration-500`}
    >
      {/* Top Scroll Progress Line */}
      <ScrollProgressBar />

      {/* =================================================================
          BLOCK 1: 4-SUB-BRAND CINEMA HERO SLIDER (CONTROLS ENTIRE PAGE WORLD)
      ================================================================= */}
      <HomeBrandHeroSlider
        activePillar={activePillar}
        onSelectPillar={(p) => handleSelectPillar(p, false)}
      />

      {/* =================================================================
          BLOCK 1.5: INFINITE FLAGSHIP SHOWCASE (ALWAYS SHOWS ALL 4 PILLARS)
      ================================================================= */}
      <LiveShowcaseMarquee />

      {/* =================================================================
          BLOCK 1.6: LIVE EXAM COUNTDOWN STRIP (TOP 3 NEAREST + 10-ARENA HUB)
      ================================================================= */}
      <HomeExamCountdownStrip variant="desktop" />

      {/* =================================================================
          BLOCK 1.75: KRURANK 1,920-QUESTION COMPACT FLAGSHIP SPOTLIGHT
      ================================================================= */}
      <section
        aria-label="KruRank — สนามซ้อมสอบครูผู้ช่วย 1,920 ข้อ"
        className="py-5 sm:py-6 bg-[#FAF8F5] border-b border-[#E2E8F0]"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-3xl border-2 border-[#BFDBFE] bg-linear-to-r from-[#EFF6FF] via-white to-[#FFFBEB] px-5 py-4 sm:px-7 sm:py-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <img
                src="/krurank/assets/icon.webp"
                alt="KruRank — สนามซ้อมสอบครูผู้ช่วย"
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl shadow-sm border border-blue-100 shrink-0"
              />
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                    <Trophy className="w-3 h-3 text-amber-300" />
                    <span>{t("LIVE 1,920 ข้อ • 19 หมวดเต็ม", "LIVE 1,920 Qs • 19 Categories")}</span>
                  </span>
                  <span className="rounded-full bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-0.5 text-[11px] font-extrabold text-[#92400E]">
                    {t("ซ้อมฟรีวันละ 15 ข้อ • ไม่ต้องโหลดแอป", "15 Free Qs/Day • No App Needed")}
                  </span>
                </div>
                <h2 className="text-base sm:text-xl font-extrabold text-[#0F172A] leading-snug">
                  {t(
                    "KruRank — สนามซ้อมสอบครูผู้ช่วย (ครบ ภาค ก 4 วิชา + ภาค ข + 14 วิชาเอก)",
                    "KruRank — Teacher Exam Arena (Full Part A + Part B + 14 Majors)"
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  {t(
                    "เฉลยเจาะลึก 4 มิติทุกข้อ • ห้องสอบจำลอง OMR 2B จับเวลาจริง • ลองฟรีวิชาเอกละ 5 ข้อ • PRO 199฿",
                    "4D trap explanations • Timed OMR 2B mock exams • 5 free Qs per major • PRO 199 THB"
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <a
                href="/krurank"
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap"
              >
                <span>{t("เข้าซ้อมฟรีเลย (/krurank)", "Practice Free (/krurank)")}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
              <Link
                href="/teacher-prep"
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white hover:bg-[#FFFBEB] border border-[#F59E0B] text-[#92400E] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <span>{t("ดู 14 วิชาเอก & ราคา", "14 Majors & Pricing")}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          DYNAMIC PILLAR WORLD CONTENT (100% TAILORED TO SELECTED PILLAR)
      ================================================================= */}
      <motion.div
        key={activePillar}
        initial={{ opacity: 0.45, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
          {/* =============================================================
              BLOCK 2: PILLAR-EXCLUSIVE FLAGSHIPS (3 ตัวท็อปเฉพาะหมวดนี้)
          ============================================================= */}
          <section className="py-14 sm:py-20 bg-white border-b border-[#E2E8F0]">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-8 sm:space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <img
                      src={world.logo}
                      alt={world.logoAlt}
                      className="h-7 w-auto object-contain"
                    />
                    <span
                      className={`text-xs font-mono font-bold tracking-wider uppercase ${world.kickerColor}`}
                    >
                      {world.kickerLabel}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
                    {world.flagshipTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-[#475569]">
                    {world.flagshipSubtitle}
                  </p>
                </div>

                <Link
                  href={world.exploreAllHref}
                  className={`inline-flex items-center gap-1.5 text-sm font-bold ${world.kickerColor} hover:underline shrink-0`}
                >
                  <span>{world.exploreAllLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* 3 Pillar-Specific Product Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {world.products.map((item) => (
                  <article
                    key={item.title}
                    className={`group rounded-3xl bg-white border-2 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden flex flex-col ${item.cardAccent}`}
                  >
                    {item.fullNav ? (
                      <a
                        href={item.href}
                        className={`relative aspect-[16/10] ${item.imageBg || "bg-[#F8FAFC]"} overflow-hidden border-b border-[#E2E8F0] block`}
                      >
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          className={`${
                            item.imageFit === "contain"
                              ? "object-contain p-4"
                              : "object-cover"
                          } group-hover:scale-[1.04] transition-transform duration-500`}
                          sizes="(max-width: 768px) 100vw, 400px"
                        />
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className={`relative aspect-[16/10] ${item.imageBg || "bg-[#F8FAFC]"} overflow-hidden border-b border-[#E2E8F0] block`}
                      >
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          className={`${
                            item.imageFit === "contain"
                              ? "object-contain p-4"
                              : "object-cover"
                          } group-hover:scale-[1.04] transition-transform duration-500`}
                          sizes="(max-width: 768px) 100vw, 400px"
                        />
                      </Link>
                    )}
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <span
                          className={`inline-block text-xs font-extrabold px-2.5 py-1 rounded-full ${item.tagColor}`}
                        >
                          {item.tag}
                        </span>
                        <h3 className="text-lg font-extrabold text-[#0F172A] leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-black text-[#0F172A]">
                            {item.price}
                          </span>
                          {item.oldPrice && (
                            <span className="text-sm text-[#64748B] line-through">
                              {item.oldPrice}
                            </span>
                          )}
                        </div>
                        {item.fullNav ? (
                          <a
                            href={item.href}
                            className={`w-full min-h-[44px] py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-2xs ${item.ctaAccent}`}
                          >
                            <span>{item.cta}</span>
                            <ArrowRight className="w-4 h-4" />
                          </a>
                        ) : (
                          <Link
                            href={item.href}
                            className={`w-full min-h-[44px] py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-2xs ${item.ctaAccent}`}
                          >
                            <span>{item.cta}</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* =============================================================
              BLOCK 3: PILLAR-SPECIFIC BEFORE / AFTER SLIDER
          ============================================================= */}
          <BeforeAfterComparisonSlider activePillar={activePillar} />

          {/* =============================================================
              BLOCK 4: PILLAR-SPECIFIC INTERACTIVE PLAYGROUND
          ============================================================= */}
          <LiveTryItPlayground activePillar={activePillar} />

          {/* =============================================================
              BLOCK 5: PILLAR-SPECIFIC 0-BAHT FREEBIE / STARTER MAGNET
          ============================================================= */}
          <section className="py-14 sm:py-18">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
              <div
                className={`rounded-3xl border p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-2xs ${world.freebie.boxStyle}`}
              >
                <div className="space-y-3 max-w-2xl">
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${world.freebie.badgeStyle}`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{world.freebie.badgeText}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                    {world.freebie.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                    {world.freebie.desc}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
                  {world.freebie.primaryCta.fullNav ? (
                    <a
                      href={world.freebie.primaryCta.href}
                      className={`min-h-[44px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm shadow-sm transition-all ${world.freebie.primaryCta.style}`}
                    >
                      <Trophy className="w-4 h-4" />
                      <span>{world.freebie.primaryCta.label}</span>
                    </a>
                  ) : (
                    <Link
                      href={world.freebie.primaryCta.href}
                      className={`min-h-[44px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm shadow-sm transition-all ${world.freebie.primaryCta.style}`}
                    >
                      <Download className="w-4 h-4" />
                      <span>{world.freebie.primaryCta.label}</span>
                    </Link>
                  )}
                  <Link
                    href={world.freebie.secondaryCta.href}
                    className={`min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm transition-all ${world.freebie.secondaryCta.style}`}
                  >
                    <span>{world.freebie.secondaryCta.label}</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
      </motion.div>

      {/* =================================================================
          BLOCK 6: COMPACT "EXPLORE OTHER 3 WORLDS" ECOSYSTEM SWITCHER
      ================================================================= */}
      <section className="pb-14 sm:pb-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-[#475569]">
                <Layers className="w-3.5 h-3.5" />
                <span>ONE UNIVERSE, DIFFERENT WORLDS</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                สลับไปสำรวจอีก 3 โลกในจักรวาล AiAon
              </h2>
            </div>
            <Link
              href="/about"
              className="text-xs sm:text-sm font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              <span>ดูภาพรวมจักรวาลทั้งหมด</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {otherWorlds.map((ow) => (
              <div
                key={ow.id}
                className={`rounded-2xl bg-white border border-[#E2E8F0] ${ow.switcherCard.borderHover} p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-4`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <img
                      src={ow.logo}
                      alt={ow.logoAlt}
                      className="h-6 w-auto object-contain"
                    />
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${ow.switcherCard.pillBg}`}
                    >
                      {ow.number}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-[#475569]">
                    {ow.switcherCard.audience}
                  </div>
                  <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                    {ow.shortDesc}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleSelectPillar(ow.id, true)}
                    className="flex-1 min-h-[40px] rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold px-3 py-2 cursor-pointer transition-colors"
                  >
                    สลับดูโลก {ow.name}
                  </button>
                  <Link
                    href={ow.exploreAllHref}
                    className="min-h-[40px] inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-[#0F172A] text-xs font-bold px-3 py-2 transition-colors"
                  >
                    เข้าหน้าร้าน →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          BLOCK 7: FOUNDER EDITORIAL STORY (KINFOLK / MAGAZINE GRADE)
      ================================================================= */}
      <section className="pb-16 sm:pb-24">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="relative rounded-3xl border-2 border-amber-200/80 bg-linear-to-br from-[#FFFDF9] via-white to-[#EFF6FF]/75 shadow-lg shadow-slate-900/5 overflow-hidden">
            {/* Top Editorial Accent Ribbon */}
            <div className="h-1.5 w-full bg-linear-to-r from-[#2563EB] via-[#F59E0B] to-[#0D9488]" />

            <div className="p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Warm Studio Founder Portrait + Badges */}
              <div className="lg:col-span-4 flex flex-col items-center">
                <div className="relative">
                  <div className="absolute -inset-3 rounded-[2rem] bg-linear-to-tr from-blue-200/40 via-amber-200/40 to-teal-200/40 blur-xl pointer-events-none" />
                  <div className="relative w-60 h-60 sm:w-72 sm:h-72 rounded-[2rem] overflow-hidden border-4 border-white shadow-xl bg-[#F0ECE4] ring-1 ring-amber-200/80">
                    <Image
                      src="/images/kru_aon_profile.webp"
                      alt="ครูจิรวัฒน์ เดชเส้ง (ครูอ้น)"
                      fill
                      className="object-cover object-top"
                      sizes="288px"
                    />
                  </div>
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] text-white px-4 py-1.5 text-xs font-extrabold shadow-lg border-2 border-white">
                    <span className="w-2 h-2 rounded-full bg-[#06C755]" />
                    <span>{t("ครู ค.ศ.2 • รร.หาดใหญ่วิทยาลัย", "Music Educator • Thailand")}</span>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-extrabold text-blue-800">
                    🎓 Teacher
                  </span>
                  <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-extrabold text-orange-800">
                    🎸 Musician
                  </span>
                  <span className="rounded-full bg-amber-50 border border-amber-300 px-3 py-1 text-xs font-extrabold text-amber-900">
                    ⚡ Maker
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
                  <Award className="w-4 h-4 text-[#2563EB]" />
                  <span>Google AI &amp; Canva AI Certified</span>
                </div>
              </div>

              {/* Right: Editorial Story */}
              <div className="lg:col-span-8 space-y-5 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-extrabold text-amber-900">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>FOUNDER &amp; CREATOR • AIAON TECH</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A] leading-tight">
                  {t("ครูจิรวัฒน์ เดชเส้ง (ครูอ้น)", "Jirawat Dechseng (Teacher Aon)")}
                </h2>

                <blockquote className="text-base sm:text-lg font-semibold text-[#1E3A8A] bg-linear-to-r from-blue-50 via-[#EFF6FF]/80 to-white border-l-4 border-[#2563EB] px-5 py-4 rounded-r-2xl text-left shadow-2xs">
                  {t(
                    "“ผมเชื่อในปรัชญา ‘คนขี้เกียจที่สร้างสรรค์ (Creative Laziness)’ — งานอะไรที่ต้องทำซ้ำๆ ให้ AI และโค้ดทำแทน เพื่อให้เราเหลือเวลาไปสอนเด็ก เล่นดนตรี และอยู่กับครอบครัว”",
                    "“I believe in ‘Creative Laziness’ — let AI and clean code handle repetitive work so we have more time to teach, make music, and be present with family.”"
                  )}
                </blockquote>

                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {t(
                    "ครูชำนาญการ (ค.ศ.2) วิชาดนตรีสากล โรงเรียนหาดใหญ่วิทยาลัย (ญ.ว.) และผู้ก่อตั้ง AiAon Tech ทุกชิ้นงานบนเว็บนี้ไม่ได้เกิดจากการนั่งเทียน แต่ผ่านการใช้งานจริงกับนักเรียนกว่า 4,000 คน ครู 200+ ท่าน และลูกค้าทั่วประเทศ",
                    "Music educator at Hatyaiwittayalai School and founder of AiAon Tech. Every tool, printable kit, and audio track here is field-tested with 4,000+ students, 200+ teachers, and families."
                  )}
                </p>

                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  {[
                    { num: "4,000+", lbl: t("นักเรียนใช้งานจริง", "Real Students"), bg: "bg-blue-50/70 border-blue-200/80 text-blue-900" },
                    { num: "16 เล่ม", lbl: t("สื่อ Edu-Verse Live", "Edu-Verse Live"), bg: "bg-amber-50/80 border-amber-200/80 text-amber-950" },
                    { num: "100%", lbl: t("ตอบแชตดูแลเองทุกเคส", "Direct Support"), bg: "bg-emerald-50/80 border-emerald-200/80 text-emerald-900" },
                  ].map((chip) => (
                    <div key={chip.lbl} className={`rounded-2xl border p-3 text-center ${chip.bg}`}>
                      <div className="text-base sm:text-lg font-black">{chip.num}</div>
                      <div className="text-xs font-bold opacity-85">{chip.lbl}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-between gap-4 pt-2">
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs sm:text-sm text-[#1E293B] font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      {t("ครูอ้นตอบแชตเองทุกเคส", "Personal Support")}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      {t("ส่งมอบไฟล์ไว ใช้งานได้ตลอดชีพ", "Instant Lifetime Delivery")}
                    </span>
                  </div>

                  <Link
                    href="/about"
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors"
                  >
                    <span>{t("อ่านเรื่องราวครูอ้นเพิ่มเติม", "Read Full Story")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          BLOCK 8: CONTEXT-AWARE FINAL CTA (LINE OA MATCHING ACTIVE PILLAR)
      ================================================================= */}
      <section className="pb-12 sm:pb-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className={`rounded-3xl bg-white border-2 ${world.sectionBorder} p-8 sm:p-14 text-center space-y-6 shadow-sm`}>
            <div className="flex justify-center">
              <img
                src={world.logo}
                alt={world.logoAlt}
                className="h-10 sm:h-12 w-auto object-contain"
              />
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] max-w-2xl mx-auto leading-tight">
              {world.finalCta.title}
            </h2>

            <p className="text-sm sm:text-base text-[#475569] max-w-xl mx-auto">
              {world.finalCta.desc}{" "}
              <span className="font-mono font-bold text-[#0F172A]">@deu6776s</span>
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={getLineOrderUrl(world.finalCta.lineMessage)}
                onClick={handleLineClick}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-sm sm:text-base shadow-sm transition-all hover:scale-[1.01]"
              >
                <MessageSquare className="w-5 h-5" />
                <span>{world.finalCta.lineButtonLabel}</span>
              </a>

              <Link
                href={world.finalCta.secondaryCta.href}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-[#F8FAFC] hover:bg-slate-100 text-[#0F172A] border border-[#E2E8F0] font-bold text-sm sm:text-base transition-all"
              >
                <span>{world.finalCta.secondaryCta.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Ambient Lo-Fi Focus Player (Off by default, optional studio audio) */}
      <FloatingAmbientPlayer />
    </div>
  );
}
