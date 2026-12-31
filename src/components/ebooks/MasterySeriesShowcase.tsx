"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Flame,
  MessageCircle,
  School,
  Sparkles,
  X,
} from "lucide-react";
import { Book3DMockup } from "@/components/ebooks/Book3DMockup";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import { getLineOrderUrl } from "@/lib/line";
import { cn } from "@/lib/utils";

export interface MasteryVolumeItem {
  volNum: number;
  volLabel: string;
  code: string;
  slug: string;
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  releaseBadge: string;
  isPriorityOne?: boolean;
  coverImage: string;
  themeColor: "amber" | "rose" | "blue" | "teal" | "purple";
  earlyBirdPrice: number;
  regularPrice: number;
  interactiveWidget: string;
  previewSnippet: string;
  highlights: string[];
}

export const MASTERY_SERIES_VOLUMES: MasteryVolumeItem[] = [
  {
    volNum: 1,
    volLabel: "VOL. 01",
    code: "EB-TM-01",
    slug: "active-learning-ai",
    shortTitle: "AI Active Learning & สื่อการสอนอนาคต",
    fullTitle: "Vol. 1: AI Active Learning & สื่อการสอนแห่งอนาคต",
    subtitle: "5E • Co-5STEPs • PBL ครบ 8 กลุ่มสาระ",
    releaseBadge: "คิว เม.ย. 2570 • ต้นเทอม",
    coverImage: "/images/v2/ebook-vol1-active-learning.webp",
    themeColor: "amber",
    earlyBirdPrice: 149,
    regularPrice: 290,
    interactiveWidget: "Chain-Prompt Builder (แผน ➔ สไลด์ ➔ ใบงาน 3 ระดับ)",
    previewSnippet:
      "ตัวอย่างแผนการสอน 5E / Co-5STEPs / PBL ตัวเต็มครบ 8 กลุ่มสาระ พร้อมสูตร Chain-Prompting 3 ต่อ เสกสไลด์ Canva และใบงานคละระดับเก่ง-กลาง-อ่อนใน 5 นาที",
    highlights: [
      "ตัวอย่างแผนการสอน Active Learning ตัวเต็มครบ 8 กลุ่มสาระการเรียนรู้",
      "Chain-Prompting 3 ต่อ: สั่งร่างแผน ➔ สวมหมวกกรรมการตรวจ ➔ แตกสไลด์ & ใบงาน",
      "คลังเกมนำเข้าสู่บทเรียน & กิจกรรมกลุ่มไร้ความวุ่นวายพร้อมใช้ทันที",
      "รองรับโหมดอ่านถนอมสายตาบนเว็บ + พิมพ์ PDF A4 เข้า GoodNotes คมชัด",
    ],
  },
  {
    volNum: 2,
    volLabel: "VOL. 02",
    code: "EB-TM-02",
    slug: "hots-exam-mastery",
    shortTitle: "ข้อสอบ HOTS, PISA & รูบริกส์ สพฐ.",
    fullTitle: "Vol. 2: คัมภีร์ออกข้อสอบ HOTS, PISA & รูบริกส์มาตรฐาน สพฐ.",
    subtitle: "Bloom's Taxonomy • Test Blueprint",
    releaseBadge: "คิว พ.ค. 2570 • วัดผล",
    coverImage: "/images/v2/ebook-vol2-hots-exam.webp",
    themeColor: "rose",
    earlyBirdPrice: 149,
    regularPrice: 290,
    interactiveWidget: "Interactive Test Blueprint Calculator ในหน้าเว็บ",
    previewSnippet:
      "เครื่องคำนวณตาราง Test Blueprint สดในหน้าหนังสือ + คลังคำสั่งสร้างโจทย์สถานการณ์แนว PISA และวิเคราะห์ตัวลวงทีละช้อยส์ป้องกันการเดาข้อสอบ",
    highlights: [
      "ฝังเครื่องคำนวณ Test Blueprint Matrix กระจายน้ำหนักคะแนนอัตโนมัติ",
      "สูตรสั่ง AI ออกข้อสอบคิดวิเคราะห์ขั้นสูง (HOTS) & แนว PISA ครบทุกวิชา",
      "เทคนิควิเคราะห์ตัวลวง (Distractor Analysis) และสร้างข้อสอบคู่ขนานสอบแก้ตัว",
      "แม่แบบเกณฑ์รูบริกส์ (Scoring Rubrics) 4 ระดับคุณภาพตรงตัวชี้วัด สพฐ.",
    ],
  },
  {
    volNum: 3,
    volLabel: "VOL. 03",
    code: "EB-TM-03",
    slug: "vpa-mastery",
    shortTitle: "ถอดรหัส ว.PA 15 ตัวชี้วัด & พิชิต ค.ศ.3–4",
    fullTitle: "Vol. 3: ถอดรหัส ว.PA 15 ตัวชี้วัด & พิชิต ค.ศ.3–ค.ศ.4 ด้วย AI",
    subtitle: "ประเด็นท้าทายตัวเต็ม • คลิป 60 นาที",
    releaseBadge: "🔥 คิวผลิตที่ 1 • ก.พ. 2570",
    isPriorityOne: true,
    coverImage: "/images/v2/ebook-vol3-vpa-mastery.webp",
    themeColor: "amber",
    earlyBirdPrice: 199,
    regularPrice: 490,
    interactiveWidget: "Interactive DPA Self-Audit Checklist 15 ตัวชี้วัด",
    previewSnippet:
      "เจาะลึกเล่มประเด็นท้าทายตัวเต็ม (ค.ศ.2–ค.ศ.4) + สคริปต์คลิปสภาพปัญหา 10 นาที + ผังคุมเวลาคลิปสอน 60 นาที พร้อมเช็กลิสต์ตรวจตัวเองก่อนส่งระบบ DPA",
    highlights: [
      "ตัวอย่างเล่มประเด็นท้าทาย (Challenge Issue) ตัวเต็มระดับ ค.ศ.2, ค.ศ.3 และ ค.ศ.4",
      "สคริปต์คลิปสภาพปัญหา 10 นาที & ตารางกำกับจังหวะคลิปการสอน 60 นาทีไม่หลุดเกณฑ์",
      "ฝังเครื่องมือ Interactive DPA Self-Audit ติ๊กประเมินคะแนนตัวเองครบ 15 ตัวชี้วัด",
      "คำสั่ง AI สวมหมวกกรรมการ ก.ค.ศ. 3 ท่านช่วยตรวจจุดอ่อนไฟล์งานก่อนยื่นจริง",
    ],
  },
  {
    volNum: 4,
    volLabel: "VOL. 04",
    code: "EB-TM-04",
    slug: "car-plc-mastery",
    shortTitle: "วิจัยในชั้นเรียน 5 บท & PLC ด้วย AI",
    fullTitle: "Vol. 4: วิจัยในชั้นเรียน 5 บท & ชุมชน PLC ฉบับจับมือทำด้วย AI",
    subtitle: "คำนวณ E1/E2 & t-test สด • วิจัย 1 หน้า",
    releaseBadge: "🔥 คิวที่ 2 • มี.ค. 2570",
    coverImage: "/images/v2/ebook-vol4-research-plc.webp",
    themeColor: "purple",
    earlyBirdPrice: 179,
    regularPrice: 390,
    interactiveWidget: "เครื่องคำนวณสถิติ E1/E2, Mean, SD & t-test สดบนเว็บ",
    previewSnippet:
      "ไม่ต้องง้อโปรแกรม SPSS! กรอกคะแนนก่อนเรียน-หลังเรียนในหน้าหนังสือ ระบบคำนวณ E1/E2, Mean, SD และ t-test Dependent พร้อมสรุปตารางบทที่ 4 ให้อัตโนมัติ",
    highlights: [
      "ฝังเครื่องคำนวณ E1/E2 & t-test สดในหน้าหนังสือ (คัดลอกตารางลงบทที่ 4 ได้ทันที)",
      "ตัวอย่างงานวิจัยในชั้นเรียน 5 บทตัวเต็ม + แม่แบบวิจัย 1 หน้า (One-Page Research)",
      "ชุดบันทึกกิจกรรมชุมชนแห่งการเรียนรู้ทางวิชาชีพ (PLC) ครบเกณฑ์ชั่วโมง",
      "จับคู่แพ็กเลื่อนวิทยฐานะ (Vol. 3 + Vol. 4) ราคาพิเศษเพียง 299 ฿!",
    ],
  },
  {
    volNum: 5,
    volLabel: "VOL. 05",
    code: "EB-TM-05",
    slug: "smart-school-gas",
    shortTitle: "ธุรการอัจฉริยะ & ระบบโรงเรียน GAS 0฿",
    fullTitle: "Vol. 5: ธุรการราชการอัจฉริยะ & สร้างระบบโรงเรียน 0 บาท (GAS + Telegram)",
    subtitle: "หนังสือราชการ • สอนสร้าง 3 ระบบจริง",
    releaseBadge: "คิว มิ.ย. 2570 • ระบบ 0฿",
    coverImage: "/images/v2/ebook-vol5-smart-school-gas.webp",
    themeColor: "blue",
    earlyBirdPrice: 199,
    regularPrice: 490,
    interactiveWidget: "คลังโค้ด GAS พร้อมก๊อปปี้ + แม่แบบบันทึกข้อความราชการ",
    previewSnippet:
      "คลังแม่แบบบันทึกข้อความ หนังสือภายนอก โครงการ ผ.3 + จิตวิทยาตอบแชทผู้ปกครอง 20 เคสยาก พร้อมจับมือสร้าง 3 ระบบโรงเรียนอัตโนมัติเชื่อม Telegram ฟรี 0 บาท",
    highlights: [
      "คลังคำสั่งร่างบันทึกข้อความ หนังสือราชการ คำกล่าวรายงาน และโครงการ ผ.3 เป๊ะระเบียบ",
      "คัมภีร์จิตวิทยาสื่อสารและตอบผู้ปกครอง 20 สถานการณ์ละเอียดอ่อนอย่างมืออาชีพ",
      "จับมือสร้าง 3 ระบบจริงบน Google Sheets + Apps Script + Telegram แจ้งเตือน 0 บาท",
      "แถมคูปองส่วนลดต่อยอดสู่คลังระบบสำเร็จรูป Digital Vault 20+ ระบบ",
    ],
  },
];

export function MasterySeriesShowcase() {
  const [selectedVol, setSelectedVol] = useState<MasteryVolumeItem | null>(null);
  const { openLineModal } = useLineModal();

  const buildVolOrderMsg = (vol: MasteryVolumeItem) =>
    `สวัสดีครับครูอ้น สนใจจองสิทธิ์ราคาเปิดตัว (Early-Bird) ซีรีส์ THE AI TEACHER MASTERY SERIES:\n📘 [${vol.code}] ${vol.fullTitle}\n💰 ราคาพิเศษ ${vol.earlyBirdPrice} บาท (จากปกติ ${vol.regularPrice} บาท)\nรบกวนแจ้งรายละเอียดและคิวรับลิงก์ Living Book ด้วยครับ 🙏`;

  const boxsetMsg =
    "สวัสดีครับครูอ้น สนใจจอง '👑 Complete Boxset: THE AI TEACHER MASTERY SERIES ครบ 5 เล่ม (Vol. 1–5 + อัปเดตตลอดชีพ)' ราคาพิเศษ 590 บาท (จากปกติ 1,950 บาท) ครับ รบกวนขอ QR พร้อมเพย์ด้วยครับ 🙏";

  const schoolLicenseMsg =
    "สวัสดีครับครูอ้น สนใจสั่งซื้อ '🏫 School Site License: THE AI TEACHER MASTERY SERIES ครบ 5 เล่ม (ใช้ได้ทั้งโรงเรียนไม่จำกัดครู + ไฟล์อบรม)' ราคา 1,990 บาท (ขอใบเสร็จ/ใบเสนอราคาเบิกงบโรงเรียน) ครับ 🙏";

  const handleVolOrderClick = (e: React.MouseEvent, vol: MasteryVolumeItem) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      setSelectedVol(null);
      openLineModal({
        title: `${vol.volLabel}: ${vol.shortTitle}`,
        price: vol.earlyBirdPrice,
        message: buildVolOrderMsg(vol),
      });
    }
  };

  const handleBoxsetClick = (e: React.MouseEvent) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: "Boxset คู่มือครูยุค AI ครบ 5 เล่ม (เฉลี่ย 118฿/เล่ม) — สอน ออกข้อสอบ ว.PA วิจัย จบในชุดเดียว",
        price: 590,
        message: boxsetMsg,
      });
    }
  };

  const handleSchoolClick = (e: React.MouseEvent) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: "School Site License ครบ 5 เล่ม (สิทธิ์ทั้งโรงเรียน)",
        price: 1990,
        message: schoolLicenseMsg,
      });
    }
  };

  return (
    <section
      id="mastery-series"
      className="px-4 sm:px-6 lg:px-8 max-w-[1240px] mx-auto mb-14 scroll-mt-24"
    >
      <div className="rounded-[30px] bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF7] to-[#FAF5EA] border-2 border-[#FDE68A] shadow-[0_12px_30px_rgba(15,23,42,0.05)] p-5 sm:p-8 lg:p-10 space-y-8 overflow-hidden relative">
        {/* Top Masthead */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#EFE6D8]">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F172A] text-white text-xs font-mono font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>NEW SERIES • STRIPE PRESS EDITORIAL EDITION</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-extrabold">
                Interactive Living Books + PDF A4
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
              THE AI TEACHER MASTERY SERIES{" "}
              <span className="text-[#B45309]">(Vol. 1 – Vol. 5)</span>
            </h2>

            <p className="text-xs sm:text-sm lg:text-base text-[#475569] leading-relaxed">
              ต่อยอดจากเล่มแม่บทแจกฟรี <strong className="text-[#0F172A]">Vol. 0 (100 Quick Prompts)</strong> สู่คัมภีร์เจาะลึก 5 เล่มปกแข็งดิจิทัล — อัดแน่นด้วย{" "}
              <strong className="text-[#0F172A]">
                ตัวอย่างชิ้นงานตัวเต็ม 100%, สูตร Chain-Prompting 3 ต่อ และเครื่องมือคำนวณสดในหน้าหนังสือ
              </strong>
            </p>
          </div>

          <Link
            href="/playbook"
            className="self-start lg:self-auto shrink-0 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FEF9EF] hover:bg-[#FEF3C7] border border-[#FDE68A] text-[#78350F] font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 transition"
          >
            <BookOpen className="w-4 h-4 text-[#B45309] shrink-0" />
            <span>อ่าน Vol. 0 แจกฟรี 100 ข้อ (0฿)</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>

        {/* 5-Volume Architectural Collector's Shelf */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5 items-stretch">
          {MASTERY_SERIES_VOLUMES.map((vol) => (
            <div
              key={vol.code}
              className={cn(
                "group rounded-3xl bg-white border p-4 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-md min-w-0",
                vol.isPriorityOne
                  ? "border-[#F59E0B] ring-2 ring-[#FDE68A]/80"
                  : "border-[#E2E8F0] hover:border-[#FCD34D]"
              )}
            >
              <div>
                {/* Release Queue Badge */}
                <div className="flex items-center justify-between gap-1.5 mb-1">
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10.5px] font-extrabold border truncate",
                      vol.isPriorityOne
                        ? "bg-rose-50 text-rose-800 border-rose-200"
                        : "bg-[#FEF9EF] text-[#92400E] border-[#FDE68A]"
                    )}
                  >
                    {vol.releaseBadge}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#64748B] shrink-0">
                    {vol.volLabel}
                  </span>
                </div>

                {/* Real V2 Cover + 3D Hardcover & Matte-Black Inside Reader */}
                <div
                  onClick={() => setSelectedVol(vol)}
                  title={`คลิกดูสารบัญและฟีเจอร์เด่นของ ${vol.fullTitle}`}
                  className="cursor-pointer py-1 flex items-center justify-center"
                >
                  <Book3DMockup
                    code={vol.code}
                    title={vol.shortTitle}
                    category={vol.volLabel}
                    themeColor={vol.themeColor}
                    rank={vol.volNum}
                    coverImage={vol.coverImage}
                    coverHeader={{
                      eyebrow: vol.volLabel,
                      title: vol.shortTitle,
                      subtitle: vol.subtitle,
                    }}
                    previewSnippet={vol.previewSnippet}
                    size="sm"
                    isInteractive={true}
                  />
                </div>

                {/* Wooden Shelf Plank Accent */}
                <div
                  aria-hidden="true"
                  className="h-2 rounded-full bg-gradient-to-r from-[#E7DBC8] via-[#D8C5A8] to-[#E7DBC8] mb-3 shadow-2xs"
                />

                <h3
                  onClick={() => setSelectedVol(vol)}
                  className="text-sm font-extrabold text-[#0F172A] group-hover:text-[#B45309] leading-snug line-clamp-2 cursor-pointer transition-colors"
                >
                  {vol.shortTitle}
                </h3>

                <p className="mt-1.5 text-xs text-[#475569] leading-relaxed line-clamp-2">
                  ✨ {vol.interactiveWidget}
                </p>
              </div>

              {/* Price & Dual Action Buttons */}
              <div className="mt-4 pt-3 border-t border-[#F1F5F9] space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-black text-[#0F172A]">
                      ฿{vol.earlyBirdPrice}
                    </span>
                    <span className="text-xs text-[#94A3B8] line-through">
                      ฿{vol.regularPrice}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Early-Bird
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedVol(vol)}
                    className="col-span-5 min-h-[44px] px-2 rounded-xl bg-[#FFFDF7] hover:bg-[#FEF9EF] border border-[#E2E8F0] text-[#0F172A] font-bold text-xs inline-flex items-center justify-center gap-1 cursor-pointer transition"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                    <span>ดูเล่ม</span>
                  </button>

                  <a
                    href={getLineOrderUrl(buildVolOrderMsg(vol))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => handleVolOrderClick(e, vol)}
                    className="col-span-7 min-h-[44px] px-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-extrabold text-xs inline-flex items-center justify-center gap-1 transition"
                  >
                    <span>จองสิทธิ์</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Complete 5-Book Boxset (590฿) & School Site License (1,990฿) Bar */}
        <div className="rounded-3xl bg-white border-2 border-[#F59E0B] p-5 sm:p-6 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-[#020617] text-xs font-extrabold">
                <Flame className="w-3.5 h-3.5 shrink-0" />
                <span>COMPLETE 5-VOLUME BOXSET • ประหยัด 70%</span>
              </span>
              <span className="text-xs font-bold text-[#0369A1] bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                🧾 ออกใบเสร็จเบิกงบโรงเรียนได้
              </span>
            </div>

            <h3 className="text-lg sm:text-2xl font-extrabold text-[#0F172A]">
              Boxset คู่มือครูยุค AI ครบ 5 เล่ม (เฉลี่ย 118฿/เล่ม) — สอน ออกข้อสอบ ว.PA วิจัย จบในชุดเดียว เพียง{" "}
              <span className="text-[#B45309]">590 ฿</span>{" "}
              <span className="text-sm font-normal text-[#94A3B8] line-through">
                1,950 ฿
              </span>
            </h3>

            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              ปลดล็อก Living Book ครบทั้ง 5 เล่มทันทีที่แต่ละเล่มวางจำหน่าย + อัปเดตฟรีตลอดชีพ (เฉลี่ยเพียงเล่มละ 118 ฿!) หรือรับแพ็กคู่เลื่อนวิทยฐานะ{" "}
              <strong className="text-[#0F172A]">Vol. 3 ว.PA + Vol. 4 วิจัย 5 บท เพียง 299 ฿</strong>
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2.5 justify-end">
            <a
              href={getLineOrderUrl(boxsetMsg)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleBoxsetClick}
              className="min-h-[44px] px-5 py-3 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-xs transition"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>เหมา Boxset 5 เล่ม (590฿)</span>
            </a>

            <a
              href={getLineOrderUrl(schoolLicenseMsg)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleSchoolClick}
              className="min-h-[44px] px-4 py-3 rounded-xl bg-[#0369A1] hover:bg-sky-800 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-xs transition"
            >
              <School className="w-4 h-4 shrink-0" />
              <span>สิทธิ์ทั้งโรงเรียน (1,990฿)</span>
            </a>
          </div>
        </div>
      </div>

      {/* Interactive Volume Detail Modal */}
      <AnimatePresence>
        {selectedVol && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0F172A]/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedVol(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-8 shadow-2xl my-auto space-y-5"
            >
              <button
                type="button"
                onClick={() => setSelectedVol(null)}
                aria-label="ปิดหน้าต่าง"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F8FAFC] hover:bg-slate-200 text-[#0F172A] flex items-center justify-center cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-5 flex justify-center bg-[#FEF9EF] rounded-2xl border border-[#FDE68A] py-3">
                  <Book3DMockup
                    code={selectedVol.code}
                    title={selectedVol.shortTitle}
                    category={selectedVol.volLabel}
                    themeColor={selectedVol.themeColor}
                    rank={selectedVol.volNum}
                    coverImage={selectedVol.coverImage}
                    coverHeader={{
                      eyebrow: selectedVol.volLabel,
                      title: selectedVol.shortTitle,
                      subtitle: selectedVol.subtitle,
                    }}
                    previewSnippet={selectedVol.previewSnippet}
                    size="md"
                    isInteractive={false}
                  />
                </div>

                <div className="sm:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-extrabold">
                      {selectedVol.releaseBadge}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#64748B]">
                      {selectedVol.code}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                    {selectedVol.fullTitle}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {selectedVol.previewSnippet}
                  </p>

                  <div className="rounded-xl bg-[#FFFDF7] border border-[#FDE68A] px-3 py-2 text-xs font-bold text-[#92400E]">
                    🛠️ เครื่องมือฝังในเล่ม: {selectedVol.interactiveWidget}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#F1F5F9]">
                <div className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">
                  สิ่งที่คุณครูจะได้รับในเล่มนี้:
                </div>
                <ul className="space-y-2">
                  {selectedVol.highlights.map((hl) => (
                    <li
                      key={hl}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#1E293B]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-[#64748B]">ราคาจองเปิดตัว (Early-Bird): </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-[#0F172A]">
                      ฿{selectedVol.earlyBirdPrice}
                    </span>
                    <span className="text-sm text-[#94A3B8] line-through">
                      ฿{selectedVol.regularPrice}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/playbook"
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FEF9EF] hover:bg-[#FEF3C7] border border-[#FDE68A] text-[#78350F] font-bold text-xs inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>ทดลองอ่าน Vol. 0 ฟรี</span>
                  </Link>
                  <a
                    href={getLineOrderUrl(buildVolOrderMsg(selectedVol))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => handleVolOrderClick(e, selectedVol)}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>จองสิทธิ์ทาง LINE ({selectedVol.earlyBirdPrice}฿)</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
