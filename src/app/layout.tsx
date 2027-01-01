import type { Metadata } from "next";
import { Prompt, IBM_Plex_Sans_Thai_Looped } from "next/font/google";
import "./globals.css";
import React from "react";
import { cn } from "@/lib/utils";
import { Navbar } from "@/components/layout/Navbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BrandThemeProvider } from "@/components/providers/BrandThemeProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { FloatingLINEButton } from "@/components/ui/FloatingLINEButton";
import { CommandMenuProvider } from "@/components/command-menu/CommandMenuProvider";
import { MobileStickyActionBar } from "@/components/layout/MobileStickyActionBar";
import { LineModalProvider } from "@/components/ui/LineOrderModal";
import Maintenance from "@/components/Maintenance";
import { MarketingPixels } from "@/components/analytics/MarketingPixels";
import { JsonLd } from "@/components/seo/JsonLd";

const GLOBAL_ORG_JSONLD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.aiaon.tech/#organization",
      name: "AiAon Tech (ไอทีง่ายๆ สไตล์ iAon)",
      url: "https://www.aiaon.tech",
      logo: {
        "@type": "ImageObject",
        url: "https://www.aiaon.tech/icon.png",
      },
      founder: { "@id": "https://www.aiaon.tech/#founder" },
      sameAs: [
        "https://www.youtube.com/@aiaontech",
        "https://www.youtube.com/@aiaonedu",
        "https://www.youtube.com/@aiaonstudio",
        "https://www.youtube.com/@aiaonarena",
        "https://lin.ee/poMESoP",
      ],
    },
    {
      "@type": "Person",
      "@id": "https://www.aiaon.tech/#founder",
      name: "จิรวัฒน์ เดชเส้ง",
      alternateName: "ครูอ้น (iAon)",
      jobTitle: "ครูดนตรีสากล ค.ศ.2 (ชำนาญการ) และผู้ก่อตั้ง AiAon Tech",
      url: "https://www.aiaon.tech/about",
      worksFor: {
        "@type": "EducationalOrganization",
        name: "โรงเรียนหาดใหญ่วิทยาลัย",
      },
      sameAs: [
        "https://www.youtube.com/@aiaontech",
        "https://www.youtube.com/@aiaonedu",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.aiaon.tech/#website",
      url: "https://www.aiaon.tech",
      name: "AiAon Tech",
      publisher: { "@id": "https://www.aiaon.tech/#organization" },
      inLanguage: "th-TH",
    },
  ],
};

const prompt = Prompt({
  variable: "--font-prompt",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "thai"],
  display: "swap",
});

const ibmPlexThaiLooped = IBM_Plex_Sans_Thai_Looped({
  variable: "--font-body-thai",
  weight: ["400", "600"],
  subsets: ["thai", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.aiaon.tech"),
  title: {
    default: "AiAon Tech — ซ้อมสอบออนไลน์ 11 สนาม & ระบบโรงเรียน Google Apps Script โดยครูอ้น",
    template: "%s | AiAon Tech",
  },
  description:
    "แพลตฟอร์ม EdTech ไทยโดย ครูอ้น จิรวัฒน์ เดชเส้ง (รร.หาดใหญ่วิทยาลัย): สนามซ้อมสอบออนไลน์ 11 สนาม 5,540+ ข้อ (ก.พ. 2570 e-Exam, ครูผู้ช่วย, นสต., TGAT TCAS70, ม.1/ม.4), ชีตสรุป ShortNote 23 เล่ม, คลัง 21 ระบบโรงเรียน Google Apps Script ซื้อขาดไม่มีรายเดือน, คู่มือ E-Book ว.PA 2570 และสื่อปฐมวัย Edu-Verse แก๊ง 6 แมว",
  alternates: {
    canonical: "./",
  },
  keywords: [
    "AiAon Tech",
    "ไอทีง่ายๆ สไตล์ iAon",
    "ครูอ้น จิรวัฒน์ เดชเส้ง",
    "ซ้อมสอบ ก.พ. 2570 e-Exam",
    "ซ้อมสอบครูผู้ช่วย 2570",
    "ซ้อมสอบ นสต. 2570",
    "ซ้อมสอบ TGAT TCAS70",
    "แนวข้อสอบเข้า ม.1 ม.4 Gifted 2570",
    "ระบบโรงเรียน Google Apps Script",
    "ระบบแจ้งซ่อมโรงเรียน Google Apps Script",
    "ระบบเช็กชื่อนักเรียน Google Sheets QR Code ปพ.5",
    "ห้องสอบออนไลน์กันโกง SCH-EXAMLOCK-01",
    "คู่มือ E-Book ว.PA 2569 2570 DPA",
    "AiAon Edu-Verse สื่อปฐมวัย แก๊ง 6 แมว",
    "ชุดกิจกรรมแก้ลูกติดจอ ฝึกสมอง EF",
    "ชีตสรุปลายมือ ShortNote GoodNotes",
  ],
  authors: [{ name: "จิรวัฒน์ เดชเส้ง", url: "https://www.aiaon.tech/about" }],
  creator: "จิรวัฒน์ เดชเส้ง (ครูอ้น)",
  publisher: "AiAon Tech",
  openGraph: {
    title: "AiAon Tech — ซ้อมสอบออนไลน์ 11 สนาม & ระบบโรงเรียน Google Apps Script โดยครูอ้น",
    description:
      "รวม 11 สนามซ้อมสอบออนไลน์ 5,540+ ข้อ, ชีตสรุปลายมือ 23 เล่ม, คลัง 21 ระบบโรงเรียน GAS ซื้อขาดไม่มีรายเดือน, คู่มือ ว.PA 2570 และสื่อปฐมวัย Edu-Verse แก๊ง 6 แมว",
    url: "https://www.aiaon.tech",
    siteName: "AiAon Tech",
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
    title: "AiAon Tech — ซ้อมสอบออนไลน์ 11 สนาม & ระบบโรงเรียน Google Apps Script โดยครูอ้น",
    description:
      "รวม 11 สนามซ้อมสอบออนไลน์ 5,540+ ข้อ, คลัง 21 ระบบโรงเรียน GAS ซื้อขาด, คู่มือ ว.PA 2570 และสื่อเด็ก Edu-Verse แก๊ง 6 แมว",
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
      className={cn(prompt.variable, ibmPlexThaiLooped.variable)}
      suppressHydrationWarning
    >
      <body
        className="antialiased font-sans flex flex-col min-h-screen relative bg-[#FAF8F5] text-[#1C1917]"
        suppressHydrationWarning
      >
        <JsonLd data={GLOBAL_ORG_JSONLD} />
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
              {/* --- Phase 3.4: 0 KB JS CSS Scroll Progress Ribbon --- */}
              <div className="aiaon-scroll-progress" aria-hidden="true" />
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