import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Cpu, PawPrint, Trophy } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { VirtualMallClient } from "@/components/mall/VirtualMallClient";

export const metadata: Metadata = {
  title: {
    absolute: "AiAon 3D Virtual Flagship Mall — เดินชมห้างดิจิทัล 4 เสาหลัก | AiAon Tech",
  },
  description:
    "สัมผัสประสบการณ์เดินชมห้างดิจิทัล 3 มิติของ AiAon Tech ครบ 4 เสาหลัก: ระบบโรงเรียน Google Apps Script, สนามซ้อมสอบออนไลน์ 11 สนาม, คลัง E-Book ว.PA และสื่อปฐมวัย Edu-Verse โหลดไวแบบ Lazy-Load คู่ขนานหน้าร้าน 2D",
  alternates: {
    canonical: "/mall",
  },
  openGraph: {
    title: "AiAon 3D Virtual Flagship Mall — เดินชมห้างดิจิทัล 4 เสาหลัก | AiAon Tech",
    description:
      "เดินชมห้าง 3 มิติ ครบ 4 เสาหลักของ AiAon Tech: Tech Lab ระบบโรงเรียน, Exam Arena 11 สนาม, Editorial Library E-Book ครู และ Cat Café Edu-Verse คลิกสินค้าบนชั้นวางเพื่อสั่งซื้อได้ทันที",
    url: "https://www.aiaon.tech/mall",
    siteName: "AiAon Tech",
    locale: "th_TH",
    type: "website",
    images: [
      {
        url: "/mall/og-mall-3d.png",
        width: 1200,
        height: 630,
        alt: "AiAon 3D Virtual Flagship Mall — ห้างดิจิทัล 3 มิติ 4 เสาหลัก",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AiAon 3D Virtual Flagship Mall — เดินชมห้างดิจิทัล 4 เสาหลัก | AiAon Tech",
    description:
      "เดินชมห้าง 3 มิติ Interactive WebGL ครบ 4 โซนหลักของ AiAon Tech โดยครูอ้น จิรวัฒน์ เดชเส้ง",
    images: ["/mall/og-mall-3d.png"],
  },
};

const MALL_JSONLD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.aiaon.tech/mall#webpage",
      url: "https://www.aiaon.tech/mall",
      name: "AiAon 3D Virtual Flagship Mall — เดินชมห้างดิจิทัล 4 เสาหลัก",
      description:
        "ห้างดิจิทัล 3 มิติแบบ Lazy-Loaded Interactive WebGL รวมสินค้าและนวัตกรรมครบ 4 เสาหลักของ AiAon Tech",
      inLanguage: "th-TH",
      isPartOf: { "@id": "https://www.aiaon.tech/#website" },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: "https://www.aiaon.tech/mall/og-mall-3d.png",
      },
    },
    {
      "@type": "ItemList",
      "@id": "https://www.aiaon.tech/mall#zones",
      name: "4 โซนหลักใน AiAon 3D Virtual Flagship Mall",
      numberOfItems: 4,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "โซน 1: Tech Lab & School Systems — คลังระบบโรงเรียน Google Apps Script & AI OS",
          url: "https://www.aiaon.tech/systems",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "โซน 2: Exam Arena Stadium — สนามซ้อมสอบออนไลน์ฟรี 11 สนาม & ชีตสรุปลายมือ",
          url: "https://www.aiaon.tech/arenas",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "โซน 3: Warm Editorial Library — คลัง E-Book ครู ว.PA และสื่อดิจิทัล",
          url: "https://www.aiaon.tech/ebooks",
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "โซน 4: Edu-Verse Cat Café & Music — สื่อปฐมวัยแก๊ง 6 แมว เพลงเด็ก และสติกเกอร์ LINE",
          url: "https://www.aiaon.tech/edu",
        },
      ],
    },
  ],
};

const ZONES_2D = [
  {
    id: "zone1",
    badge: "โซน 1 • Tech Lab",
    title: "คลังระบบโรงเรียน GAS & AI OS",
    description:
      "รวมระบบเช็คชื่อ QR, แจ้งซ่อม Telegram, ห้องสอบกันโกง OMR และเครื่องมือ AI ซื้อขาดไม่มีรายเดือน",
    href: "/systems",
    cta: "เข้าหน้าร้านโซน Tech Lab",
    icon: Cpu,
    accent: "from-blue-600 to-indigo-600",
    pill: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    id: "zone2",
    badge: "โซน 2 • Exam Arena",
    title: "สนามซ้อมสอบออนไลน์ 11 สนาม",
    description:
      "ซ้อมข้อสอบจริงฟรี ก.พ., ครูผู้ช่วย, นายสิบตำรวจ, ท้องถิ่น, TGAT, ม.1/ม.4 พร้อมเฉลย 4 มิติและชีตสรุปลายมือ",
    href: "/arenas",
    cta: "เข้าสนามซ้อมสอบ 2D",
    icon: Trophy,
    accent: "from-amber-500 to-orange-600",
    pill: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    id: "zone3",
    badge: "โซน 3 • Editorial Library",
    title: "ห้องสมุด E-Book ครู & คัมภีร์ ว.PA",
    description:
      "รวม E-Book ว.PA Mastery, 100 คำสั่ง AI ครู, วิจัยในชั้นเรียน 5 บท และคู่มือจัดซื้อสื่อ สพฐ. โหลดอ่านได้ทันที",
    href: "/ebooks",
    cta: "เข้าห้องสมุด E-Book",
    icon: BookOpen,
    accent: "from-amber-800 to-orange-900",
    pill: "bg-orange-50 text-amber-900 border-orange-200",
  },
  {
    id: "zone4",
    badge: "โซน 4 • Cat Café & Music",
    title: "สื่อปฐมวัย Edu-Verse แก๊ง 6 แมว",
    description:
      "นิทานฝึกสมอง EF กิจกรรมแก้ลูกติดจอ เพลงเด็กท่าทาง และสติกเกอร์ LINE 3D คาแรกเตอร์สดใส",
    href: "/edu",
    cta: "เข้าโซน Edu-Verse",
    icon: PawPrint,
    accent: "from-teal-600 to-emerald-600",
    pill: "bg-teal-50 text-teal-800 border-teal-200",
  },
];

export default function VirtualMallPage() {
  return (
    <main data-theme="studio" className="min-h-screen bg-[#FAF8F5] text-[#1C1917] dark:bg-slate-950 dark:text-slate-100">
      <div className="chameleon-ribbon" aria-hidden="true" />
      <JsonLd data={MALL_JSONLD} />

      <VirtualMallClient />

      {/* 2D Flagship Directory (SEO-Friendly + Fast Mobile Alternative) */}
      <section className="mx-auto max-w-7xl px-4 pt-4 pb-16 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              2D Fast Directory • 4 เสาหลัก AiAon Tech
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              เลือกเข้าชมหน้าร้าน 2D แยกตามโซนได้ทันที
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            โหลดไว ประหยัดเน็ตมือถือ ครบทุกหมวดหมู่เหมือนเดินในห้าง 3 มิติ
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ZONES_2D.map((zone) => {
            const Icon = zone.icon;
            return (
              <Link
                key={zone.id}
                href={zone.href}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${zone.pill}`}
                    >
                      {zone.badge}
                    </span>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${zone.accent} text-white shadow-sm`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                    {zone.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {zone.description}
                  </p>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  <span>{zone.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
