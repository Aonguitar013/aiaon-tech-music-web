"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FaLine } from "react-icons/fa6";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { getLineOrderUrl } from "@/lib/line";

function getContextLineConfig(pathname: string): {
  badge: string;
  label: string;
  message: string;
} {
  if (pathname.startsWith("/edu")) {
    return {
      badge: "AiAon Edu-Verse สื่อเด็กเล็ก",
      label: "ปรึกษา / สั่งสื่อเด็กไร้จอ & นิทาน",
      message:
        "สวัสดีครับครูอ้น สนใจสื่อกิจกรรมไร้จอ & นิทานภาพแก๊ง 6 แมว AiAon Edu-Verse ครับ รบกวนแนะนำชุดที่เหมาะกับวัยลูกด้วยครับ 🐾🙏",
    };
  }
  if (pathname.startsWith("/playbook")) {
    return {
      badge: "AI Teacher Playbook 100 Prompts",
      label: "ขอ Magic Link ปลดล็อกคู่มือครู",
      message:
        "สวัสดีครับครูอ้น ขอรับ Magic Link ปลดล็อกคู่มือครู THE AI TEACHER PLAYBOOK (100 Prompts) ครับ 📘🙏",
    };
  }
  if (pathname.startsWith("/ebooks")) {
    return {
      badge: "AiAon E-Books (Vol. 1–5)",
      label: "สั่งซื้อ E-Book / Boxset ครู AI",
      message:
        "สวัสดีครับครูอ้น สนใจสั่งซื้อ E-Book ซีรีส์ THE AI TEACHER MASTERY SERIES (Vol. 1–5) / คลัง E-Book ครูไทยครับ รบกวนขอรายละเอียดและวิธีสั่งซื้อด้วยครับ 📘🙏",
    };
  }
  if (pathname.startsWith("/line-stickers")) {
    return {
      badge: "AiAon Studio สติกเกอร์ 3D",
      label: "สั่งทำสติกเกอร์ LINE / อิโมจิ 3D",
      message:
        "สวัสดีครับครูอ้น สนใจสั่งทำสติกเกอร์ LINE 3D / LINE Emoji คาแรกเตอร์ส่วนตัวครับ รบกวนขอรายละเอียดแพ็กเกจด้วยครับ 🎨🙏",
    };
  }
  if (pathname.startsWith("/ai-caretaker")) {
    return {
      badge: "AI Caretaker VIP",
      label: "จองคิวติดตั้ง AI เลขาส่วนตัว",
      message:
        "สวัสดีครับครูอ้น สนใจบริการติดตั้งระบบ AI ผู้ช่วยส่วนตัวดูแลเครื่อง 24 ชม. (AI Caretaker VIP) อยากปรึกษาสเปกคอมและแพ็กเกจที่เหมาะสมครับ 🙏",
    };
  }
  if (pathname.startsWith("/teacher-prep")) {
    return {
      badge: "AiAon Prep ครูผู้ช่วย",
      label: "สมัคร VIP ติวสอบ / รับข้อสอบ",
      message:
        "สวัสดีครับครูอ้น สนใจเข้ากลุ่มติวสอบครูผู้ช่วย Telegram VIP และคลังข้อสอบของ AiAon Prep ครับ รบกวนขอรายละเอียดการสมัครด้วยครับ 🙏",
    };
  }
  if (pathname.startsWith("/music-store") || pathname.startsWith("/music-templates")) {
    return {
      badge: "AiAon Music Studio",
      label: "สั่งซื้อเพลง / จ้างทำเพลงใหม่",
      message:
        "สวัสดีครับครูอ้น สนใจสั่งซื้อเพลงลิขสิทธิ์ (Commercial Audio) / สอบถามเรทสั่งทำเพลงประจำโรงเรียนและองค์กร (Custom Song) ครับ 🎵🙏",
    };
  }
  if (pathname.startsWith("/bundles")) {
    return {
      badge: "VIP Bundle Deals",
      label: "ปรึกษาแพ็กเกจเหมาสุดคุ้ม",
      message:
        "สวัสดีครับครูอ้น สนใจโปรโมชันมัดรวมระบบ (VIP Bundle Deals) อยากปรึกษาว่าควรเลือกแพ็กเกจไหนให้เหมาะกับโรงเรียนครับ 🙏",
    };
  }
  if (pathname.startsWith("/digital-vault")) {
    return {
      badge: "Digital Vault 20 ระบบ",
      label: "สอบถาม / สั่งซื้อระบบครู",
      message:
        "สวัสดีครับครูอ้น กำลังดูคลังระบบอัตโนมัติ (Digital Vault 20 ระบบ) อยากปรึกษาการเลือกซื้อระบบและออปชันติดตั้งพร้อมใช้ (VIP Setup) ครับ 🙏",
    };
  }
  if (pathname.startsWith("/student-vault")) {
    return {
      badge: "Student Hub คลังนักเรียน",
      label: "สั่งซื้อเว็บพอร์ต / คัมภีร์ AI",
      message:
        "สวัสดีครับครูอ้น สนใจระบบในคลังนักเรียน (เว็บพอร์ตฟอลิโอ TCAS 3D / ระบบเช็คการบ้าน / คัมภีร์ AI) รบกวนขอคำแนะนำและวิธีสั่งซื้อครับ 🙏",
    };
  }
  if (pathname.startsWith("/services")) {
    return {
      badge: "Custom Dev & Speaker",
      label: "จ้างพัฒนาระบบ / เชิญวิทยากร",
      message:
        "สวัสดีครับครูอ้น สนใจจ้างพัฒนาระบบ Web App ตามสั่ง / เชิญเป็นวิทยากรอบรม AI ให้กับหน่วยงาน รบกวนขอใบเสนอราคาและคิวว่างครับ 🙏",
    };
  }
  if (pathname.startsWith("/freebies")) {
    return {
      badge: "คลังของแจกฟรี",
      label: "ขอรหัสปลดล็อกไฟล์ฟรี",
      message:
        "สวัสดีครับครูอ้น ทักมาจากหน้าคลังของแจกฟรี (Freebies) รบกวนขอรหัสผ่านปลดล็อกและลิงก์ดาวน์โหลดโค้ดฟรีครับ 🎁🙏",
    };
  }
  if (pathname.startsWith("/about")) {
    return {
      badge: "ติดต่อครูอ้น",
      label: "ทักทาย / สอบถามระบบ",
      message:
        "สวัสดีครับครูอ้น ติดตามผลงานจากหน้าเกี่ยวกับเรา สนใจปรึกษาเรื่องระบบดิจิทัล / งานรีวิวและวิทยากรครับ 🙏",
    };
  }

  return {
    badge: "AiAon Tech (@deu6776s)",
    label: "ปรึกษาระบบ / สอบถามฟรี",
    message:
      "สวัสดีครับครูอ้น เข้ามาชมเว็บไซต์ www.aiaon.tech สนใจปรึกษาเรื่องระบบอัตโนมัติสำหรับโรงเรียน / เพลงลิขสิทธิ์ / บริการ AI ครับ 🙏",
  };
}

export function FloatingLINEButton() {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const pathname = usePathname() || "/";

  // Show button after a short delay for better UX
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const { badge, label, message } = getContextLineConfig(pathname);
  const lineHref = getLineOrderUrl(message);

  if (pathname === "/go") {
    return null;
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 50 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="hidden lg:flex fixed bottom-6 right-6 z-40 items-center gap-2 group pointer-events-auto print:hidden"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Tooltip text — Brand Bible V2.0 Warm Editorial */}
          <AnimatePresence>
            {isHovered && (
              <motion.div
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                className="bg-white/95 backdrop-blur-md text-[#0F172A] border border-[#E2E8F0] px-4 py-2.5 rounded-2xl text-xs font-prompt shadow-[0_10px_28px_rgba(15,23,42,0.12)] select-none flex flex-col gap-0.5"
              >
                <span className="inline-flex items-center gap-1.5 font-bold text-[#059669] text-xs tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#06C755] shrink-0" />
                  {badge}
                </span>
                <span className="text-[#334155] font-medium">{label}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating Circle Button */}
          <a
            href={lineHref}
            data-line-title={badge}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="relative flex items-center justify-center w-14 h-14 min-h-[44px] rounded-full bg-[#06C755] hover:bg-[#05b34c] text-white border-2 border-white transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_8px_24px_rgba(6,199,85,0.34)] cursor-pointer"
          >
            {/* Subtle status ring */}
            <span className="absolute -inset-1 rounded-full bg-[#06C755] opacity-20 animate-pulse pointer-events-none" />

            <FaLine className="w-8 h-8 text-white drop-shadow-xs" />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

