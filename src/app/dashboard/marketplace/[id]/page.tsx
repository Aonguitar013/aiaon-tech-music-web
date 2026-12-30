import type { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Mail,
  Download,
  BadgeCheck,
  BookOpen,
  Wrench,
  Sparkles,
  MessageSquare,
  ArrowRight,
  Gift,
  FileText,
  Smartphone,
  GraduationCap,
  Laptop,
  Lock,
  UserCheck,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buildSignedDeliveryUrl } from "@/utils/delivery-links";
import { AoneProductDetailSection } from "@/components/marketplace/AoneProductDetailSection";
import { GasSystemVisualStage } from "@/components/marketplace/GasSystemVisualStage";
import { getSystemCoverTheme } from "@/components/marketplace/systemCoverTheme";
import { getLineOrderUrl, buildSystemOrderMessage } from "@/lib/line";
import { EXTRA_FLAGSHIP_VAULT_PRODUCTS } from "@/config/catalogVisibility";

export function getVipSetupDetails(title: string) {
  const upper = title.toUpperCase();

  // Tier 3: High Complexity (Multi-Folders + Slides/Docs Template + Triggers + PDF Generator)
  if (
    upper.includes("AONE09") ||
    upper.includes("ห้องเรียนสีขาว") ||
    upper.includes("AONA02") ||
    upper.includes("ยานพาหนะ")
  ) {
    return {
      priceText: "+690 ฿",
      tierName: "Enterprise Setup",
      badge: "ระดับสูง ⭐⭐⭐",
      description:
        "ผูก Template เอกสาร Google Docs/Slides + สร้าง 3 Drive Folders + ตั้งค่า Time Triggers และ Deploy พร้อมใช้ 100%",
    };
  }

  // Tier 2: Medium Complexity (Drive Folder + QR + Time Trigger + Photo Uploads + Template)
  if (
    upper.includes("AONA01") ||
    upper.includes("AONA03") ||
    upper.includes("เกียรติบัตร") ||
    upper.includes("AONE01") ||
    upper.includes("AONE02") ||
    upper.includes("AONE05") ||
    upper.includes("AONE08") ||
    upper.includes("AONE10") ||
    upper.includes("3D") ||
    upper.includes("AONM01") ||
    upper.includes("AONA06") ||
    upper.includes("AONA09") ||
    upper.includes("AONA10") ||
    upper.includes("แจ้งซ่อม") ||
    upper.includes("สุขาภิบาล")
  ) {
    return {
      priceText: "+350 ฿",
      tierName: "Standard Setup",
      badge: "ยอดนิยม ⭐⭐",
      description:
        "สร้าง Drive Folder รับไฟล์/รูปภาพ + ตั้งค่า Telegram Bot & Webhook + เชื่อมฐานข้อมูลชีต และ Deploy พร้อมใช้ 100%",
    };
  }

  // Tier 1: Quick Plug & Play (Single Sheet ID / Simple Table)
  return {
    priceText: "+190 ฿",
    tierName: "Quick Setup",
    badge: "ติดตั้งง่าย ⭐",
    description:
      "นำเข้าโครงสร้างตาราง Google Sheets + วางสคริปต์และ Deploy ส่งมอบลิงก์พร้อมใช้ทันที",
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const flagshipFallback = EXTRA_FLAGSHIP_VAULT_PRODUCTS.find((p) => p.id === id);
  if (flagshipFallback) {
    return {
      title: flagshipFallback.title,
      description: flagshipFallback.description,
    };
  }
  try {
    const supabase = await createClient();
    const { data: dbProduct } = await supabase
      .from("products")
      .select("title, description")
      .eq("id", id)
      .single();
    if (dbProduct) {
      return {
        title: dbProduct.title,
        description: dbProduct.description || "ระบบ Google Apps Script พร้อมใช้สำหรับครูและโรงเรียน",
      };
    }
  } catch {
    // Fallback below
  }
  return { title: "รายละเอียดระบบอัตโนมัติ" };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch product (including file_url) and check purchase status concurrently (auth is optional for guests)
  const [{ data: dbProduct }, existingOrder] = await Promise.all([
    supabase.from("products").select("*, file_url").eq("id", id).single(),
    user
      ? supabase
          .from("orders")
          .select("id, status")
          .eq("user_id", user.id)
          .eq("product_id", id)
          .eq("status", "completed")
          .maybeSingle()
          .then((res) => res.data)
      : Promise.resolve(null),
  ]);

  const flagshipFallback = EXTRA_FLAGSHIP_VAULT_PRODUCTS.find((p) => p.id === id);
  const product =
    dbProduct || (flagshipFallback ? { ...flagshipFallback, file_url: null } : null);

  const isPurchased = !!existingOrder;

  if (!product) {
    return (
      <div className="w-full min-h-[50vh] flex flex-col items-center justify-center text-slate-500 px-4 font-prompt">
        <p className="text-xl font-bold text-slate-800 mb-3">ไม่พบสินค้านี้</p>
        <Link
          href="/digital-vault"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับสู่คลังระบบทั้งหมด</span>
        </Link>
      </div>
    );
  }

  // Extract clean description and format tag
  let rawDesc = product.description || "";
  let parsedType = "";
  const matchFormat = rawDesc.match(/\(Format:\s*(.+?)\)/);
  const matchType = rawDesc.match(/\(Type:\s*(.+?)\)/);

  if (matchFormat) {
    parsedType = matchFormat[1];
    rawDesc = rawDesc.replace(matchFormat[0], "").trim();
  } else if (matchType) {
    parsedType = matchType[1];
    rawDesc = rawDesc.replace(matchType[0], "").trim();
  }

  const PRODUCT_DOWNLOAD_LINKS: Record<string, string> = {
    AONE02:
      "https://1drv.ms/f/c/ce3ad5ba004eb0c7/IgATR6et6O-BS61MuoKMqj_GAYU-TtWQfIJanJqGekSkGbk?e=AaoHOh",
    AONA07:
      "https://1drv.ms/f/c/ce3ad5ba004eb0c7/IgDJlCMMPrrsT41Ts0p0_mG3ARQDzg2jFhgxYKp8p5n6gNA?e=X8Nj74",
    AONE12:
      "https://1drv.ms/f/c/ce3ad5ba004eb0c7/IgD_Jr6rfSsxSpAKzMlvYwa0AUZTGXnV_mi0Q5WW4ra9jKI?e=6afyzo",
  };

  const matchedLink = Object.entries(PRODUCT_DOWNLOAD_LINKS).find(([k]) =>
    product.title?.includes(k)
  )?.[1];
  const signedPortalUrl = isPurchased
    ? buildSignedDeliveryUrl(product.title || "", existingOrder?.id || "SUPABASE_VERIFIED").url
    : null;
  const finalDownloadUrl =
    product.file_url || signedPortalUrl || matchedLink || "/dashboard/profile";

  const isService = product.category === "Service" || product.category === "Creative";

  const priceStr = (product.price || "").trim().toLowerCase();
  const isFree =
    priceStr === "0" ||
    priceStr === "0 thb" ||
    priceStr === "ฟรี" ||
    priceStr === "0 บาท" ||
    priceStr === "free" ||
    priceStr === "";
  const cleanPrice = isFree
    ? "ฟรี 0 ฿"
    : (product.price || "0 บาท").replace(/\s*THB/i, " ฿");

  const vipSetup = getVipSetupDetails(product.title);
  const coverTheme = getSystemCoverTheme(product.title || "", product.category || "");
  const isAoneProduct =
    coverTheme.code.startsWith("AONE") ||
    coverTheme.code === "AONA09" ||
    coverTheme.code === "AONA10";

  const lineOrderUrl = getLineOrderUrl(
    buildSystemOrderMessage({
      title: product.title,
      code: coverTheme.code,
      price: cleanPrice,
      vipPrice: vipSetup.priceText,
      isFree,
    })
  );

  return (
    <div className="w-full max-w-[1200px] mx-auto min-h-screen flex flex-col px-4 sm:px-6 pb-20 pt-4 font-prompt text-[#0F172A]">
      {/* Clean Breadcrumb Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/digital-vault"
          className="inline-flex min-h-[36px] items-center gap-1.5 text-slate-500 hover:text-slate-900 transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับหน้าคลังระบบทั้งหมด</span>
        </Link>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-mono text-xs font-bold text-blue-800">
          {coverTheme.code}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main Detail Area */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Owner Download Quick Banner (Warm Editorial) */}
          {isPurchased && (
            <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shrink-0">
                  <BadgeCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[#0F172A] font-bold text-sm sm:text-base">
                    คุณเป็นเจ้าของระบบนี้แล้ว
                  </p>
                  <p className="text-emerald-800 text-xs">
                    เข้าถึงซอร์สโค้ดและไฟล์เทมเพลตได้ตลอดชีพ ไม่มีวันหมดอายุ
                  </p>
                </div>
              </div>
              <a
                href={finalDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>ดาวน์โหลดไฟล์ทันที</span>
              </a>
            </div>
          )}

          {isAoneProduct ? (
            /* ── Visual-First Conversion Flow for AONE + AONA09/10 Systems ── */
            <AoneProductDetailSection
              code={coverTheme.code}
              title={product.title}
              price={product.price || "0 บาท"}
              cleanPrice={cleanPrice}
              vipPrice={vipSetup.priceText}
              isFree={isFree}
              vipSetup={vipSetup}
              mockupImageUrl={product.image_url}
              product={{
                id: product.id,
                title: product.title,
                price: product.price || "0 บาท",
              }}
            />
          ) : (
            /* ── Apple-Style Clean Visual Storefront for AONA01-08, AONM01 & Other GAS Systems ── */
            <div className="flex flex-col gap-6">
              {/* HERO CARD: Mobile Visual-First */}
              <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-8 shadow-xs">
                <div className="grid grid-cols-1 gap-7">
                  {/* Visual Stage First on Mobile & Top of Main Column */}
                  <div className="order-first">
                    <GasSystemVisualStage
                      code={coverTheme.code}
                      title={product.title}
                      categoryName={coverTheme.categoryName}
                      tagline={rawDesc}
                      pills={coverTheme.pills}
                      mockupImageUrl={product.image_url}
                      isFree={isFree}
                    />
                  </div>

                  {/* Value Prop */}
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800">
                        <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                        <span>
                          {product.category === "Template"
                            ? "Google Apps Script"
                            : product.category === "Service"
                              ? "บริการพัฒนา"
                              : coverTheme.categoryName}
                        </span>
                      </span>
                      {isPurchased && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                          <BadgeCheck className="w-3.5 h-3.5" />
                          <span>คุณเป็นเจ้าของแล้ว</span>
                        </span>
                      )}
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight tracking-tight mb-3">
                      {product.title}
                    </h1>

                    <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                      {rawDesc}
                    </p>
                  </div>
                </div>
              </div>

              {/* Institutional Trust & School Budget Procurement Strip */}
              <div className="rounded-3xl border border-blue-200/80 bg-gradient-to-r from-blue-50/80 via-white to-cyan-50/70 p-5 sm:p-6 shadow-2xs">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xs">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold tracking-wider text-blue-700">
                        มาตรฐานงานโรงเรียน &amp; หน่วยงานราชการ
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
              </div>

              {/* 2 Package Options Box (Warm Editorial) */}
              {!isFree && (
                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs">
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                    <span>เลือกรูปแบบการรับระบบที่เหมาะกับคุณ</span>
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Option 1: DIY */}
                    <div className="p-5 rounded-2xl border border-slate-200 bg-[#FAF8F5] flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A] text-sm">
                          <Layers className="w-4 h-4 text-blue-600" />
                          <span>1. แพ็กเกจติดตั้งเอง (DIY)</span>
                        </span>
                        <span className="text-blue-700 font-extrabold text-base">
                          {cleanPrice}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                        รับไฟล์ซอร์สโค้ดคลีนแล้ว + ตาราง Google Sheets ตัวอย่าง + คู่มือ 3 สเต็ปเสร็จใน 2 นาที รันบนชีตตัวเองได้ทันที
                      </p>
                    </div>

                    {/* Option 2: VIP Setup */}
                    <div className="p-5 rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-50/70 to-white flex flex-col justify-between gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-bold text-amber-900 text-sm">
                          <Wrench className="w-4 h-4 text-amber-600" />
                          <span>2. แพ็กเกจ VIP Setup</span>
                        </span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          {vipSetup.badge} • {vipSetup.priceText}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                        {vipSetup.description}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* What You Get */}
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] mb-4">
                  สิ่งที่คุณจะได้รับในแพ็กเกจ
                </h2>
                <ul className="space-y-3 text-sm sm:text-[15px] text-slate-700">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      สิทธิ์การใช้งานแบบตลอดชีพ (Lifetime License) โดยไม่มีค่าเรียกเก็บรายเดือน
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      โฟลเดอร์ภาษาไทยพร้อมคู่มือการติดตั้ง 3 สเต็ปอย่างละเอียด ทำตามได้ใน 2 นาที
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      โครงสร้าง Google Sheets ตัวอย่าง และซอร์สโค้ด Google Apps Script พร้อม Deploy ทันที
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      Support ตอบคำถามและให้คำปรึกษาทางเทคนิคโดยครูอ้นผ่าน LINE OA @deu6776s
                    </span>
                  </li>
                </ul>
              </div>

              {/* 3 Fear-Elimination Trust Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-slate-200/90">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-3">
                    <Laptop className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-sm text-[#0F172A] mb-1">
                    เขียนโค้ดไม่เป็น ใช้ได้ไหม?
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    ใช้ได้ 100% มีคู่มือทีละขั้น หรือเลือก VIP Setup ให้ครูอ้นติดตั้งให้พร้อมใช้ทันที
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-slate-200/90">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 mb-3">
                    <Lock className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-sm text-[#0F172A] mb-1">
                    ข้อมูลปลอดภัยไหม?
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    ข้อมูลเก็บใน Google Drive ของโรงเรียนคุณเอง 100% ไม่มีเซิร์ฟเวอร์คนกลาง
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-slate-200/90">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mb-3">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-sm text-[#0F172A] mb-1">
                    ไม่มีค่ารายเดือน
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    จ่ายครั้งเดียวจบ ใช้ได้ทั้งโรงเรียนไม่จำกัดจำนวนผู้ใช้หรือห้องเรียน
                  </p>
                </div>
              </div>

              {/* Creator Trust Card */}
              <div className="p-5 sm:p-6 rounded-3xl border border-slate-200/90 bg-white flex flex-col sm:flex-row items-center gap-5 shadow-2xs">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 p-0.5 shrink-0">
                  <div className="w-full h-full rounded-full bg-[#FAF8F5] overflow-hidden relative">
                    <Image
                      src="/images/kru_aon_profile.webp"
                      alt="ครูจิรวัฒน์ เดชเส้ง (ครูอ้น)"
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 640px) 64px, 80px"
                    />
                  </div>
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                    <span className="font-bold text-base text-[#0F172A]">
                      ครูจิรวัฒน์ เดชเส้ง (ครูอ้น)
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[11px] font-bold border border-blue-200">
                      โรงเรียนหาดใหญ่วิทยาลัย
                    </span>
                  </div>
                  <p className="text-[#475569] text-xs sm:text-sm leading-relaxed mb-2">
                    ผู้พัฒนาระบบ Google Apps Script กว่า 59+ ระบบใช้งานจริงในโรงเรียน เพื่อช่วยลดภาระงานเอกสารให้คุณครูไทย
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-emerald-700 font-semibold">
                    <UserCheck className="w-4 h-4" />
                    <span>ครูอ้นดูแลและตอบคำถามเองทุกข้อความทาง LINE OA @deu6776s</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Checkout Sidebar */}
        <div className="lg:col-span-1 relative">
          <div
            className={cn(
              "sticky top-24 p-6 flex flex-col shadow-sm transition-all rounded-3xl bg-white border",
              isPurchased ? "border-emerald-300" : "border-slate-200/90"
            )}
          >
            {/* Purchased banner inside sidebar */}
            {isPurchased && (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-5">
                <BadgeCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                <p className="text-sm text-emerald-800 font-semibold leading-tight">
                  คุณซื้อสินค้านี้แล้ว
                  <br />
                  <span className="text-emerald-700/80 text-xs font-normal">
                    คลิกด้านล่างเพื่อเข้าถึงไฟล์
                  </span>
                </p>
              </div>
            )}

            <p className="text-xs text-slate-500 mb-1">
              ราคาเริ่มต้น (แพ็กเกจไฟล์โค้ด DIY)
            </p>
            <div
              className={cn(
                "text-4xl font-black tracking-tight mb-4",
                isPurchased ? "text-emerald-700" : "text-[#0F172A]"
              )}
            >
              {cleanPrice}
            </div>

            {!isPurchased && !isFree && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/90 text-amber-900 text-xs mb-5 space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>VIP Setup ({vipSetup.priceText})</span>
                  </span>
                  <span className="text-[11px] text-amber-800">{vipSetup.badge}</span>
                </div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {vipSetup.description} แจ้งรับบริการใน LINE ตอนส่งสลิปได้เลยครับ
                </p>
              </div>
            )}

            {parsedType && (
              <div className="bg-[#FAF8F5] rounded-xl p-3 mb-5 border border-slate-200/80">
                <p className="text-[11px] text-slate-500 mb-0.5">
                  รูปแบบการส่งมอบ / ประเภท
                </p>
                <p className="text-xs text-slate-800 font-semibold">{parsedType}</p>
              </div>
            )}

            {/* === Conditional CTA Button === */}
            {isPurchased ? (
              <div className="flex flex-col gap-3 mb-4">
                <a
                  href={finalDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] w-full py-3.5 rounded-xl text-white font-bold text-sm sm:text-base transition-all shadow-sm flex items-center justify-center gap-2 group bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                >
                  <Download className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
                  <span>ดาวน์โหลด / เข้าถึงไฟล์</span>
                </a>

                {product.ebook_content ? (
                  <Link
                    href={`/dashboard/marketplace/${product.id}/reader`}
                    className="min-h-[44px] w-full py-3 rounded-xl text-emerald-800 font-semibold text-sm transition-all border border-emerald-200 hover:border-emerald-300 bg-emerald-50 hover:bg-emerald-100/70 flex items-center justify-center gap-2"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>เริ่มอ่านคู่มือออนไลน์</span>
                  </Link>
                ) : (
                  product.ebook_url && (
                    <a
                      href={product.ebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] w-full py-3 rounded-xl text-emerald-800 font-semibold text-sm transition-all border border-emerald-200 hover:border-emerald-300 bg-emerald-50 hover:bg-emerald-100/70 flex items-center justify-center gap-2"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>คู่มือการใช้งาน</span>
                    </a>
                  )
                )}
              </div>
            ) : (
              <div className="space-y-3 mb-4">
                {/* PRIMARY LINE ORDER BUTTON */}
                <a
                  href={lineOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-line-title={product.title}
                  data-line-price={cleanPrice}
                  data-line-code={coverTheme.code}
                  className={cn(
                    "min-h-[52px] w-full py-3.5 px-5 rounded-xl font-extrabold text-sm sm:text-base transition-all flex flex-col items-center justify-center gap-1 group cursor-pointer shadow-sm",
                    isFree
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                      : "bg-[#06C755] hover:bg-[#05b34c] text-white"
                  )}
                >
                  <div className="flex items-center justify-center gap-2 font-extrabold tracking-tight whitespace-nowrap">
                    {isService ? (
                      <>
                        <Mail className="w-4 h-4 shrink-0" />
                        <span>ติดต่อขอใบเสนอราคาทาง LINE</span>
                      </>
                    ) : isFree ? (
                      <>
                        <Gift className="w-4 h-4 shrink-0" />
                        <span>รับระบบและโค้ดฟรีทาง LINE</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </>
                    ) : (
                      <>
                        <MessageSquare className="w-4 h-4 shrink-0" />
                        <span>สั่งซื้อรับระบบทันที (LINE)</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </>
                    )}
                  </div>

                  {!isService && !isFree && (
                    <span className="text-[11px] font-medium text-emerald-50 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>ตอบกลับโดยครูอ้น • รับไฟล์ทันทีหลังส่งสลิป</span>
                    </span>
                  )}
                </a>

                {/* Secondary Web Checkout Option */}
                <Link
                  href={`/dashboard/marketplace/checkout/${product.id}`}
                  className="min-h-[44px] w-full py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <span>หรือชำระผ่านระบบหน้าเว็บ / บัตรเครดิต</span>
                </Link>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200/80 space-y-2 text-slate-600 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <span>รันบน Google Workspace ตัวเอง 100%</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                <span>ออกใบเสร็จ/ใบเสนอราคาเบิกงบโรงเรียนได้</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>ไม่มีค่าธรรมเนียมรายเดือน จ่ายครั้งเดียวตลอดชีพ</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
