import type { Metadata } from "next";
import { Inter, Prompt, Geist } from "next/font/google";
import "./globals.css";
import React from "react";
import { cn } from "@/lib/utils";
import { Navbar } from "@/components/layout/Navbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MouseGlowGrid } from "@/components/layout/MouseGlowGrid";
import { BrandThemeProvider } from "@/components/providers/BrandThemeProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { FloatingLINEButton } from "@/components/ui/FloatingLINEButton";
import { CommandMenuProvider } from "@/components/command-menu/CommandMenuProvider";
import { MobileStickyActionBar } from "@/components/layout/MobileStickyActionBar";
import { LineModalProvider } from "@/components/ui/LineOrderModal";
import Maintenance from "@/components/Maintenance";
import { MarketingPixels } from "@/components/analytics/MarketingPixels";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const prompt = Prompt({
  variable: "--font-prompt",
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin", "thai"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.aiaon.tech"),
  title: {
    default: "AiAon Tech — คลังระบบ Google Apps Script & สื่อการสอน AI โดย ครูอ้น",
    template: "%s | AiAon Tech",
  },
  description:
    "แพลตฟอร์มคลัง 20 ระบบอัตโนมัติ Google Apps Script ช่วยลดภาระงานครูและโรงเรียนไทย, กลุ่ม Telegram ติวสอบครูผู้ช่วยพร้อมเพลงช่วยจำ Suno, คลังเพลงลิขสิทธิ์ และสื่อการสอน AI พัฒนาโดย ครูจิรวัฒน์ เดชเส้ง (ครูอ้น ค.ศ.2 รร.หาดใหญ่วิทยาลัย)",
  keywords: [
    "AiAon Tech",
    "ไอทีง่ายๆ สไตล์ไอ้อ้น",
    "ครูอ้น",
    "จิรวัฒน์ เดชเส้ง",
    "Google Apps Script",
    "ระบบเช็คชื่อนักเรียน",
    "ระบบตรวจเครื่องแต่งกาย",
    "ระบบบริหารยานพาหนะ",
    "ระบบเกียรติบัตร QR",
    "เพลงจำข้อสอบครูผู้ช่วย",
    "ติวสอบครูผู้ช่วย",
    "AiAon Prep",
    "ว.PA 15 ตัวชี้วัด",
    "เว็บพอร์ต TCAS 3D",
    "เพลงลิขสิทธิ์",
    "เสียงตามสายโรงเรียน",
    "AI เพื่อการศึกษา",
  ],
  authors: [{ name: "นายจิรวัฒน์ เดชเส้ง (ครูอ้น)", url: "https://www.aiaon.tech" }],
  creator: "นายจิรวัฒน์ เดชเส้ง (ครูอ้น ญ.ว.)",
  publisher: "AiAon Tech Ecosystem",
  openGraph: {
    title: "AiAon Tech — คลังระบบ Google Apps Script & สื่อการสอน AI โดย ครูอ้น",
    description:
      "เสกงานเอกสารโรงเรียน & งานเรียนให้เสร็จในคลิกเดียว ด้วย 20 ระบบ Google Apps Script สำเร็จรูป, กลุ่มติวสอบครูผู้ช่วย, คลังเพลงลิขสิทธิ์ และสื่อการสอน AI ไม่มีรายเดือน",
    url: "https://www.aiaon.tech",
    siteName: "AiAon Tech Ecosystem",
    locale: "th_TH",
    type: "website",
    images: [
      {
        url: "/brand/og-main.jpg",
        width: 1200,
        height: 630,
        alt: "AiAon Tech — Intelligent Technology. More Human Life.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AiAon Tech — คลังระบบ Google Apps Script & สื่อการสอน AI โดย ครูอ้น",
    description:
      "เสกงานเอกสารโรงเรียน & งานเรียนให้เสร็จในคลิกเดียว ด้วย 20 ระบบ Google Apps Script สำเร็จรูป, กลุ่มติวสอบครูผู้ช่วย และสื่อการสอน AI",
    images: ["/brand/og-main.jpg"],
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // NOTE: Auth state is resolved client-side inside <Navbar /> so this layout
  // never reads cookies and public pages can be statically cached on the CDN.

  // --- สวิตช์ไฟควบคุมโหมดปิดปรับปรุง ---
  const isMaintenance = process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";

  return (
    <html
      lang="th"
      className={cn("dark", prompt.variable, geist.variable)}
      suppressHydrationWarning
    >
      <body
        className={`${inter.variable} ${prompt.variable} antialiased font-prompt flex flex-col min-h-screen relative`}
        suppressHydrationWarning
      >
        <BrandThemeProvider>
          <LanguageProvider>
          <LineModalProvider>
          <CommandMenuProvider>
          <MarketingPixels />

          {/* ถ้าเปิดโหมด Maintenance จะแสดงแค่หน้า Maintenance เท่านั้น */}
          {isMaintenance ? (
            <Maintenance />
          ) : (
            <>
              {/* ============================================================
                  GLOBAL BACKGROUND LAYER
                  - AnimatedGrid: CSS grid + mouse-reactive cursor glow
                  - Ambient Lights: floating blurred orbs for ambient depth
                  All layers are pointer-events:none so they never block clicks.
              ============================================================ */}

              {/* Animated grid background (full viewport, fixed) */}
              <div data-bg-grid="" className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <MouseGlowGrid />

                {/* Global Ambient Lights — gently animated */}
                <div className="ambient-light-primary w-[600px] h-[600px] top-[-200px] left-[-150px] opacity-70" />
                <div className="ambient-light-secondary w-[500px] h-[500px] top-[20%] right-[-120px] opacity-60" />
                {/* Subtle third orb at bottom for depth */}
                <div className="absolute rounded-full blur-[140px] bg-blue-600/10 pointer-events-none w-[400px] h-[400px] bottom-[-100px] left-1/2 -translate-x-1/2" />
              </div>

              {/* --- Navbar --- */}
              <Navbar />
              <ThemeToggle />
              <FloatingLINEButton />
              <MobileStickyActionBar />

              {/* --- Main Content --- */}
              <main className="grow pt-4 md:pt-8 pb-20 lg:pb-0 relative z-10">
                {children}
              </main>

              {/* ============================================================
                  FOOTER — Warm Premium Editorial V2.0 (TH | EN Bilingual)
              ============================================================ */}
              <SiteFooter />
            </>
          )}

          </CommandMenuProvider>
          </LineModalProvider>
          </LanguageProvider>
        </BrandThemeProvider>
      </body>
    </html>
  );
}