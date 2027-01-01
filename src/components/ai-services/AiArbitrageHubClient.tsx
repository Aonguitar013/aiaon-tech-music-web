"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  Copy,
  FileCheck2,
  MessageCircle,
  Mic,
  ScanLine,
  ShieldCheck,
  Sparkles,
  BarChart3,
  ArrowRight,
  Clock,
} from "lucide-react";
import {
  AI_ARBITRAGE_SERVICES,
  AI_SERVICES_FAQ,
  type AiArbitrageService,
} from "@/data/ai-arbitrage-catalog";

const LINE_OA_URL = "https://lin.ee/poMESoP";

type CategoryFilter = "all" | "vpa-research" | "interview" | "grading";

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "ทั้งหมด (4 บริการเรือธง)" },
  { id: "vpa-research", label: "วิทยฐานะ ว.PA & วิจัย 5 บท (D1/D3)" },
  { id: "interview", label: "ซ้อมสัมภาษณ์ ภาค ค เสียงสด (D2)" },
  { id: "grading", label: "AI Vision ตรวจใบงาน ปพ.5/SGS (D4)" },
];

function getTrackIcon(track: AiArbitrageService["trackCode"]) {
  switch (track) {
    case "D1":
      return FileCheck2;
    case "D2":
      return Mic;
    case "D3":
      return BarChart3;
    case "D4":
      return ScanLine;
  }
}

export function AiArbitrageHubClient() {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [selectedTiers, setSelectedTiers] = useState<Record<string, string>>({
    "AIS-DPA-01": "full",
    "AIS-VOICE-01": "kru",
    "AIS-RES5-01": "standard",
    "AIS-VIS5-01": "teacher",
  });
  const [copiedSku, setCopiedSku] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredServices =
    activeCategory === "all"
      ? AI_ARBITRAGE_SERVICES
      : AI_ARBITRAGE_SERVICES.filter((s) => s.category === activeCategory);

  const handleCopyOrderCode = async (service: AiArbitrageService, tierLabel: string, price: number) => {
    const text = `สนใจบริการ ${service.sku} (${service.title} — ${tierLabel} ราคา ${price.toLocaleString()} บาท)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSku(service.sku);
      setTimeout(() => setCopiedSku(null), 2600);
    } catch {
      // Fallback ignore
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      {/* Hero Banner — Warm Premium Editorial */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-amber-50 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AiAon AI Services 2570 • โซลูชัน AI เฉพาะทางสำหรับครูไทย</span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl leading-tight">
            ผู้ช่วย AI มืออาชีพ 4 บริการเรือธง
            <span className="block text-blue-600">
              ลดภาระงานครู 10 เท่า — แม่นยำระดับ Python + มาตรฐาน ก.ค.ศ.
            </span>
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            ออกแบบจากงานจริงในโรงเรียนไทยโดยครูอ้น ครอบคลุมครบทุกจุดเจ็บปวดของครูยุค 2570:
            ตรวจแผน/คลิป ว.PA-DPA พร้อม Timestamp, ซ้อมสัมภาษณ์ ภาค ค ด้วยเสียงสด Gemini Live,
            ทำวิจัยในชั้นเรียน 5 บทสถิติเป๊ะ 100%, และสแกนใบงานลง ปพ.5/SGS อัตโนมัติ
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#services-grid"
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <span>เลือกดู 4 บริการเรือธง</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={LINE_OA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-blue-300 hover:bg-slate-50"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              <span>ปรึกษา/สั่งผ่าน LINE OA @deu6776s</span>
            </a>
          </div>
        </div>

        {/* 4 Trust Badges */}
        <div className="relative z-10 mt-8 grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50/80 p-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <div className="text-xs font-bold text-slate-900">PDPA Auto-Delete 100%</div>
              <div className="text-[11px] text-slate-600">ลบคลิป/ภาพนักเรียนทันทีหลังวิเคราะห์เสร็จ</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50/80 p-3">
            <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
            <div>
              <div className="text-xs font-bold text-slate-900">Python Exact Stats (0% มั่วเลข)</div>
              <div className="text-[11px] text-slate-600">t-test, E1/E2 และคะแนนรวมคำนวณด้วยโค้ดจริง</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50/80 p-3">
            <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <div className="text-xs font-bold text-slate-900">ตรงเกณฑ์ ก.ค.ศ. & กฎหมาย 2570</div>
              <div className="text-[11px] text-slate-600">อ้างอิง ว 9/2564, ว 6/2569, ว 12/2568 เป๊ะ</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50/80 p-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <div>
              <div className="text-xs font-bold text-slate-900">ตรวจสอบสลิป 3 วิ ผ่าน SlipOK</div>
              <div className="text-[11px] text-slate-600">ส่งงานไวใน 24 ชม. ไม่มีค่าสมาชิกรายเดือนผูกมัด</div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Tabs */}
      <div id="services-grid" className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-slate-500">
          แสดง {filteredServices.length} จาก 4 บริการเรือธง (ราคาสุทธิไม่มีบวกเพิ่ม)
        </span>
      </div>

      {/* 4 Flagship Services Grid */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        {filteredServices.map((service) => {
          const Icon = getTrackIcon(service.trackCode);
          const selectedTierId = selectedTiers[service.sku] || service.tiers[0].id;
          const activeTier =
            service.tiers.find((t) => t.id === selectedTierId) || service.tiers[0];

          return (
            <article
              key={service.sku}
              className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold ${service.accentBg} ${service.accentText} ${service.accentBorder}`}
                  >
                    {service.badge}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                      {service.sku}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </div>

                <h2 className="mt-4 text-xl font-bold text-slate-900">{service.title}</h2>
                <p className="mt-1.5 text-sm font-medium text-blue-700">{service.subtitle}</p>

                {/* Pain Point Callout */}
                <div className="mt-4 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950">
                  <strong className="font-semibold">แก้ปัญหาตรงจุด:</strong> {service.painPoint}
                </div>

                {/* Deliverables */}
                <ul className="mt-4 space-y-2">
                  {service.deliverables.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Tier Selector */}
                <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    เลือกรูปแบบแพ็กเกจที่ต้องการ
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {service.tiers.map((tier) => {
                      const isSel = tier.id === activeTier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() =>
                            setSelectedTiers((prev) => ({ ...prev, [service.sku]: tier.id }))
                          }
                          className={`rounded-xl border p-3 text-left transition ${
                            isSel
                              ? "border-blue-600 bg-white shadow-sm ring-1 ring-blue-600/20"
                              : "border-slate-200 bg-white/60 hover:border-blue-300"
                          }`}
                        >
                          <div className="text-xs font-bold text-slate-900">{tier.label}</div>
                          <div className="mt-1 flex items-baseline gap-1">
                            <span className="text-lg font-extrabold text-blue-700">
                              {tier.priceThb.toLocaleString()}
                            </span>
                            <span className="text-[11px] text-slate-500">{tier.unit}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-xs text-slate-600">
                    <strong className="text-slate-800">สิ่งที่ได้รับ:</strong> {activeTier.highlight}
                  </p>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>⏱️ {service.turnaround}</span>
                  <span>
                    พิมพ์คำสั่งบอท LINE:{" "}
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-blue-700">
                      {service.botAlias}
                    </code>
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={LINE_OA_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      สั่งผ่าน LINE OA ({activeTier.priceThb.toLocaleString()}฿)
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyOrderCode(service, activeTier.label, activeTier.priceThb)
                    }
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copiedSku === service.sku ? "คัดลอกแล้ว!" : "ก๊อปรหัสสั่ง"}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Bundle Spotlight: แพ็กคู่ครูวิทยฐานะ D1 + D3 */}
      <section className="mt-10 rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-white to-blue-50 p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white">
              💎 แพ็กคู่สุดคุ้มสำหรับครูเตรียมยื่นวิทยฐานะ ค.ศ.2–4 (AIS-BUNDLE-VPA)
            </span>
            <h2 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
              จับคู่ตรวจคลิป+แผน DPA (D1) + ทำวิจัยในชั้นเรียน 5 บท (D3)
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              จบครบทั้งคลิปการสอน 60 นาทีพร้อม Timestamp [MM:SS] และเล่มวิจัยในชั้นเรียน 5 บท (Word TH SarabunPSK + สถิติ Python เป๊ะ 100%)
              พร้อมยื่นส่งระบบ DPA ได้อย่างมั่นใจในรอบเดียว
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="text-xs text-slate-500 line-through">ปกติ 1,380 บาท</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-blue-700">1,190</span>
              <span className="text-sm font-semibold text-slate-700">บาท (ประหยัด 190฿)</span>
            </div>
            <a
              href={LINE_OA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-xs font-bold text-white transition hover:bg-blue-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>ทัก LINE @deu6776s แจ้งรหัส AIS-BUNDLE-VPA</span>
            </a>
          </div>
        </div>
      </section>

      {/* GEO Answer-First Comparison Table */}
      <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
          📊 ตารางเปรียบเทียบ 4 บริการเรือธง AiAon AI Services (2570)
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          สรุปราคา รูปแบบไฟล์ส่งมอบ และกลุ่มเป้าหมาย เพื่อช่วยครูเลือกบริการที่ตรงงานที่สุด
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b-2 border-slate-200 bg-slate-50 text-slate-700">
                <th className="p-3 font-bold">รหัส SKU</th>
                <th className="p-3 font-bold">บริการเรือธง</th>
                <th className="p-3 font-bold">เหมาะสำหรับ</th>
                <th className="p-3 font-bold">ไฟล์/ผลลัพธ์ที่ได้รับ</th>
                <th className="p-3 font-bold text-right">ราคาเริ่มต้น</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="p-3 font-mono font-semibold text-blue-700">AIS-DPA-01</td>
                <td className="p-3 font-semibold text-slate-900">DPA / ว.PA Pre-Flight Auditor</td>
                <td className="p-3">ครูเตรียมส่ง ค.ศ.2–4 (ว 9/2564)</td>
                <td className="p-3">รายงาน PDF 4 หน้า + Timestamp [MM:SS] + 6 Red Flags</td>
                <td className="p-3 text-right font-bold text-slate-900">590 – 990฿</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-semibold text-blue-700">AIS-VOICE-01</td>
                <td className="p-3 font-semibold text-slate-900">KruRank AI Voice Interview Coach</td>
                <td className="p-3">ผู้สอบภาค ค ครูผู้ช่วย / รอง ผอ.–ผอ.</td>
                <td className="p-3">ห้องซ้อมเสียงสด + ใบประเมิน 5 มิติ PDF 3 หน้า</td>
                <td className="p-3 text-right font-bold text-slate-900">490 – 990฿</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-semibold text-blue-700">AIS-RES5-01</td>
                <td className="p-3 font-semibold text-slate-900">AI วิจัยในชั้นเรียน 5 บท</td>
                <td className="p-3">ครูส่งวิจัยปลายภาค / แนบ ว.PA</td>
                <td className="p-3">Word TH SarabunPSK + PDF + สถิติ Python เป๊ะ 100%</td>
                <td className="p-3 text-right font-bold text-slate-900">390฿</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-semibold text-blue-700">AIS-VIS5-01</td>
                <td className="p-3 font-semibold text-slate-900">AI Vision ตรวจใบงานลง ปพ.5/SGS</td>
                <td className="p-3">ครูผู้สอน & กลุ่มสาระทุกวิชา</td>
                <td className="p-3">เว็บสแกนใบงาน + Excel ปพ.5 + CSV SGS + PDF 2 หน้า</td>
                <td className="p-3 text-right font-bold text-slate-900">590฿/เทอม</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
          ❓ คำถามที่พบบ่อย (FAQ & มาตรฐาน PDPA)
        </h2>
        <div className="mt-4 divide-y divide-slate-100">
          {AI_SERVICES_FAQ.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-bold text-slate-900"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 text-xs text-slate-600">
          <span>ต้องการดูคลังระบบโรงเรียน Google Apps Script ซื้อขาด (20+ ระบบ) หรือสนามซ้อมสอบ 11 สนาม?</span>
          <div className="flex gap-3 font-semibold text-blue-700">
            <Link href="/systems" className="hover:underline">
              คลังระบบโรงเรียน →
            </Link>
            <Link href="/arenas" className="hover:underline">
              สนามซ้อมสอบ 11 สนาม →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
