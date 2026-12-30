import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  FileCode2,
  FolderArchive,
  Layers,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import {
  SYSTEMS_20_CATALOG,
  buildLineOrderUrl,
  getSystem20BySku,
} from "@/data/systems-20-catalog";
import { System20VisualGallery } from "@/components/catalog/System20VisualGallery";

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
    return { title: "ไม่พบระบบที่ต้องการ | AiAon Tech" };
  }
  return {
    title: `[${item.sku}] ${item.title} | AiAon Tech`,
    description: item.tagline,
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

  const diyUrl = buildLineOrderUrl(item, "DIY");
  const vipUrl = buildLineOrderUrl(item, "VIP");
  const related = SYSTEMS_20_CATALOG.filter(
    (x) => x.sku !== item.sku && (x.group === item.group || x.wave === item.wave)
  ).slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 font-prompt text-slate-900 sm:px-6 lg:px-8">
      {/* Minimal Breadcrumb */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/systems"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>คลัง 20 ระบบทั้งหมด</span>
        </Link>
        <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-slate-600">
          {item.sku}
        </span>
      </div>

      {/* HERO SECTION: Clean 2-Column Apple-Style Layout */}
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Clean Value Prop + Primary CTA */}
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
            <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
            <span>{item.groupLabel}</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {item.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-600">
            {item.tagline}
          </p>

          {/* Clean 3-Point Trust Strip */}
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-emerald-500" />
              จ่ายครั้งเดียวใช้ตลอดชีพ
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-emerald-500" />
              คู่มือติดตั้ง 2 นาที
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-emerald-500" />
              ส่งไฟล์อัตโนมัติใน 3 วิ
            </span>
          </div>

          {/* Clean Price Summary + CTA */}
          <div className="mt-8 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">
            <div className="flex items-baseline justify-between">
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
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-slate-800"
              >
                <MessageCircle className="h-4 w-4 text-cyan-400" />
                <span>สั่งซื้อผ่าน LINE OA</span>
              </a>
              <a
                href="#pricing"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <span>เทียบ DIY vs VIP</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right: Real UI Screenshot Gallery */}
        <div className="lg:col-span-7">
          <System20VisualGallery
            sku={item.sku}
            title={item.title}
            groupLabel={item.groupLabel}
            highlights={item.highlights}
            fileCount={item.filesInZip.length}
          />
        </div>
      </section>

      {/* SECTION 2: Airy Bento Highlights */}
      <section className="mt-16">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            ระบบนี้ช่วยลดงานคุณได้ยังไงบ้าง?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base">
            ออกแบบจากงานจริงหน้างาน พร้อมข้อมูลตัวอย่างให้ทดสอบใช้งานได้ทันที
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {item.highlights.map((hl, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-2xs transition-colors hover:border-cyan-200 sm:p-6"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                <CheckCircle2 className="h-4 w-4" />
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
            จ่ายครั้งเดียวจบ ไม่มีค่าเช่ารายเดือน ออกใบเสร็จ/ใบเสนอราคาเบิกงบหน่วยงานได้
          </p>
        </div>

        <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          {/* DIY Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
                  <Layers className="h-4 w-4 text-cyan-600" />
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
                  <span>ซอร์สโค้ดเต็มสะอาด 100% ({item.filesInZip.length} ไฟล์ในแพ็ก)</span>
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
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white transition-all hover:bg-slate-800"
            >
              <MessageCircle className="h-4 w-4 text-cyan-400" />
              <span>สั่งซื้อ DIY ({formatTHB(item.diyPriceTHB)})</span>
            </a>
          </div>

          {/* VIP Setup Card */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-amber-400/80 bg-gradient-to-b from-amber-50/50 to-white p-7 shadow-sm">
            <div>
              <div className="flex items-center justify-between">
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
                เหมาะสำหรับโรงเรียนและองค์กรที่อยากพร้อมใช้งานทันทีโดยไม่ต้องยุ่งกับโค้ด
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <span>ได้ไฟล์และซอร์สโค้ดทั้งหมดในแพ็กเกจ DIY ครบ 100%</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <span>ครูอ้นติดตั้ง + ผูก Google Sheets / Telegram ให้พร้อมใช้จริง</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <span>ใส่ชื่อโรงเรียน โลโก้ และโทนสีประจำหน่วยงานให้เรียบร้อย</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <span>ทดสอบรันจริงจนผ่าน + สอนการใช้งานตัวต่อตัว</span>
                </li>
              </ul>
            </div>
            <a
              href={vipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:brightness-105"
            >
              <Sparkles className="h-4 w-4" />
              <span>สั่ง VIP Setup ({formatTHB(item.vipPriceTHB)})</span>
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 4: Collapsed Technical Transparency Accordions (Zero Clutter!) */}
      <section className="mx-auto mt-14 max-w-4xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <ShieldCheck className="h-4 w-4 text-slate-400" />
          <span>ข้อมูลเพิ่มเติมสำหรับสายเทคนิค (คลิกเพื่อเปิดดู)</span>
        </div>

        {/* Accordion 1: ZIP File Tree + Tech Stack */}
        <details className="group rounded-2xl border border-slate-200 bg-white open:shadow-xs">
          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-bold text-slate-800">
            <span className="flex items-center gap-2.5">
              <FolderArchive className="h-4 w-4 text-cyan-600" />
              โครงสร้างไฟล์จริงในแพ็กเกจ ({item.filesInZip.length} ไฟล์ • {item.zipSizeKb} KB)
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
                  <Code2 className="h-3 w-3 text-cyan-600" />
                  {tech}
                </span>
              ))}
            </div>
            <div className="max-h-72 overflow-y-auto rounded-xl bg-slate-50 p-4 font-mono text-xs text-slate-700">
              <ul className="space-y-1.5">
                {item.filesInZip.map((f) => (
                  <li key={f} className="flex items-center gap-2 break-all">
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 text-cyan-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </details>

        {/* Accordion 2: Quickstart Preview */}
        <details className="group rounded-2xl border border-slate-200 bg-white open:shadow-xs">
          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-bold text-slate-800">
            <span className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-cyan-600" />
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
      </section>

      {/* SECTION 5: Related Systems */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-200/80 pt-12">
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
            ระบบอื่นในหมวดเดียวกัน
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((rel) => (
              <Link
                key={rel.sku}
                href={`/systems/${rel.sku}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow-sm"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-cyan-700">
                    {rel.sku}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold leading-snug text-slate-900 group-hover:text-cyan-700">
                    {rel.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                    {rel.tagline}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm font-bold text-slate-900">
                  <span>DIY {formatTHB(rel.diyPriceTHB)}</span>
                  <ArrowRight className="h-4 w-4 text-cyan-600 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
