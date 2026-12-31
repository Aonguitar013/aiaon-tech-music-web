"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  Gift,
  Share2,
  Sparkles,
  X,
} from "lucide-react";

export interface FreeDeepResearchBook {
  sku: string;
  vol: string;
  title: string;
  subtitle: string;
  trackLabel: string;
  pages: number;
  fileSize: string;
  regularValue: number;
  coverImage: string;
  pdfUrl: string;
  pdfFilename: string;
  accentClass: string;
  badgeClass: string;
  highlights: string[];
  nextStepLabel: string;
  nextStepHref: string;
}

export const FREE_DEEP_RESEARCH_BOOKS_2570: FreeDeepResearchBook[] = [
  {
    sku: "EB-DR2570-01",
    vol: "เล่ม 1/5",
    title: "คัมภีร์ 6 กฎหมายสอบเปลี่ยนใหม่ & ปฏิทิน 5 สนาม ปี 2570",
    subtitle: "อัปเดตประกาศทางการล่าสุด กันพลาดจุดหลอกตำราเก่าก่อนเข้าห้องสอบ",
    trackLabel: "สายสอบราชการ (5 สนาม)",
    pages: 12,
    fileSize: "1.25 MB",
    regularValue: 99,
    coverImage: "/images/ebooks/deep-research/EB-DR2570-01_cover.jpg",
    pdfUrl:
      "/downloads/ebooks/EBOOK_2570_6LawChanges_5CivilServiceExams_Radar_12Pages.pdf",
    pdfFilename:
      "AiAon_2570_6LawChanges_5CivilServiceExams_Radar_12Pages.pdf",
    accentClass: "border-blue-200 hover:border-blue-400",
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
    highlights: [
      "สรุปครบ 6 กฎหมายเปลี่ยนใหม่ 2569–2570 (กม.ท้องถิ่น 4 ฉบับ, ปรับเป็นพินัย, ยกเลิกสอบวิชาเอกตั๋วครู)",
      "ปฏิทินสอบจริง 5 สนามหลัก (ก.พ., ครูผู้ช่วย, ท้องถิ่น, นสต., รอง ผอ./ผอ.)",
      "Top 10 จุดหลอกออกซ้ำ + โพยทบทวน 5 นาทีสุดท้ายก่อนเข้าห้องสอบ",
    ],
    nextStepLabel: "ซ้อมข้อสอบฟรี 11 สนาม",
    nextStepHref: "/arenas",
  },
  {
    sku: "EB-DR2570-02",
    vol: "เล่ม 2/5",
    title: "คู่มือจัดซื้อสื่อ & ระบบดิจิทัลโรงเรียน สพฐ. ถูกระเบียบ 100%",
    subtitle: "ครบ 3 เพดานพัสดุ + ร่างบันทึกข้อความข้อ 22 + Mini-TOR พร้อมยื่น ผอ.",
    trackLabel: "สายครู & พัสดุโรงเรียน B2B",
    pages: 12,
    fileSize: "1.07 MB",
    regularValue: 129,
    coverImage: "/images/ebooks/deep-research/EB-DR2570-02_cover.jpg",
    pdfUrl:
      "/downloads/ebooks/EBOOK_2570_OBEC_School_Digital_Procurement_Guide_12Pages.pdf",
    pdfFilename:
      "AiAon_2570_OBEC_School_Digital_Procurement_Guide_12Pages.pdf",
    accentClass: "border-amber-200 hover:border-amber-400",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-200",
    highlights: [
      "เจาะ 3 เพดานกฎหมาย สพฐ. (<5,000฿ ยกเว้น e-GP / <10,000฿ ไม่หัก 1% / ≤20,000฿ ค่าวัสดุ)",
      "ชุด 6 เอกสารมาตรฐาน + ตัวอย่างร่างบันทึกข้อความข้อ 22 และ Mini-TOR 1 หน้า",
      "แนวทางคุ้มครองข้อมูล PDPA นักเรียน + เช็กลิสต์ปิดงานพัสดุใน 1 วัน",
    ],
    nextStepLabel: "ดูชุดเบิกงบโรงเรียน",
    nextStepHref: "/systems#b2b-school-kit",
  },
  {
    sku: "EB-DR2570-03",
    vol: "เล่ม 3/5",
    title: "คัมภีร์ Solo Creator ยุค AI & Weekly Flywheel OS",
    subtitle: "ถอดรหัส 20 ครีเอเตอร์ตัวจริง สู่ระบบปั้นแบรนด์-ปิดยอดด้วยเวลา 5.5 ชม./สัปดาห์",
    trackLabel: "สาย Solo Creator & AI OS",
    pages: 14,
    fileSize: "1.52 MB",
    regularValue: 199,
    coverImage: "/images/ebooks/deep-research/EB-DR2570-03_cover.jpg",
    pdfUrl:
      "/downloads/ebooks/EBOOK_2570_SoloCreator_AI_Compounding_Playbook_14Pages.pdf",
    pdfFilename:
      "AiAon_2570_SoloCreator_AI_Compounding_Playbook_14Pages.pdf",
    accentClass: "border-violet-200 hover:border-violet-400",
    badgeClass: "bg-violet-50 text-violet-800 border-violet-200",
    highlights: [
      "ถอดรหัส 20 ครีเอเตอร์ตัวจริง + สูตรคอนเทนต์ 40:35:25 และ Product-Led Growth",
      "จิตวิทยาปิดยอด 12 ข้อโต้แย้ง + สูตร Zero-Ban Seeding ในกลุ่มเฉพาะทาง",
      "ตารางทำงาน Weekly Flywheel OS + สูตรยิงแอดใจเย็นวันละ 50–150฿",
    ],
    nextStepLabel: "ดูคลังระบบ AI & Automation",
    nextStepHref: "/systems",
  },
  {
    sku: "EB-DR2570-04",
    vol: "เล่ม 4/5",
    title: "สูตรคลิปสั้น EdTech & ปิดยอด LINE OA ปี 2570",
    subtitle: "10 Hook หยุดนิ้วใน 3 วิ + แผน Broadcast 7 วัน + รับมือกติกา Reply API ก.พ. 70",
    trackLabel: "สายคอนเทนต์ & LINE OA",
    pages: 12,
    fileSize: "1.39 MB",
    regularValue: 149,
    coverImage: "/images/ebooks/deep-research/EB-DR2570-04_cover.jpg",
    pdfUrl:
      "/downloads/ebooks/EBOOK_2570_ShortVideo_And_LINE_OA_Sales_Playbook_12Pages.pdf",
    pdfFilename:
      "AiAon_2570_ShortVideo_And_LINE_OA_Sales_Playbook_12Pages.pdf",
    accentClass: "border-emerald-200 hover:border-emerald-400",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    highlights: [
      "10 Hook 3 วินาทีแรก + 5 Format คลิปสั้นสายครู/EdTech ที่ถ่ายจบได้ใน 15 นาที",
      "สูตรออกแบบ Rich Menu 6 ช่อง + ติด 10 Tags + แผน Broadcast 7 วันเพิ่มยอด +64%",
      "วิธีรับมือโควตา LINE Reply API ก.พ. 2570 และข้อควรระวัง PDPA",
    ],
    nextStepLabel: "ดูระบบบอท LINE OA",
    nextStepHref: "/systems",
  },
  {
    sku: "EB-DR2570-05",
    vol: "เล่ม 5/5",
    title: "คู่มือส่งออกสื่อเด็กไทยสู่ตลาดโลก (TPT · Gumroad · KDP)",
    subtitle: "แผน 90 วันสร้างรายได้ USD จากสื่อปฐมวัย นิทาน ใบงาน และ YouTube ปลอด COPPA",
    trackLabel: "สายสื่อเด็ก & รายได้ USD",
    pages: 12,
    fileSize: "1.43 MB",
    regularValue: 199,
    coverImage: "/images/ebooks/deep-research/EB-DR2570-05_cover.jpg",
    pdfUrl:
      "/downloads/ebooks/EBOOK_2570_Global_Export_TPT_Gumroad_KDP_Playbook_12Pages.pdf",
    pdfFilename:
      "AiAon_2570_Global_Export_TPT_Gumroad_KDP_Playbook_12Pages.pdf",
    accentClass: "border-rose-200 hover:border-rose-400",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    highlights: [
      "20 คีย์เวิร์ดทำเงินบน TPT + การผูกมาตรฐานสากล ELOF / CASEL / CCSS",
      "สูตรทำสมุด Amazon KDP 84–108 หน้า ($9.99) + 7 Backend Keywords + Gumroad 4-Email",
      "เทคนิคแยก 2 ช่อง YouTube รอดกฎ COPPA 2026 + Roadmap ลงมือจริง 90 วัน",
    ],
    nextStepLabel: "ชมสื่อเด็ก Edu-Verse",
    nextStepHref: "/edu",
  },
];

export function DeepResearchFreeLibrarySection() {
  const [previewBook, setPreviewBook] = useState<FreeDeepResearchBook | null>(
    null
  );

  const totalValue = FREE_DEEP_RESEARCH_BOOKS_2570.reduce(
    (sum, b) => sum + b.regularValue,
    0
  );

  const getLineShareUrl = (book: FreeDeepResearchBook) => {
    const shareText = `🎁 แจกฟรี 0฿! E-Book "${book.title}" (${book.pages} หน้า A4) จากครูอ้น AiAon Tech โหลด PDF ได้เลยไม่ต้องกรอกฟอร์ม:\nhttps://www.aiaon.tech/ebooks#free-deep-research-2570`;
    return `https://line.me/R/share?text=${encodeURIComponent(shareText)}`;
  };

  return (
    <section
      id="free-deep-research-2570"
      className="px-4 sm:px-6 lg:px-8 max-w-[1240px] mx-auto mb-14 scroll-mt-24"
    >
      <div className="rounded-[28px] bg-gradient-to-b from-[#FFFDF7] to-white border-2 border-emerald-200 shadow-[0_10px_28px_rgba(16,185,129,0.08)] p-5 sm:p-8 lg:p-10 overflow-hidden">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 pb-6 border-b border-emerald-100">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-extrabold tracking-wide shadow-2xs">
                <Gift className="w-3.5 h-3.5" />
                <span>ของขวัญปีใหม่ 2570 • แจกฟรี 0฿ ครบทั้ง 5 เล่ม!</span>
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FEF9EF] border border-[#FDE68A] text-[#92400E] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Deep Research Series • 62 หน้า A4</span>
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight mb-2">
              ชุด 5 คัมภีร์ Deep Research ปี 2570{" "}
              <span className="text-emerald-700">โหลด PDF ฟรี 1 คลิก</span>
            </h2>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              ครูอ้นสังเคราะห์จากคลังวิจัยเชิงลึก 11 ฉบับ จัดหน้า A4 พิมพ์อ่านง่าย{" "}
              <span className="font-bold text-[#0F172A]">
                มูลค่ารวม ฿{totalValue} — ปล่อยฟรี 0฿ ไม่มีเงื่อนไข ไม่ต้องกรอกฟอร์ม
              </span>{" "}
              เก็บไว้อ่านเองหรือกดส่งต่อให้เพื่อนครูได้เลยครับ
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
              <div className="text-[11px] font-bold text-emerald-700">
                มูลค่ารวม 5 เล่ม
              </div>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-xs text-[#64748B] line-through">
                  ฿{totalValue}
                </span>
                <span className="text-xl font-black text-emerald-700">
                  ฟรี ฿0
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 5-Book Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FREE_DEEP_RESEARCH_BOOKS_2570.map((book) => (
            <article
              key={book.sku}
              className={`rounded-2xl bg-white border ${book.accentClass} shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden`}
            >
              {/* Top Cover + Meta Strip */}
              <div className="p-4 sm:p-5 flex flex-col gap-4 flex-1">
                <div className="flex gap-4 items-start">
                  {/* Clickable Real Cover */}
                  <button
                    type="button"
                    onClick={() => setPreviewBook(book)}
                    className="group relative w-24 sm:w-28 aspect-[210/297] shrink-0 rounded-xl overflow-hidden border border-[#E2E8F0] shadow-xs bg-[#FAF8F5] cursor-pointer"
                    aria-label={`ขยายดูปก ${book.title}`}
                  >
                    <img
                      src={book.coverImage}
                      alt={`ปก ${book.title}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold shadow-xs">
                      ฟรี 0฿
                    </span>
                  </button>

                  {/* Right Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${book.badgeClass}`}
                      >
                        {book.vol} • {book.trackLabel}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug mb-1.5">
                      {book.title}
                    </h3>

                    <p className="text-xs text-[#64748B] leading-relaxed mb-2">
                      {book.subtitle}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="text-[#475569]">
                        📄 {book.pages} หน้า A4 ({book.fileSize})
                      </span>
                      <span className="text-[#94A3B8] line-through">
                        ฿{book.regularValue}
                      </span>
                      <span className="text-emerald-700 font-black">
                        แจกฟรี ฿0
                      </span>
                    </div>
                  </div>
                </div>

                {/* Highlights */}
                <ul className="space-y-1.5 pt-3 border-t border-[#F1F5F9]">
                  {book.highlights.map((hl, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-[#334155] leading-relaxed"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Footer */}
              <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <a
                    href={book.pdfUrl}
                    download={book.pdfFilename}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold transition shadow-xs"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>โหลด PDF ฟรี (0฿)</span>
                  </a>
                  <a
                    href={book.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#F1ECE4] text-[#0F172A] border border-[#E2E8F0] text-xs font-bold transition"
                    title="เปิดอ่าน PDF ในแท็บใหม่"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>อ่านเลย</span>
                  </a>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <a
                    href={getLineShareUrl(book)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#059669] hover:text-[#047857] transition"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>ส่งต่อให้เพื่อนทาง LINE</span>
                  </a>
                  <Link
                    href={book.nextStepHref}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#475569] hover:text-[#0F172A] transition"
                  >
                    <span>{book.nextStepLabel}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </article>
          ))}

          {/* 6th Card: New Year Gift Bridge Card */}
          <div className="rounded-2xl bg-[#FEF9EF] border border-[#FDE68A] p-5 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#FDE68A] text-[#92400E] text-[11px] font-extrabold mb-3">
                <BookOpen className="w-3.5 h-3.5 text-[#D97706]" />
                <span>BONUS ของขวัญปีใหม่ 2570</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug mb-2">
                ได้คัมภีร์ฟรีครบ 5 เล่มแล้ว อยากรับระบบโรงเรียนฟรี 0฿ อีกไหมครับ?
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mb-4">
                ครูอ้นเปิดแจกฟรีของขวัญปีใหม่ 2570 เพิ่มอีก 1 ชิ้น:{" "}
                <span className="font-bold text-[#0F172A]">
                  ระบบห้องสอบออนไลน์กันโกง | Exam Lock (SCH-EXAMLOCK-01)
                </span>{" "}
                ห้องสอบออนไลน์ 2B ป้องกันนักเรียนสลับหน้าจอ พร้อมโค้ดติดตั้งเองฟรี 0฿!
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Link
                href="/systems/SCH-EXAMLOCK-01"
                className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-extrabold transition"
              >
                <Gift className="w-4 h-4 text-amber-400" />
                <span>รับระบบห้องสอบ Exam Lock ฟรี 0฿</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/arenas"
                className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-white hover:bg-[#FAF8F5] text-[#0F172A] border border-[#E2E8F0] text-xs font-bold transition"
              >
                <span>ทดลองซ้อมข้อสอบ 11 สนามฟรี 15 ข้อ/วัน</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Cover Preview Lightbox Modal */}
      {previewBook && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewBook(null)}
        >
          <div
            className="relative max-w-md w-full bg-white rounded-3xl p-4 sm:p-5 shadow-2xl border border-[#E2E8F0]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewBook(null)}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FAF8F5] hover:bg-[#F1ECE4] text-[#0F172A] flex items-center justify-center border border-[#E2E8F0] cursor-pointer"
              aria-label="ปิดหน้าต่างพรีวิว"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="aspect-[210/297] w-full max-h-[68vh] rounded-2xl overflow-hidden border border-[#E2E8F0] mb-4 bg-[#FAF8F5]">
              <img
                src={previewBook.coverImage}
                alt={`ปก ${previewBook.title}`}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="text-sm font-extrabold text-[#0F172A] mb-3 leading-snug">
              {previewBook.title}
            </div>
            <a
              href={previewBook.pdfUrl}
              download={previewBook.pdfFilename}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold transition"
            >
              <Download className="w-4 h-4" />
              <span>ดาวน์โหลด PDF ฟรี ({previewBook.pages} หน้า • 0฿)</span>
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
