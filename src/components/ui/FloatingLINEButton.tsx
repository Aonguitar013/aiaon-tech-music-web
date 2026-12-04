"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FaLine } from "react-icons/fa6";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { getLineOrderUrl } from "@/lib/line";
import { useSiteLang, type SiteLang } from "@/components/providers/LanguageProvider";

function getContextLineConfig(pathname: string, lang: SiteLang): {
  badge: string;
  label: string;
  message: string;
} {
  const isEn = lang === "en";
  if (pathname.startsWith("/edu")) {
    return {
      badge: isEn ? "AiAon Edu-Verse · Kids Media" : "AiAon Edu-Verse สื่อเด็กเล็ก",
      label: isEn ? "Consult / Order Kids Books & Stories" : "ปรึกษา / สั่งสื่อเด็กไร้จอ & นิทาน",
      message: isEn
        ? "Hi Kru Aon! I'm interested in AiAon Edu-Verse screen-free activity books & storybooks. Could you recommend a set for my child? 🐾🙏"
        : "สวัสดีครับครูอ้น สนใจสื่อกิจกรรมไร้จอ & นิทานภาพแก๊ง 6 แมว AiAon Edu-Verse ครับ รบกวนแนะนำชุดที่เหมาะกับวัยลูกด้วยครับ 🐾🙏",
    };
  }
  if (pathname.startsWith("/playbook")) {
    return {
      badge: "AI Teacher Playbook 100 Prompts",
      label: isEn ? "Get Magic Link to Unlock Playbook" : "ขอ Magic Link ปลดล็อกคู่มือครู",
      message: isEn
        ? "Hi Kru Aon! I'd like the Magic Link to unlock THE AI TEACHER PLAYBOOK (100 Prompts) 📘🙏"
        : "สวัสดีครับครูอ้น ขอรับ Magic Link ปลดล็อกคู่มือครู THE AI TEACHER PLAYBOOK (100 Prompts) ครับ 📘🙏",
    };
  }
  if (pathname.startsWith("/ebooks")) {
    return {
      badge: "AiAon E-Books (Vol. 1–5)",
      label: isEn ? "Order E-Books / AI Teacher Boxset" : "สั่งซื้อ E-Book / Boxset ครู AI",
      message: isEn
        ? "Hi Kru Aon! I'm interested in ordering THE AI TEACHER MASTERY SERIES (Vol. 1–5) / E-Books 📘🙏"
        : "สวัสดีครับครูอ้น สนใจสั่งซื้อ E-Book ซีรีส์ THE AI TEACHER MASTERY SERIES (Vol. 1–5) / คลัง E-Book ครูไทยครับ รบกวนขอรายละเอียดและวิธีสั่งซื้อด้วยครับ 📘🙏",
    };
  }
  if (pathname.startsWith("/line-stickers")) {
    return {
      badge: isEn ? "AiAon Studio · 3D Stickers" : "AiAon Studio สติกเกอร์ 3D",
      label: isEn ? "Order Custom 3D LINE Stickers / Emoji" : "สั่งทำสติกเกอร์ LINE / อิโมจิ 3D",
      message: isEn
        ? "Hi Kru Aon! I'm interested in ordering custom 3D LINE Stickers / LINE Emoji from photos 🎨🙏"
        : "สวัสดีครับครูอ้น สนใจสั่งทำสติกเกอร์ LINE 3D / LINE Emoji คาแรกเตอร์ส่วนตัวครับ รบกวนขอรายละเอียดแพ็กเกจด้วยครับ 🎨🙏",
    };
  }
  if (pathname.startsWith("/ai-caretaker")) {
    return {
      badge: "AI Caretaker VIP",
      label: isEn ? "Book 24/7 AI Assistant Setup" : "จองคิวติดตั้ง AI เลขาส่วนตัว",
      message: isEn
        ? "Hi Kru Aon! I'm interested in booking the AI Caretaker VIP 24/7 assistant setup 🙏"
        : "สวัสดีครับครูอ้น สนใจบริการติดตั้งระบบ AI ผู้ช่วยส่วนตัวดูแลเครื่อง 24 ชม. (AI Caretaker VIP) อยากปรึกษาสเปกคอมและแพ็กเกจที่เหมาะสมครับ 🙏",
    };
  }
  if (pathname.startsWith("/teacher-prep")) {
    return {
      badge: isEn ? "AiAon Prep · Teacher Exam" : "AiAon Prep ครูผู้ช่วย",
      label: isEn ? "Join VIP Exam Prep Group" : "สมัคร VIP ติวสอบ / รับข้อสอบ",
      message: isEn
        ? "Hi Kru Aon! I'm interested in joining the AiAon Prep Telegram VIP group 🙏"
        : "สวัสดีครับครูอ้น สนใจเข้ากลุ่มติวสอบครูผู้ช่วย Telegram VIP และคลังข้อสอบของ AiAon Prep ครับ รบกวนขอรายละเอียดการสมัครด้วยครับ 🙏",
    };
  }
  if (pathname.startsWith("/music-store") || pathname.startsWith("/music-templates")) {
    return {
      badge: "AiAon Music Studio",
      label: isEn ? "Order BGM / Custom Song Production" : "สั่งซื้อเพลง / จ้างทำเพลงใหม่",
      message: isEn
        ? "Hi Kru Aon! I'm interested in royalty-free BGM or custom song production 🎵🙏"
        : "สวัสดีครับครูอ้น สนใจสั่งซื้อเพลงลิขสิทธิ์ (Commercial Audio) / สอบถามเรทสั่งทำเพลงประจำโรงเรียนและองค์กร (Custom Song) ครับ 🎵🙏",
    };
  }
  if (pathname.startsWith("/bundles")) {
    return {
      badge: "VIP Bundle Deals",
      label: isEn ? "Consult Value Bundle Packages" : "ปรึกษาแพ็กเกจเหมาสุดคุ้ม",
      message: isEn
        ? "Hi Kru Aon! I'd like to ask about VIP Bundle Deals for schools/teams 🙏"
        : "สวัสดีครับครูอ้น สนใจโปรโมชันมัดรวมระบบ (VIP Bundle Deals) อยากปรึกษาว่าควรเลือกแพ็กเกจไหนให้เหมาะกับโรงเรียนครับ 🙏",
    };
  }
  if (pathname.startsWith("/digital-vault")) {
    return {
      badge: isEn ? "Digital Vault · 20 Systems" : "Digital Vault 20 ระบบ",
      label: isEn ? "Consult / Order School Systems" : "สอบถาม / สั่งซื้อระบบครู",
      message: isEn
        ? "Hi Kru Aon! I'm browsing Digital Vault (20 Systems) and would like to inquire about ordering & VIP Setup 🙏"
        : "สวัสดีครับครูอ้น กำลังดูคลังระบบอัตโนมัติ (Digital Vault 20 ระบบ) อยากปรึกษาการเลือกซื้อระบบและออปชันติดตั้งพร้อมใช้ (VIP Setup) ครับ 🙏",
    };
  }
  if (pathname.startsWith("/student-vault")) {
    return {
      badge: isEn ? "Student Hub · 3D Portfolio" : "Student Hub คลังนักเรียน",
      label: isEn ? "Order 3D Portfolio / AI Guide" : "สั่งซื้อเว็บพอร์ต / คัมภีร์ AI",
      message: isEn
        ? "Hi Kru Aon! I'm interested in the 3D Web Portfolio / Student Vault tools 🙏"
        : "สวัสดีครับครูอ้น สนใจระบบในคลังนักเรียน (เว็บพอร์ตฟอลิโอ TCAS 3D / ระบบเช็คการบ้าน / คัมภีร์ AI) รบกวนขอคำแนะนำและวิธีสั่งซื้อครับ 🙏",
    };
  }
  if (pathname.startsWith("/services")) {
    return {
      badge: "Custom Dev & Speaker",
      label: isEn ? "Hire Custom Dev / Invite Speaker" : "จ้างพัฒนาระบบ / เชิญวิทยากร",
      message: isEn
        ? "Hi Kru Aon! I'd like to inquire about custom web app development or inviting you as an AI workshop speaker 🙏"
        : "สวัสดีครับครูอ้น สนใจจ้างพัฒนาระบบ Web App ตามสั่ง / เชิญเป็นวิทยากรอบรม AI ให้กับหน่วยงาน รบกวนขอใบเสนอราคาและคิวว่างครับ 🙏",
    };
  }
  if (pathname.startsWith("/freebies")) {
    return {
      badge: isEn ? "Freebies Vault (0 THB)" : "คลังของแจกฟรี",
      label: isEn ? "Get Freebies Unlock Code" : "ขอรหัสปลดล็อกไฟล์ฟรี",
      message: isEn
        ? "Hi Kru Aon! I'm reaching out from the Freebies page for the unlock code and download links 🎁🙏"
        : "สวัสดีครับครูอ้น ทักมาจากหน้าคลังของแจกฟรี (Freebies) รบกวนขอรหัสผ่านปลดล็อกและลิงก์ดาวน์โหลดโค้ดฟรีครับ 🎁🙏",
    };
  }
  if (pathname.startsWith("/about")) {
    return {
      badge: isEn ? "Contact Kru Aon" : "ติดต่อครูอ้น",
      label: isEn ? "Say Hi / Consult Projects" : "ทักทาย / สอบถามระบบ",
      message: isEn
        ? "Hi Kru Aon! I read your story on aiaon.tech and would like to connect regarding digital systems or collaborations 🙏"
        : "สวัสดีครับครูอ้น ติดตามผลงานจากหน้าเกี่ยวกับเรา สนใจปรึกษาเรื่องระบบดิจิทัล / งานรีวิวและวิทยากรครับ 🙏",
    };
  }

  return {
    badge: "AiAon Tech (@deu6776s)",
    label: isEn ? "Free Consultation / Ask Kru Aon" : "ปรึกษาระบบ / สอบถามฟรี",
    message: isEn
      ? "Hi Kru Aon! I visited www.aiaon.tech and would like to ask about your school automation systems, audio, or AI services 🙏"
      : "สวัสดีครับครูอ้น เข้ามาชมเว็บไซต์ www.aiaon.tech สนใจปรึกษาเรื่องระบบอัตโนมัติสำหรับโรงเรียน / เพลงลิขสิทธิ์ / บริการ AI ครับ 🙏",
  };
}

export function FloatingLINEButton() {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const pathname = usePathname() || "/";
  const { lang } = useSiteLang();

  // Show button after a short delay for better UX
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const { badge, label, message } = getContextLineConfig(pathname, lang);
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

