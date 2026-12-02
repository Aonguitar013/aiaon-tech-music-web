import type { Metadata } from "next";
import { GoMobileHubView } from "@/components/go/GoMobileHubView";

export const metadata: Metadata = {
  title: "ศูนย์รวมลิงก์ AiAon Hub — ของแจกฟรี สื่อเด็ก & ระบบโรงเรียน",
  description:
    "หน้าหลักฉบับมือถือของ AiAon Tech (ครูอ้น) — รวมของแจกฟรี 80 หน้า คู่มือ AI ครู 100 คำสั่ง สื่อเด็ก Edu-Verse และ 20 ระบบโรงเรียน GAS 0฿/เดือน",
  openGraph: {
    title: "AiAon Hub — ศูนย์รวมสื่อการสอน & ระบบโรงเรียน โดย ครูอ้น",
    description:
      "กดรับของแจกฟรี 0฿ • สื่อเด็ก Edu-Verse • คู่มือครู AI • 20 ระบบโรงเรียน GAS ครบจบในหน้าเดียว",
    url: "https://www.aiaon.tech/go",
    images: [{ url: "/images/go/go-hero-scene.webp", width: 1280, height: 720 }],
  },
};

export default function GoHubPage() {
  return <GoMobileHubView />;
}
