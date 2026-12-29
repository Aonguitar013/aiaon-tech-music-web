import { PillarThemeWrapper } from "@/components/layout/PillarThemeWrapper";
import React from "react";
import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { DigitalVaultView } from "@/components/digital-vault/DigitalVaultView";
import { Systems20ShowcaseSection } from "@/components/catalog/Systems20ShowcaseSection";
import { transformDigitalVaultProducts } from "@/config/catalogVisibility";

// Cache the public catalog on Vercel Edge CDN (ISR) so navigation is instant (0ms)
export const revalidate = 300;

export const metadata: Metadata = {
  title: "คลังระบบโรงเรียน & ครู (Digital Vault)",
  description:
    "รวมระบบ Google Apps Script มาตรฐานสากลสำหรับครูทุกวิชาและโรงเรียนทั่วประเทศ ติดตั้งง่าย รันบน Google Drive ตัวเอง 100% ไร้ค่ารายเดือน",
  keywords: [
    "Digital Vault",
    "ระบบโรงเรียน",
    "เทมเพลตครู",
    "Google Apps Script",
    "ระบบเช็คชื่อ",
    "ระบบแจ้งซ่อมโรงเรียน",
    "แจ้งเตือน Telegram",
    "AiAon Tech",
  ],
  openGraph: {
    title: "คลังระบบโรงเรียน & ครู (Digital Vault) | AiAon Tech",
    description:
      "รวมระบบอัตโนมัติสำเร็จรูปมาตรฐานสากล ช่วยลดภาระงานเอกสารครูและโรงเรียนทั่วประเทศ",
    type: "website",
  },
};

export default async function DigitalVaultPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  let products: Parameters<typeof transformDigitalVaultProducts>[0] = [];

  if (supabaseUrl && supabaseAnonKey) {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Fetch public products without reading cookies() so Next.js can statically cache/prefetch this route
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching products for Digital Vault page:", error);
    } else if (data) {
      products = data;
    }
  }

  const universalProducts = transformDigitalVaultProducts(products);

  return (
    <PillarThemeWrapper pillar="tech">
      <DigitalVaultView initialProducts={universalProducts} />
      <Systems20ShowcaseSection
        pagePath="/digital-vault"
        sectionTitle="คลังระบบอัตโนมัติ & ชุดโค้ดพร้อมใช้รุ่นใหม่ (Digital Vault Pro)"
      />
    </PillarThemeWrapper>
  );
}
