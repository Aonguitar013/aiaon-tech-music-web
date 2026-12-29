import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  FileCode2,
  FolderArchive,
  Layers,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  SYSTEMS_20_CATALOG,
  buildLineOrderUrl,
  getSystem20BySku,
} from "@/data/systems-20-catalog";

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
    description: item.shortDescription,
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
      {/* Breadcrumb */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/systems"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:border-cyan-400 hover:text-cyan-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>กลับไปคลัง 20 ระบบทั้งหมด</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 font-mono font-bold text-cyan-800">
            {item.sku}
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-700">
            Wave {item.wave} • {item.groupLabel}
          </span>
        </div>
      </div>

      {/* Main Header Card */}
      <div className="rounded-3xl border border-cyan-200/80 bg-gradient-to-br from-white via-slate-50 to-cyan-50/50 p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
          {item.title}
        </h1>
        <p className="mt-2.5 text-base font-semibold text-cyan-700">{item.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.shortDescription}</p>

        {/* Tech stack */}
        <div className="mt-5 flex flex-wrap gap-2">
          {item.techStack.map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
            >
              <Code2 className="h-3.5 w-3.5 text-cyan-600" />
              {tech}
            </span>
          ))}
        </div>

        {/* 2-Tier Pricing Box */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* DIY */}
          <div className="flex flex-col justify-between rounded-2xl border border-cyan-200 bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-800">
                  <Layers className="h-4 w-4 text-cyan-600" />
                  แพ็กเกจ DIY (ติดตั้งเองใน 2 นาที)
                </span>
                <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700">
                  จ่ายครั้งเดียว
                </span>
              </div>
              <div className="mt-2 text-3xl font-extrabold text-slate-900">
                {formatTHB(item.diyPriceTHB)}
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                <li>✓ ซอร์สโค้ดเต็ม Clean UTF-8 ({item.filesInZip.length} ไฟล์ใน {item.zipFile})</li>
                <li>✓ คู่มือติดตั้งภาษาไทยทีละขั้น + ไฟล์ .env.example</li>
                <li>✓ ชุดข้อมูลจำลอง Demo Data พร้อมรันทดสอบทันที</li>
                <li>✓ ลิขสิทธิ์ใช้งานตลอดชีพ ไม่มีค่ารายเดือน</li>
              </ul>
            </div>
            <a
              href={diyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-all hover:brightness-110"
            >
              <MessageCircle className="h-4 w-4" />
              <span>สั่งซื้อ DIY ({formatTHB(item.diyPriceTHB)}) ผ่าน LINE OA</span>
            </a>
          </div>

          {/* VIP Setup */}
          <div className="flex flex-col justify-between rounded-2xl border border-amber-300 bg-amber-50/40 p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Wrench className="h-4 w-4 text-amber-600" />
                  แพ็กเกจ VIP Setup (ครูอ้นติดตั้งให้พร้อมใช้)
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                  คุ้มสุดสำหรับองค์กร
                </span>
              </div>
              <div className="mt-2 text-3xl font-extrabold text-amber-900">
                {formatTHB(item.vipPriceTHB)}
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                <li>✓ ได้ไฟล์และซอร์สโค้ดทั้งหมดในแพ็กเกจ DIY ครบ 100%</li>
                <li>✓ ครูอ้นรีโมตติดตั้ง + ตั้งค่า Token/Database/Sheets ให้พร้อมใช้งานจริง</li>
                <li>✓ ปรับชื่อแบรนด์/โรงเรียน/โลโก้ให้ตรงกับหน่วยงานของคุณ</li>
                <li>✓ ทดสอบรันจริงจนเสร็จ + สอนวิธีใช้งานตัวต่อตัว</li>
              </ul>
            </div>
            <a
              href={vipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3 text-sm font-bold text-white shadow-sm transition-all hover:brightness-105"
            >
              <Sparkles className="h-4 w-4" />
              <span>สั่ง VIP Setup ({formatTHB(item.vipPriceTHB)}) ผ่าน LINE OA</span>
            </a>
          </div>
        </div>
      </div>

      {/* Highlights */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          จุดเด่นและความสามารถหลักของระบบ
        </h2>
        <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {item.highlights.map((hl, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-700"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600" />
              <span>{hl}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Two-Column Deep Inspector: File Tree + Quickstart Preview */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Real ZIP File Tree */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <FolderArchive className="h-5 w-5 text-cyan-600" />
              โครงสร้างไฟล์จริงในแพ็กเกจ ({item.filesInZip.length} ไฟล์)
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-700">
              {item.zipSizeKb} KB
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            ไฟล์ซิปส่งมอบ: <code className="font-mono text-cyan-800">{item.zipFile}</code>
          </p>
          <div className="mt-4 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-800">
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

        {/* Real Quickstart Preview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <BookOpen className="h-5 w-5 text-cyan-600" />
            ตัวอย่างคู่มือติดตั้ง 2 นาที (Quickstart Preview)
          </h2>
          <p className="mt-1.5 text-xs text-slate-500">
            ดึงจากไฟล์จริง <code className="font-mono text-cyan-800">01_คู่มือติดตั้ง_2นาที_QUICKSTART.md</code>
          </p>
          <pre className="mt-4 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-prompt text-xs leading-relaxed text-slate-700">
            {item.quickstartExcerpt}
          </pre>
        </div>
      </div>

      {/* Related Systems */}
      {related.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-extrabold text-slate-900">ระบบอื่นที่น่าสนใจในกลุ่มเดียวกัน</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((rel) => (
              <Link
                key={rel.sku}
                href={`/systems/${rel.sku}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-cyan-400"
              >
                <span className="font-mono text-[11px] font-bold text-cyan-700">{rel.sku}</span>
                <h3 className="mt-1 text-sm font-extrabold text-slate-900 group-hover:text-cyan-700">
                  {rel.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">{rel.tagline}</p>
                <div className="mt-3 flex items-center justify-between text-xs font-bold text-cyan-700">
                  <span>DIY {formatTHB(rel.diyPriceTHB)}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
