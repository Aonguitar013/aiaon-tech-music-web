import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Cpu,
  FileCode2,
  FileText,
  FolderArchive,
  GraduationCap,
  Layers,
  MessageCircle,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wrench,
  XCircle,
  Zap,
} from "lucide-react";
import {
  SYSTEMS_20_CATALOG,
  buildLineOrderUrl,
  getSystem20BySku,
} from "@/data/systems-20-catalog";
import {
  CATEGORY_VISUAL_DNA,
  PRO_ENGINE_ROI_MAP,
  getSystemHeroVisual,
} from "@/data/systems-20-visuals";
import { System20VisualGallery } from "@/components/catalog/System20VisualGallery";
import { JsonLd } from "@/components/seo/JsonLd";

export async function generateStaticParams() {
  return SYSTEMS_20_CATALOG.map((item) => ({ sku: item.sku }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sku: string }>;
}): Promise<Metadata> {
  const { sku } = await params;
  const item = getSystem20BySku(sku);
  if (!item) {
    return { title: "ไม่พบระบบที่ต้องการ" };
  }
  const hero = getSystemHeroVisual(item.sku);
  const canonicalUrl = `https://www.aiaon.tech/systems/${item.sku}`;
  return {
    title: `[${item.sku}] ${item.title}`,
    description: item.tagline,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: hero
      ? {
          title: `[${item.sku}] ${item.title} | AiAon Tech`,
          description: item.tagline,
          url: canonicalUrl,
          images: [{ url: hero.src, width: 1280, height: 800 }],
        }
      : undefined,
  };
}

function formatTHB(amount: number): string {
  return amount.toLocaleString("th-TH") + " ฿";
}

export default async function System20DetailPage({
  params,
}: {
  params: Promise<{ sku: string }>;
}) {
  const { sku } = await params;
  const item = getSystem20BySku(sku);
  if (!item) notFound();

  const dna = CATEGORY_VISUAL_DNA[item.group];
  const roiSpec = PRO_ENGINE_ROI_MAP[item.sku.toUpperCase()];
  const diyUrl = buildLineOrderUrl(item, "DIY");
  const vipUrl = buildLineOrderUrl(item, "VIP");
  const isFreeGift = item.diyPriceTHB === 0;
  const lineShareText = isFreeGift
    ? `🎁 ฝากของขวัญปีใหม่ 2570 ให้เพื่อนครูครับ! ครูอ้น รร.หาดใหญ่วิทยาลัย แจกฟรีระบบ "${item.title}" รันบน Google Sheets ฟรี 0฿ ไม่มีค่ารายเดือน กดรับซอร์สโค้ด+คู่มือ 2 นาทีได้เลยครับ: https://www.aiaon.tech/systems/${item.sku}?utm_source=line_share`
    : `ฝากระบบช่วยลดงานเอกสารครูของครูอ้น รร.หาดใหญ่วิทยาลัยครับ: "${item.title}" (ซื้อครั้งเดียวใช้ได้ตลอดชีพ ไม่มีค่ารายเดือน) ดูหน้าจอตัวอย่างจริงได้ที่: https://www.aiaon.tech/systems/${item.sku}?utm_source=line_share`;
  const lineShareUrl = `https://line.me/R/share?text=${encodeURIComponent(lineShareText)}`;
  const related = SYSTEMS_20_CATALOG.filter(
    (x) => x.sku !== item.sku && (x.group === item.group || x.wave === item.wave)
  ).slice(0, 3);

  const CategoryIcon =
    item.group === "school"
      ? GraduationCap
      : item.group === "ai-os"
      ? Bot
      : Cpu;

  const hero = getSystemHeroVisual(item.sku);
  const canonicalUrl = `https://www.aiaon.tech/systems/${item.sku}`;
  const systemJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "หน้าแรก",
            item: "https://www.aiaon.tech",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "คลังระบบโรงเรียน & AI OS",
            item: "https://www.aiaon.tech/systems",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `[${item.sku}] ${item.title}`,
            item: canonicalUrl,
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: `[${item.sku}] ${item.title}`,
        description: item.tagline,
        applicationCategory: "EducationalApplication",
        operatingSystem:
          item.group === "school"
            ? "Web Browser, Google Workspace (Google Sheets & Apps Script)"
            : "Web Browser, Windows, macOS, Cloud",
        url: canonicalUrl,
        image: hero ? `https://www.aiaon.tech${hero.src}` : "https://www.aiaon.tech/brand/og-main.jpg",
        author: { "@id": "https://www.aiaon.tech/#founder" },
        provider: { "@id": "https://www.aiaon.tech/#organization" },
        offers: {
          "@type": "Offer",
          price: item.diyPriceTHB,
          priceCurrency: "THB",
          availability: "https://schema.org/InStock",
          url: canonicalUrl,
        },
      },
    ],
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 font-prompt text-slate-900 sm:px-6 lg:px-8">
      <JsonLd data={systemJsonLd} />
      {/* Minimal Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
        <Link
          href="/systems"
          className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>คลัง 20 ระบบทั้งหมด</span>
        </Link>
        <span
          className={`rounded-full border px-3 py-1 font-mono text-xs font-bold ${dna.skuBadgeCls}`}
        >
          {item.sku}
        </span>
      </div>

      {/* HERO SECTION: Visual-First on Mobile (order-first), 2-Column Editorial on Desktop */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Visual Gallery: First on Mobile so buyer sees real product immediately! */}
        <div className="order-first lg:order-last lg:col-span-7">
          <System20VisualGallery
            sku={item.sku}
            title={item.title}
            group={item.group}
            groupLabel={item.groupLabel}
            highlights={item.highlights}
            fileCount={item.filesInZip.length}
          />
        </div>

        {/* Value Prop + Category-Tuned CTA */}
        <div className="order-last lg:order-first lg:col-span-5">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${dna.badgeCls}`}
          >
            <CategoryIcon className={`h-3.5 w-3.5 ${dna.badgeIconCls}`} />
            <span>{item.groupLabel}</span>
          </div>

          <h1 className="mt-3.5 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {item.title}
          </h1>

          <p className="mt-3.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            {item.tagline}
          </p>

          {/* Category-Specific 3-Point Trust Strip */}
          <div className="mt-5 flex flex-col gap-2 text-sm text-slate-700">
            {dna.trustPoints.map((pt, idx) => (
              <span key={idx} className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{pt}</span>
              </span>
            ))}
          </div>

          {/* Clean Price Summary + High-Converting CTA */}
          <div className="mt-7 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  ราคาแพ็กเกจ DIY (ซอร์สโค้ดเต็ม)
                </p>
                <p className="mt-0.5 text-3xl font-extrabold tracking-tight text-slate-900">
                  {formatTHB(item.diyPriceTHB)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-slate-500">
                  หรือ VIP ติดตั้งให้จบ
                </p>
                <p className="mt-0.5 text-lg font-bold text-amber-700">
                  {formatTHB(item.vipPriceTHB)}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={diyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-sm transition-all ${dna.primaryBtnCls}`}
              >
                <MessageCircle className={`h-4 w-4 ${dna.primaryBtnIconCls}`} />
                <span>{isFreeGift ? "รับของขวัญฟรี 0฿ ทาง LINE OA" : "สั่งซื้อผ่าน LINE OA"}</span>
              </a>
              <a
                href="#pricing"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
              >
                <span>เทียบ DIY vs VIP</span>
              </a>
            </div>

            {/* One-Click Dark Social LINE Share Trigger (Growth04) */}
            <a
              href={lineShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100/80"
            >
              <Share2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>ส่งต่อให้เพื่อนครูในกลุ่ม LINE (1 คลิก)</span>
            </a>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* CATEGORY-SPECIFIC SIGNATURE STRIP (Distinct Identity for 3 Tracks!) */}
      {/* =================================================================== */}

      {/* TRACK 1: SCHOOL — Institutional Trust & Budget Procurement Strip */}
      {item.group === "school" && (
        <section className="mt-12 rounded-3xl border border-blue-200/80 bg-gradient-to-r from-blue-50/80 via-white to-cyan-50/70 p-5 shadow-2xs sm:p-7">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xs">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  มาตรฐานงานโรงเรียน & หน่วยงานราชการ
                </p>
                <h2 className="mt-0.5 text-base font-extrabold text-slate-900 sm:text-lg">
                  รันฟรีบน Google Workspace ไม่มีรายเดือน • ออกใบเสร็จ/ใบเสนอราคาเบิกงบโรงเรียนได้
                </h2>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3 py-1.5 text-blue-800">
                <FileText className="h-3.5 w-3.5 text-blue-600" />
                ออกเอกสารเบิกงบได้
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-white px-3 py-1.5 text-cyan-800">
                <Smartphone className="h-3.5 w-3.5 text-cyan-600" />
                รองรับมือถือครู/นักเรียน
              </span>
            </div>
          </div>
        </section>
      )}

      {/* TRACK 2: AI OS — Before vs After Transformation Flow */}
      {item.group === "ai-os" && (
        <section className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
              <XCircle className="h-3.5 w-3.5" />
              <span>ก่อนใช้ระบบนี้ (Before)</span>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                <span>งาน โน้ต และเดดไลน์กระจัดกระจาย ต้องเปิดคอมไล่เช็กเองทุกเช้า</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                <span>เปิดแชต AI ใหม่หรือสลับเครื่องทีไร ต้องเล่าบริบทเดิมซ้ำทุกครั้ง</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                <span>เสียค่า SaaS รายเดือนหลายตัว ทั้งที่ใช้จริงแค่ฟีเจอร์หลักไม่กี่อย่าง</span>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-indigo-200/90 bg-gradient-to-br from-indigo-50/70 via-white to-teal-50/70 p-6 shadow-2xs">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-3 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3.5 w-3.5" />
              <span>หลังใช้ AI OS & Bots (After)</span>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-800">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>
                  <strong>AI ทำงานแทน 24 ชม.:</strong> สรุปตาราง แจ้งเตือน และตรวจงานส่งตรงเข้ามือถือ/Telegram อัตโนมัติ
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <span>
                  <strong>สั่งงาน 2 ทางจากมือถือ:</strong> แตะปุ่มหรือส่งเสียงพูด ข้อมูลวิ่งลง Sheets / Second Brain ใน 2 วิ
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>
                  <strong>เป็นเจ้าของโค้ด 100%:</strong> จ่ายครั้งเดียว รันฟรีไม่มีค่ารายเดือน ต่อยอดปรับใช้ได้ไม่จำกัด
                </span>
              </li>
            </ul>
          </div>
        </section>
      )}

      {/* TRACK 3: AUTOMATION / PRO ENGINES — Executive ROI & Architecture Strip */}
      {item.group === "automation" && roiSpec && (
        <section className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
              <Clock className="h-4 w-4 text-amber-600" />
              <span>ผลลัพธ์ & ความคุ้มค่า (ROI)</span>
            </div>
            <p className="mt-2 text-lg font-extrabold text-slate-900">
              {roiSpec.roiMetric}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {roiSpec.roiDesc}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-700">
              <ShieldCheck className="h-4 w-4 text-cyan-600" />
              <span>กลไกความปลอดภัย (Guardrail)</span>
            </div>
            <p className="mt-2 text-lg font-extrabold text-slate-900">
              {roiSpec.safetyTitle}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {roiSpec.safetyDesc}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
              <Zap className="h-4 w-4 text-amber-500" />
              <span>การติดตั้ง & สิทธิ์การใช้งาน</span>
            </div>
            <p className="mt-2 text-lg font-extrabold text-slate-900">
              {roiSpec.deployTitle}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {roiSpec.deployDesc}
            </p>
          </div>
        </section>
      )}

      {/* SECTION 2: Airy Bento Highlights */}
      <section className="mt-14">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            ระบบนี้ช่วยลดงานคุณได้ยังไงบ้าง?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base">
            ออกแบบจากงานจริงหน้างาน พร้อมข้อมูลตัวอย่าง (Demo Data) ให้ทดสอบใช้งานได้ทันที
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {item.highlights.map((hl, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-colors sm:p-6 ${dna.cardHoverBorderCls}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${dna.highlightIconBgCls}`}
              >
                <CheckCircle2 className={`h-4 w-4 ${dna.highlightIconCls}`} />
              </div>
              <p className="text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                {hl}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: Clean 2-Tier Pricing Comparison */}
      <section id="pricing" className="mt-16 scroll-mt-24">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            เลือกแพ็กเกจที่ใช่สำหรับคุณ
          </h2>
          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            {item.group === "school"
              ? "จ่ายครั้งเดียวจบ รันฟรีบน Google Workspace ไม่มีรายเดือน ออกใบเสร็จ/ใบเสนอราคาเบิกงบโรงเรียนได้"
              : item.group === "automation"
              ? "เทียบชัด DIY ซอร์สโค้ดเต็ม vs VIP Done-For-You ครูอ้นติดตั้งและเชื่อมระบบให้พร้อมทำเงินทันที"
              : "จ่ายครั้งเดียวเป็นเจ้าของโค้ด 100% ไม่มีค่าเช่ารายเดือน พร้อมคู่มือติดตั้งภาษาไทย 2 นาที"}
          </p>
        </div>

        <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          {/* DIY Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
                  <Layers className={`h-4 w-4 ${dna.badgeIconCls}`} />
                  แพ็กเกจ DIY
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  ติดตั้งเองใน 2 นาที
                </span>
              </div>
              <div className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
                {formatTHB(item.diyPriceTHB)}
              </div>
              <p className="mt-2 text-sm text-slate-500">
                เหมาะสำหรับคนที่อยากได้ซอร์สโค้ดเต็มไปติดตั้งและปรับแต่งเอง
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>
                    ซอร์สโค้ดเต็มสะอาด 100% ({item.filesInZip.length} ไฟล์ในแพ็ก)
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>คู่มือติดตั้งภาษาไทยทีละขั้น + ไฟล์ตั้งค่าตัวอย่าง</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>ชุดข้อมูลจำลอง Demo Data พร้อมเปิดทดสอบทันที</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>ใช้งานได้ตลอดชีพ ไม่มีค่ารายเดือน</span>
                </li>
              </ul>
            </div>
            <a
              href={diyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-8 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition-all ${dna.primaryBtnCls}`}
            >
              <MessageCircle className={`h-4 w-4 ${dna.primaryBtnIconCls}`} />
              <span>สั่งซื้อ DIY ({formatTHB(item.diyPriceTHB)})</span>
            </a>
          </div>

          {/* VIP Setup Card */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-amber-400/80 bg-gradient-to-b from-amber-50/50 to-white p-7 shadow-sm">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-900">
                  <Wrench className="h-4 w-4 text-amber-600" />
                  แพ็กเกจ VIP Setup
                </span>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  ครูอ้นติดตั้งให้พร้อมใช้
                </span>
              </div>
              <div className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
                {formatTHB(item.vipPriceTHB)}
              </div>
              <p className="mt-2 text-sm text-slate-600">
                เหมาะสำหรับโรงเรียน ทีมงาน หรือเจ้าของแบรนด์ที่อยากพร้อมใช้งานทันทีโดยไม่ต้องยุ่งกับโค้ด
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <span>ได้ไฟล์และซอร์สโค้ดทั้งหมดในแพ็กเกจ DIY ครบ 100%</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <span>
                    ครูอ้นติดตั้ง + ผูก Google Sheets / Telegram / Webhook ให้พร้อมใช้จริง
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <span>ใส่ชื่อหน่วยงาน โลโก้ และโทนสีประจำแบรนด์ให้เรียบร้อย</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <span>ทดสอบรันจริงจนผ่าน 100% + สอนการใช้งานตัวต่อตัว</span>
                </li>
              </ul>
            </div>
            <a
              href={vipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:brightness-105"
            >
              <Sparkles className="h-4 w-4" />
              <span>สั่ง VIP Setup ({formatTHB(item.vipPriceTHB)})</span>
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 4: Collapsed Technical Transparency Accordions (Zero Wall of Text!) */}
      <section className="mx-auto mt-14 max-w-4xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <ShieldCheck className="h-4 w-4 text-slate-400" />
          <span>ข้อมูลเพิ่มเติมสำหรับสายเทคนิค (คลิกเพื่อเปิดดู)</span>
        </div>

        {/* Accordion 1: ZIP File Tree + Tech Stack */}
        <details className="group rounded-2xl border border-slate-200 bg-white open:shadow-xs">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-bold text-slate-800">
            <span className="flex items-center gap-2.5">
              <FolderArchive className={`h-4 w-4 ${dna.badgeIconCls}`} />
              โครงสร้างไฟล์จริงในแพ็กเกจ ({item.filesInZip.length} ไฟล์ •{" "}
              {item.zipSizeKb} KB)
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-slate-100 px-5 pb-5 pt-4">
            <div className="mb-4 flex flex-wrap gap-2">
              {item.techStack.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  <Code2 className={`h-3 w-3 ${dna.badgeIconCls}`} />
                  {tech}
                </span>
              ))}
            </div>
            <div className="max-h-72 overflow-y-auto rounded-xl bg-slate-50 p-4 font-mono text-xs text-slate-700">
              <ul className="space-y-1.5">
                {item.filesInZip.map((f) => (
                  <li key={f} className="flex items-center gap-2 break-all">
                    <FileCode2 className={`h-3.5 w-3.5 shrink-0 ${dna.badgeIconCls}`} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </details>

        {/* Accordion 2: Quickstart Preview */}
        <details className="group rounded-2xl border border-slate-200 bg-white open:shadow-xs">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-bold text-slate-800">
            <span className="flex items-center gap-2.5">
              <BookOpen className={`h-4 w-4 ${dna.badgeIconCls}`} />
              ตัวอย่างคู่มือติดตั้งฉบับ 2 นาที (Quickstart Preview)
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-slate-100 px-5 pb-5 pt-4">
            <pre className="max-h-80 overflow-y-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-prompt text-xs leading-relaxed text-slate-700">
              {item.quickstartExcerpt}
            </pre>
          </div>
        </details>

        {/* Accordion 3: Success-in-3-Minutes Pre-Install Trust Guide (Growth03 Objections #1-#3) */}
        <details className="group rounded-2xl border border-emerald-200/80 bg-emerald-50/40 open:bg-white open:shadow-xs">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-bold text-slate-800">
            <span className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              เช็กลิสต์ก่อนติดตั้ง 3 ข้อ (วิธีผ่านจอแดง Google Apps Script &amp; เปิดลิงก์นอก LINE)
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 px-5 pb-5 pt-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4">
              <p className="text-xs font-extrabold text-slate-900">1. ใช้ @gmail.com ส่วนตัว</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                แนะนำใช้บัญชี Gmail ส่วนตัวในการคัดลอกไฟล์ครั้งแรก เพื่อไม่ให้ติดข้อจำกัดของแอดมินอีเมลโรงเรียน (@school.ac.th)
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4">
              <p className="text-xs font-extrabold text-slate-900">2. เปิดลิงก์ด้วย Chrome / Safari</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                หากกดลิงก์จากในแชต LINE แล้วหน้าจอขาวหรือโหลดค้าง ให้แตะปุ่มมุมขวาล่างเลือก &quot;เปิดด้วยเบราว์เซอร์เริ่มต้น&quot; จะใช้งานได้ทันทีครับ
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4">
              <p className="text-xs font-extrabold text-slate-900">3. ผ่านจอแดง Google ใน 3 คลิก</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                หน้าจอ &quot;Google ยังไม่ได้ตรวจสอบแอปนี้&quot; เป็นเรื่องปกติของสคริปต์ใช้เอง (ไม่ใช่ไวรัส) กด <strong>ขั้นสูง → ไปที่ระบบ → อนุญาต</strong> ข้อมูลเก็บใน Google Drive ของคุณครู 100% ครับ
              </p>
            </div>
          </div>
        </details>
      </section>

      {/* SECTION 5: Related Systems (with Real UI Thumbnails!) */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-200/80 pt-12">
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
            ระบบอื่นในหมวดเดียวกัน
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {related.map((rel) => {
              const relHero = getSystemHeroVisual(rel.sku);
              const relDna = CATEGORY_VISUAL_DNA[rel.group];
              return (
                <Link
                  key={rel.sku}
                  href={`/systems/${rel.sku}`}
                  className={`group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all hover:-translate-y-0.5 hover:shadow-md ${relDna.cardHoverBorderCls}`}
                >
                  <div>
                    {relHero && (
                      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                        <img
                          src={relHero.src}
                          alt={rel.title}
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="p-5 pb-0">
                      <span className={`font-mono text-xs font-bold ${relDna.accentTextCls}`}>
                        {rel.sku}
                      </span>
                      <h3 className="mt-1.5 text-base font-bold leading-snug text-slate-900 group-hover:text-slate-700">
                        {rel.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                        {rel.tagline}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 px-5 py-3.5 text-sm font-bold text-slate-900">
                    <span>DIY {formatTHB(rel.diyPriceTHB)}</span>
                    <ArrowRight
                      className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 ${relDna.badgeIconCls}`}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
