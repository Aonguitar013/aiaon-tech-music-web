"use client";

import React from "react";
import { Globe2, Sparkles, CheckCircle2, FileText } from "lucide-react";
import { FaLine } from "react-icons/fa6";
import { useSiteLang } from "@/components/providers/LanguageProvider";

interface EnPackItem {
  vol: number;
  sku: string;
  title: string;
  subtitleTh: string;
  subtitleEn: string;
  ageRange: string;
  coverSrc: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

const EDU_EN_PACKS: EnPackItem[] = [
  {
    vol: 1,
    sku: "EDU-EN-PACK12",
    title: "Little Superstars: 7-Day Habits & EF Pack",
    subtitleTh: "ฝึกนิสัยดี 7 วัน + ทักษะสมอง EF (12 หน้า US Letter)",
    subtitleEn: "7-Day Healthy Habits & Executive Function (12 Pages US Letter)",
    ageRange: "Ages 3–7",
    coverSrc: "/images/edu-en/vol1.webp",
    accentBg: "bg-amber-50",
    accentBorder: "border-amber-200",
    accentText: "text-amber-800",
  },
  {
    vol: 2,
    sku: "EDU-EN-SEL12",
    title: "Calm Down & Big Feelings SEL Toolkit",
    subtitleTh: "จัดการอารมณ์ใหญ่ + เทคนิคหายใจสงบใจ SEL (12 หน้า)",
    subtitleEn: "Emotional Regulation & Coping Strategies SEL Toolkit (12 Pages)",
    ageRange: "Ages 3–7",
    coverSrc: "/images/edu-en/vol2.webp",
    accentBg: "bg-rose-50",
    accentBorder: "border-rose-200",
    accentText: "text-rose-800",
  },
  {
    vol: 3,
    sku: "EDU-EN-PHONICS12",
    title: "Phonics & Sight Words Adventure Pack",
    subtitleTh: "โฟนิกส์ CVC + คำศัพท์พื้นฐาน Sight Words (12 หน้า)",
    subtitleEn: "Short Vowels, CVC Blending & Sight Words Fun (12 Pages)",
    ageRange: "Ages 4–7",
    coverSrc: "/images/edu-en/vol3.webp",
    accentBg: "bg-sky-50",
    accentBorder: "border-sky-200",
    accentText: "text-sky-800",
  },
  {
    vol: 4,
    sku: "EDU-EN-ROUTINE12",
    title: "Daily Routine & Chore Chart Superstars",
    subtitleTh: "ตารางกิจวัตรเช้า-เย็น + เช็กลิสต์งานบ้านเด็ก (12 หน้า)",
    subtitleEn: "Visual Morning/Bedtime Schedules & Reward Charts (12 Pages)",
    ageRange: "Ages 3–7",
    coverSrc: "/images/edu-en/vol4.webp",
    accentBg: "bg-emerald-50",
    accentBorder: "border-emerald-200",
    accentText: "text-emerald-800",
  },
  {
    vol: 5,
    sku: "EDU-EN-MATH12",
    title: "Kids Math & Number Sense Adventure",
    subtitleTh: "นับเลข 1–20 + Ten Frames + บวกลบพื้นฐาน (12 หน้า)",
    subtitleEn: "Number Sense 1–20, Ten Frames & Early Addition (12 Pages)",
    ageRange: "Ages 4–7",
    coverSrc: "/images/edu-en/vol5.webp",
    accentBg: "bg-violet-50",
    accentBorder: "border-violet-200",
    accentText: "text-violet-800",
  },
  {
    vol: 6,
    sku: "EDU-EN-MINDSET12",
    title: "Growth Mindset & Kindness Journal",
    subtitleTh: "สมุดบันทึกพลังบวก Power of Yet & ความเมตตา (12 หน้า)",
    subtitleEn: "Power of Yet Posters, Gratitude & Kindness Prompts (12 Pages)",
    ageRange: "Ages 4–8",
    coverSrc: "/images/edu-en/vol6.webp",
    accentBg: "bg-pink-50",
    accentBorder: "border-pink-200",
    accentText: "text-pink-800",
  },
];

function buildLineEnOrderUrl(msg: string): string {
  return `https://line.me/R/oaMessage/@deu6776s/?${encodeURIComponent(msg)}`;
}

export function EduEnCollectionShowcase() {
  const { lang, t } = useSiteLang();

  const bundleMsg =
    lang === "en"
      ? "Hello Teacher Aon! I would like to order the Edu-Verse EN 6-Pack Complete Collection [EDU-EN-6PACK] (Vol.1-6, 72 Pages, 690 THB / $24.99). Please send the PromptPay QR / payment details."
      : "สวัสดีครับครูอ้น สนใจสั่งซื้อชุด Edu-Verse EN 6-Pack Complete Collection [EDU-EN-6PACK] (ครบ 6 เล่ม Vol.1-6 รวม 72 หน้า ราคา 690 บาท) ขอรับ QR พร้อมเพย์เพื่อโอนชำระครับ";

  return (
    <section
      id="en-collection"
      className="rounded-3xl border-2 border-sky-200/90 bg-gradient-to-br from-[#F0F9FF] via-white to-[#FFFDF7] p-5 sm:p-8 shadow-md space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-300 bg-sky-50 px-3 py-1 text-xs font-extrabold text-sky-900">
            <Globe2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <span>
              {t(
                "🌍 NEW! International English Collection • ครบ 6 เล่ม (72 หน้า US Letter)",
                "🌍 NEW! International English Collection • 6-Pack Complete Series (72 Pages)"
              )}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] tracking-tight">
            {t(
              "ชุดใบงานภาษาอังกฤษล้วน Edu-Verse EN (Vol.1–6) สำหรับบ้านสองภาษา & โรงเรียน EP",
              "AiAon Edu-Verse EN — 6-Pack Complete Printable Collection (Vol.1–6)"
            )}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t(
              "ออกแบบมาตรฐานอินเตอร์ (US Letter 8.5×11 นิ้ว • 12 หน้า/เล่ม) ครบ 6 ทักษะสำคัญ: นิสัย EF, อารมณ์ SEL, โฟนิกส์, กิจวัตร, คณิตศาสตร์ และ Growth Mindset โหลด PDF ชัดกริบปริ้นท์ซ้ำได้ตลอดชีพ!",
              "Teacher-crafted US Letter (8.5×11 in) printable packs covering Habits & EF, SEL Feelings, Phonics, Daily Routines, Early Math, and Growth Mindset. Instant high-res PDF download for lifetime family & classroom use."
            )}
          </p>
        </div>

        {/* 6-Pack Mega Bundle CTA */}
        <div className="shrink-0 rounded-2xl border-2 border-sky-400 bg-white p-4 shadow-sm flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-stretch justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-sky-700 bg-sky-50 border border-sky-200 rounded-full px-2.5 py-0.5">
              <Sparkles className="w-3 h-3" />
              <span>{t("ประหยัด 204 ฿ • เหมาครบ 6 เล่ม!", "Save 30% • All 6 Volumes (72 Pages)")}</span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-sky-700">
                {t("690 ฿", "$24.99")}
              </span>
              <span className="text-xs text-slate-400 line-through">
                {t("894 ฿", "$35.94")}
              </span>
            </div>
          </div>
          <a
            href={buildLineEnOrderUrl(bundleMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors whitespace-nowrap"
          >
            <FaLine className="w-4 h-4 shrink-0" />
            <span>{t("เหมาครบ 6 เล่ม (690 ฿)", "Order 6-Pack Bundle ($24.99)")}</span>
          </a>
        </div>
      </div>

      {/* 6 Volume Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {EDU_EN_PACKS.map((pack) => {
          const singleMsg =
            lang === "en"
              ? `Hello Teacher Aon! I would like to order Edu-Verse EN Vol.${pack.vol} - ${pack.title} [${pack.sku}] (12 Pages, 149 THB / $5.99). Please send payment details.`
              : `สวัสดีครับครูอ้น สนใจสั่งซื้อ Edu-Verse EN Vol.${pack.vol} — ${pack.title} [${pack.sku}] (12 หน้า ราคา 149 บาท) ขอรับ QR พร้อมเพย์เพื่อโอนชำระครับ`;

          return (
            <div
              key={pack.sku}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className={`relative p-3 ${pack.accentBg} border-b ${pack.accentBorder}`}>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full bg-white/90 border ${pack.accentBorder} px-2.5 py-0.5 text-[11px] font-extrabold ${pack.accentText}`}
                    >
                      Vol.{pack.vol} • {pack.ageRange}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-slate-500">
                      {pack.sku}
                    </span>
                  </div>
                  <div className="aspect-[4/5] w-full max-w-[200px] mx-auto rounded-xl overflow-hidden border border-white shadow-sm bg-white">
                    <img
                      src={pack.coverSrc}
                      alt={`Edu-Verse EN Vol.${pack.vol} ${pack.title}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <h3 className="text-base font-extrabold text-[#1E293B] leading-snug">
                    {pack.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {t(pack.subtitleTh, pack.subtitleEn)}
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-[11px] font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-sky-600" />
                      12 Pages PDF
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Instant Delivery
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-extrabold text-[#1E293B]">
                    {t("149 ฿", "$5.99")}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {t("/ เล่ม", "/ pack")}
                  </span>
                </div>
                <a
                  href={buildLineEnOrderUrl(singleMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors whitespace-nowrap"
                >
                  <FaLine className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("สั่งซื้อทาง LINE", "Order via LINE")}</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
