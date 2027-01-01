import React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  ShieldCheck,
  FileCheck2,
  HeartHandshake,
  Sparkles,
  PlayCircle,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";

export type TrustVariant = "systems" | "ai-services" | "edu" | "arenas" | "ebooks";

interface ThaiTrustStripProps {
  variant: TrustVariant;
  className?: string;
}

const YOUTUBE_CHANNELS = [
  { handle: "@aiaontech", label: "AiAon Tech", href: "https://www.youtube.com/@aiaontech" },
  { handle: "@aiaonedu", label: "AiAon Edu", href: "https://www.youtube.com/@aiaonedu" },
  { handle: "@aiaonstudio", label: "AiAon Studio", href: "https://www.youtube.com/@aiaonstudio" },
  { handle: "@aiaonarena", label: "AiAon Arena", href: "https://www.youtube.com/@aiaonarena" },
] as const;

const VARIANT_CONFIG: Record<
  TrustVariant,
  {
    surfaceCls: string;
    borderCls: string;
    badgeBgCls: string;
    badgeTextCls: string;
    accentTextCls: string;
    pillCls: string;
    riskBadges: Array<{ title: string; detail: string }>;
  }
> = {
  systems: {
    surfaceCls: "bg-[#EFF6FF]/70",
    borderCls: "border-blue-200/90",
    badgeBgCls: "bg-[#1E40AF]",
    badgeTextCls: "text-white",
    accentTextCls: "text-[#1E40AF]",
    pillCls: "bg-white border-blue-200 text-[#1E40AF]",
    riskBadges: [
      {
        title: "ข้อมูลอยู่ใน Google Drive โรงเรียน 100% (PDPA)",
        detail: "ไม่มีเซิร์ฟเวอร์ภายนอกดึงข้อมูลนักเรียน ครูคุมสิทธิ์ได้เองทั้งหมด",
      },
      {
        title: "เบิกงบ ≤ 5,000฿ ไม่ต้องลง e-GP",
        detail: "จัดซื้อวิธีเฉพาะเจาะจง (ข้อ 22) พร้อมชุดใบเสนอราคาและ TOR ย่อ 1 หน้า",
      },
      {
        title: "ซื้อขาดไม่มีรายเดือน · รับไฟล์ไวใน 1–3 วิ",
        detail: "ตรวจสลิปอัตโนมัติและมีครูอ้นดูแลหลังการขายทาง LINE @deu6776s",
      },
    ],
  },
  "ai-services": {
    surfaceCls: "bg-[#EFF6FF]/70",
    borderCls: "border-blue-200/90",
    badgeBgCls: "bg-[#1E40AF]",
    badgeTextCls: "text-white",
    accentTextCls: "text-[#1E40AF]",
    pillCls: "bg-white border-blue-200 text-[#1E40AF]",
    riskBadges: [
      {
        title: "ข้อมูลอยู่ใน Google Drive โรงเรียน 100% (PDPA)",
        detail: "ลบไฟล์ชั่วคราวทันทีหลังประมวลผล (Zero-Retention) ปลอดภัยตาม PDPA",
      },
      {
        title: "เบิกงบ ≤ 5,000฿ ไม่ต้องลง e-GP",
        detail: "ออกเอกสารประกอบการเบิกจ่ายงบพัฒนาสื่อ/นวัตกรรมโรงเรียนได้ครบ",
      },
      {
        title: "คำนวณสถิติและเกณฑ์ ก.ค.ศ. เป๊ะ 100%",
        detail: "ใช้ Python คำนวณค่าสถิติจริง ไม่ให้ AI มั่วตัวเลข พร้อมคู่มือปรับแก้",
      },
    ],
  },
  edu: {
    surfaceCls: "bg-[#FEF3E2]/70",
    borderCls: "border-amber-200/90",
    badgeBgCls: "bg-[#B45309]",
    badgeTextCls: "text-white",
    accentTextCls: "text-[#9A3412]",
    pillCls: "bg-white border-amber-200 text-[#9A3412]",
    riskBadges: [
      {
        title: "สื่อไร้จอ 100% สอดคล้องแนวทางราชวิทยาลัยกุมารแพทย์",
        detail: "ลดเวลาหน้าจอ ชวนลูกวัย 3–7 ปีลงมือทำจริง ฝึกกล้ามเนื้อมัดเล็กและสมอง EF",
      },
      {
        title: "ไฟล์ PDF A4 คมชัด พิมพ์ซ้ำได้ตลอดชีพ",
        detail: "สั่งปริ้นต์ได้ทั้งสีและขาว-ดำ ไม่มีลายน้ำกวนใจ ใช้ได้ทั้งบ้านและห้องเรียน",
      },
      {
        title: "โอนปุ๊บ รับไฟล์ปั๊บใน 1–3 วินาที",
        detail: "ระบบ SlipOK ตรวจยอดอัตโนมัติ พร้อมครูอ้นช่วยดูแลทาง LINE @deu6776s",
      },
    ],
  },
  arenas: {
    surfaceCls: "bg-[#FFF7ED]/80",
    borderCls: "border-orange-200/90",
    badgeBgCls: "bg-[#C2410C]",
    badgeTextCls: "text-white",
    accentTextCls: "text-[#C2410C]",
    pillCls: "bg-white border-orange-200 text-[#C2410C]",
    riskBadges: [
      {
        title: "อัปเดตเกณฑ์สอบล่าสุด 2570",
        detail: "ตรงตามประกาศรับสมัครและกฎหมายฉบับปรับปรุงล่าสุด ครบทั้ง 11 สนามสอบ",
      },
      {
        title: "ทดลองซ้อมฟรี 15 ข้อ/วัน ทุกสนาม",
        detail: "กดลองทำข้อสอบเฉลย 4 มิติชี้จุดหลอกได้ทันที ไม่ต้องผูกบัตรเครดิต",
      },
      {
        title: "ปลดล็อก PRO อัตโนมัติใน 1–3 วิ",
        detail: "รองรับ PromptPay + ตรวจสลิปอัตโนมัติ พร้อมทีมครูอ้นช่วยแก้ปัญหาที่ LINE @deu6776s",
      },
    ],
  },
  ebooks: {
    surfaceCls: "bg-[#FEF3E2]/70",
    borderCls: "border-amber-200/90",
    badgeBgCls: "bg-[#B45309]",
    badgeTextCls: "text-white",
    accentTextCls: "text-[#9A3412]",
    pillCls: "bg-white border-amber-200 text-[#9A3412]",
    riskBadges: [
      {
        title: "อัปเดตเกณฑ์ ว.PA และกฎหมายล่าสุด 2570",
        detail: "เรียบเรียงจากประสบการณ์ปฏิบัติงานจริงในโรงเรียน สพฐ.",
      },
      {
        title: "ไฟล์ PDF อ่านชัดบนมือถือ iPad และพิมพ์ A4",
        detail: "รองรับ GoodNotes / Notability เปิดอ่านได้ตลอดชีพ ไม่มีวันหมดอายุ",
      },
      {
        title: "โอนปุ๊บ รับลิงก์ดาวน์โหลดทันที 24 ชม.",
        detail: "มีทีมครูอ้นดูแลหากลิงก์หายหรือต้องการคำแนะนำเพิ่มเติมที่ LINE @deu6776s",
      },
    ],
  },
};

export function ThaiTrustStrip({ variant, className = "" }: ThaiTrustStripProps) {
  const cfg = VARIANT_CONFIG[variant];

  return (
    <section
      aria-label="มาตรฐานความน่าเชื่อถือและการรับประกันโดยครูอ้น"
      className={`rounded-3xl border ${cfg.borderCls} ${cfg.surfaceCls} p-5 sm:p-7 shadow-2xs ${className}`}
    >
      {/* Top Row: Step 1 Identity + Step 2 Public Track Record (4 YouTube Channels) */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between border-b border-black/5 pb-5">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="relative shrink-0">
            <img
              src="/images/kru_aon_profile.webp"
              alt="ครูอ้น จิรวัฒน์ เดชเส้ง ครูดนตรีสากล โรงเรียนหาดใหญ่วิทยาลัย"
              width={56}
              height={56}
              loading="lazy"
              className="h-14 w-14 rounded-2xl object-cover object-top border-2 border-white shadow-sm bg-[#ECE9E2]"
            />
            <span
              className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full ${cfg.badgeBgCls} ${cfg.badgeTextCls} ring-2 ring-white`}
              aria-hidden="true"
            >
              <BadgeCheck className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold font-prompt ${cfg.badgeBgCls} ${cfg.badgeTextCls}`}
              >
                <ShieldCheck className="h-3 w-3" />
                <span>ยืนยันตัวตนผู้สร้างจริง 100%</span>
              </span>
              <Link
                href="/about"
                className={`text-xs font-semibold font-prompt underline-offset-2 hover:underline ${cfg.accentTextCls}`}
              >
                ดูประวัติและผลงาน →
              </Link>
            </div>
            <h2 className="mt-1.5 text-base sm:text-lg font-extrabold text-[#1C1917] leading-snug">
              พัฒนาและดูแลโดย ครูอ้น จิรวัฒน์ เดชเส้ง
            </h2>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              ครูดนตรีสากล ค.ศ.2 โรงเรียนหาดใหญ่วิทยาลัย • ผู้ก่อตั้ง AiAon Tech (มีตัวตนจริง ตรวจสอบได้ทุกช่องทาง)
            </p>
          </div>
        </div>

        {/* 4 YouTube Verification Channels */}
        <div className="flex flex-col gap-1.5 lg:items-end">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#57534E] font-prompt">
            <PlayCircle className="h-3.5 w-3.5 text-red-600" />
            <span>ช่องทางยืนยันผลงาน YouTube 4 ช่อง</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {YOUTUBE_CHANNELS.map((ch) => (
              <a
                key={ch.handle}
                href={ch.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-stone-200/90 bg-white px-2.5 py-1 text-xs font-semibold text-[#1C1917] transition-colors hover:border-red-300 hover:text-red-700"
              >
                <span>{ch.handle}</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Step 3–4 Category-Specific Risk Reversal Badges */}
      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {cfg.riskBadges.map((badge, index) => (
          <div
            key={index}
            className="flex items-start gap-2.5 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-2xs"
          >
            <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.accentTextCls}`} />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#1C1917] font-prompt leading-snug">
                {badge.title}
              </p>
              <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                {badge.detail}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Subtle Footer Assurance */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
        <div className="inline-flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <FileCheck2 className={`h-3.5 w-3.5 ${cfg.accentTextCls}`} />
            <span>พร้อมเพย์ชื่อบัญชีจริง: นายจิรวัฒน์ เดชเส้ง</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <HeartHandshake className={`h-3.5 w-3.5 ${cfg.accentTextCls}`} />
            <span>LINE OA ทางการ: @deu6776s</span>
          </span>
        </div>
        <Link
          href="/refund"
          className={`inline-flex items-center gap-1 font-semibold font-prompt hover:underline underline-offset-2 ${cfg.accentTextCls}`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>นโยบายการส่งมอบ &amp; การรับประกัน</span>
        </Link>
      </div>
    </section>
  );
}
