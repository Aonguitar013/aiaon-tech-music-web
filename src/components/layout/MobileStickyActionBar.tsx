"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Gift, Database, MessageCircle } from "lucide-react";
import { FaLine } from "react-icons/fa6";
import { useCommandMenu } from "@/components/command-menu/CommandMenuProvider";
import { getLineOrderUrl } from "@/lib/line";

export function MobileStickyActionBar() {
  const pathname = usePathname() || "/";
  const { open: openCommandMenu } = useCommandMenu();

  // Dynamic context-aware LINE CTA button config
  const lineConfig = useMemo(() => {
    if (pathname.startsWith("/edu")) {
      return {
        label: "สั่งสื่อเด็ก",
        message: "สวัสดีครับครูอ้น สนใจสื่อกิจกรรมไร้จอ & นิทานภาพแก๊ง 6 แมว AiAon Edu-Verse ครับ รบกวนแนะนำชุดที่เหมาะกับวัยลูกด้วยครับ 🐾🙏",
      };
    }
    if (pathname.startsWith("/ebooks")) {
      return {
        label: "สั่ง E-Book",
        message: "สวัสดีครับครูอ้น สนใจสั่งซื้อ E-Book สื่อการสอน AI ครับ รบกวนขอรายละเอียดและวิธีสั่งซื้อด้วยครับ 🙏",
      };
    }
    if (pathname.startsWith("/freebies")) {
      return {
        label: "รับไฟล์ฟรี",
        message: "สวัสดีครับครูอ้น ขอรับรหัสปลดล็อกและลิงก์ดาวน์โหลดคลังของแจกฟรี (Freebies) ครับ 🎁🙏",
      };
    }
    if (pathname.startsWith("/bundles")) {
      return {
        label: "สั่งแพ็กเกจ",
        message: "สวัสดีครับครูอ้น สนใจโปรโมชัน VIP Bundle Deals อยากปรึกษาแพ็กเกจเหมาที่เหมาะกับโรงเรียนครับ 🙏",
      };
    }
    if (pathname.startsWith("/student-vault")) {
      return {
        label: "สั่งทำพอร์ต",
        message: "สวัสดีครับครูอ้น สนใจบริการสร้างเว็บพอร์ตฟอลิโอ 3D TCAS สำหรับนักเรียนครับ 🙏",
      };
    }
    if (pathname.startsWith("/music-store") || pathname.startsWith("/music-templates")) {
      return {
        label: "สั่งเพลง AI",
        message: "สวัสดีครับครูอ้น สนใจสั่งซื้อเพลงลิขสิทธิ์ / เพลงช่วยจำสอบครูผู้ช่วย Suno AI ครับ 🎵🙏",
      };
    }
    if (pathname.startsWith("/teacher-prep")) {
      return {
        label: "สมัครติวสอบ",
        message: "สวัสดีครับครูอ้น สนใจสมัครเข้ากลุ่ม Telegram VIP ติวสอบครูผู้ช่วย AiAon Prep ครับ 🙏",
      };
    }
    if (pathname.startsWith("/services") || pathname.startsWith("/ai-caretaker")) {
      return {
        label: "จองคิว AI",
        message: "สวัสดีครับครูอ้น สนใจบริการ AI Caretaker / จ้างพัฒนาระบบพิเศษ ปรึกษาคิวติดตั้งครับ 🙏",
      };
    }
    if (pathname.startsWith("/saas") || pathname.startsWith("/digital-vault")) {
      return {
        label: "สั่งซื้อระบบ",
        message: "สวัสดีครับครูอ้น สนใจสั่งซื้อระบบ Google Apps Script จากคลัง Digital Vault ครับ 🙏",
      };
    }

    return {
      label: "ทักแชต LINE",
      message: "สวัสดีครับครูอ้น สนใจปรึกษาระบบอัตโนมัติ / นวัตกรรมโรงเรียน จากเว็บไซต์ aiaon.tech ครับ 🙏",
    };
  }, [pathname]);

  const lineHref = getLineOrderUrl(lineConfig.message);
  const isEdu = pathname.startsWith("/edu");

  if (pathname === "/go") {
    return null;
  }

  return (
    <aside
      aria-label="เมนูลัดบนมือถือ"
      className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl border-t px-3 py-2 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] font-prompt print:hidden ${
        isEdu
          ? "bg-[#FFFDF7]/95 border-amber-200/90"
          : "bg-[#FAF8F5]/95 border-slate-200/90"
      }`}
    >
      <div className="max-w-md mx-auto flex items-center justify-between gap-1.5">
        {/* 1. Home */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 active:scale-90 ${
            pathname === "/"
              ? "text-sky-700 font-bold bg-sky-100/80"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 font-medium">หน้าแรก</span>
        </Link>

        {/* 2. Quick Search (Command Menu Trigger) */}
        <button
          type="button"
          onClick={openCommandMenu}
          aria-label="ค้นหาด่วน (Ctrl+K)"
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-all duration-200 active:scale-90 cursor-pointer"
        >
          <div className="relative">
            <Search className="w-5 h-5 text-sky-600" />
            <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-sky-500 animate-ping opacity-75" />
          </div>
          <span className="text-[10px] mt-0.5 text-sky-700 font-semibold">ค้นหา</span>
        </button>

        {/* 3. Freebies with FREE Badge */}
        <Link
          href="/freebies"
          className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 active:scale-90 ${
            pathname.startsWith("/freebies")
              ? "text-rose-700 font-bold bg-rose-100/80"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
          }`}
        >
          <div className="relative">
            <Gift className="w-5 h-5 text-rose-600" />
            <span className="absolute -top-1 -right-2.5 px-1 py-[0.5px] rounded-full text-[8px] font-black bg-rose-600 text-white shadow-xs">
              FREE
            </span>
          </div>
          <span className="text-[10px] mt-0.5 font-medium">แจกฟรี</span>
        </Link>

        {/* 4. Digital Vault / Edu Hub */}
        <Link
          href={isEdu ? "/edu" : "/digital-vault"}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 active:scale-90 ${
            pathname.startsWith("/digital-vault") ||
            pathname.startsWith("/saas") ||
            isEdu
              ? isEdu
                ? "text-amber-800 font-bold bg-amber-100/80"
                : "text-blue-700 font-bold bg-blue-100/80"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
          }`}
        >
          <Database className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 font-medium">
            {isEdu ? "15 เล่ม" : "20 ระบบ"}
          </span>
        </Link>

        {/* 5. High-Converting LINE OA CTA Button (Brand V2.0 WCAG AA) */}
        <a
          href={lineHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={lineConfig.label}
          className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-xs shadow-sm shadow-emerald-600/20 active:scale-95 transition-all duration-200 shrink-0 select-none ml-1 cursor-pointer"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#052E16] opacity-50" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#052E16]" />
          </span>
          <FaLine className="w-4 h-4 text-[#052E16]" />
          <span className="whitespace-nowrap">{lineConfig.label}</span>
        </a>
      </div>
    </aside>
  );
}
