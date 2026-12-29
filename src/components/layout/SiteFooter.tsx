"use client";

import Link from "next/link";
import { FaYoutube, FaTiktok, FaFacebook, FaLine } from "react-icons/fa6";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import { getLineOrderUrl } from "@/lib/line";

export function SiteFooter() {
  const { t } = useSiteLang();

  const lineHref = getLineOrderUrl(
    t(
      "สวัสดีครับครูอ้น ติดต่อสอบถามข้อมูลระบบดิจิทัล / เพลงลิขสิทธิ์ / บริการ AI จากเว็บไซต์ www.aiaon.tech ครับ 🙏",
      "Hi Kru Aon! I'm reaching out from www.aiaon.tech regarding your digital systems, kids media, audio, or AI services 🙏"
    )
  );

  return (
    <footer
      id="footer"
      data-aiaon-shell=""
      className="border-t border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B] mt-24 py-14 relative overflow-hidden z-10"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-10 text-left relative z-10 w-full">
        {/* Brand */}
        <div className="space-y-3.5 md:col-span-1">
          <Link href="/" aria-label="AiAon Tech" className="inline-block">
            <img
              src="/brand/svg/aiaon-tech_lockup_tagline_fullcolor-on-light.svg"
              alt="AiAon Tech — Intelligent Technology. More Human Life."
              className="h-11 w-auto"
            />
          </Link>
          <p className="text-[#475569] text-sm font-prompt leading-relaxed">
            {t(
              "สตูดิโอนวัตกรรม สื่อการสอน และงานดนตรี โดย ครูอ้น (Teacher · Musician · Maker)",
              "EdTech automation, printable kids media & music studio by Kru Aon (Teacher · Musician · Maker)"
            )}
          </p>
        </div>

        {/* 4-Pillar Quick Links */}
        <div className="space-y-3">
          <h3 className="text-[#0F172A] font-bold font-prompt text-sm uppercase tracking-wider">
            {t("Ecosystem Pillars", "Ecosystem Pillars")}
          </h3>
          <ul className="space-y-2 text-[#475569] text-sm font-prompt">
            <li>
              <Link href="/digital-vault" className="hover:text-[#2563EB] transition-colors">
                {t("01 ระบบงานครู (Digital Vault 20 ระบบ)", "01 Teacher Systems (Digital Vault)")}
              </Link>
            </li>
            <li>
              <Link href="/ebooks" className="hover:text-[#2563EB] transition-colors">
                {t("01 คลัง E-Book ครู AI & ว.PA", "01 AI Teacher E-Books & Research")}
              </Link>
            </li>
            <li>
              <a href="/krurank" className="hover:text-[#0F766E] transition-colors">
                {t("02 สนามซ้อมสอบครูผู้ช่วย (KruRank)", "02 Teacher Exam Simulator (KruRank)")}
              </a>
            </li>
            <li>
              <a href="/GorPorPro" className="hover:text-[#1E3A8A] transition-colors">
                {t("02 สนามซ้อมสอบ ก.พ. ภาค ก (GorPorPro)", "02 OCSC Part A Simulator (GorPorPro)")}
              </a>
            </li>
            <li>
              <a href="/PolicePro" className="hover:text-[#7F1D1D] transition-colors">
                {t("02 สนามซ้อมสอบนายสิบตำรวจ (PolicePro)", "02 Police NCO Simulator (PolicePro)")}
              </a>
            </li>
            <li>
              <a href="/M1Pro" className="hover:text-[#0369A1] transition-colors">
                {t("02 สนามซ้อมสอบเข้า ม.1 (M1Pro)", "02 M.1 Entrance Simulator (M1Pro)")}
              </a>
            </li>
            <li>
              <a href="/M4Pro" className="hover:text-[#0F766E] transition-colors">
                {t("02 สนามซ้อมสอบเข้า ม.4 (M4Pro)", "02 M.4 Entrance Simulator (M4Pro)")}
              </a>
            </li>
            <li>
              <Link href="/teacher-prep" className="hover:text-[#0F766E] transition-colors">
                {t("02 ติวสอบครูผู้ช่วย & เพลงจำ พ.ร.บ.", "02 Teacher Prep & Study Songs")}
              </Link>
            </li>
            <li>
              <Link href="/edu" className="hover:text-[#92400E] transition-colors">
                {t("03 สื่อเด็กเล็ก Hybrid QR (AiAon Edu-Verse)", "03 Hybrid QR Kids Media (Edu-Verse)")}
              </Link>
            </li>
            <li>
              <Link href="/line-stickers" className="hover:text-[#6D28D9] transition-colors">
                {t("04 สตูดิโอ & งานสร้างสรรค์ — สติกเกอร์ LINE 3D (AiAon Studio)", "04 Studio & Creative — 3D LINE Stickers (Studio)")}
              </Link>
            </li>
            <li>
              <Link href="/music-store" className="hover:text-[#0F766E] transition-colors">
                {t("04 สตูดิโอ & งานสร้างสรรค์ — ร้านเพลงช่วยจำ & BGM ว.PA", "04 Studio & Creative — Mnemonic Songs & Royalty-Free BGM")}
              </Link>
            </li>
          </ul>
        </div>

        {/* Resources & Legal */}
        <div className="space-y-3">
          <h3 className="text-[#0F172A] font-bold font-prompt text-sm uppercase tracking-wider">
            {t("คลัง & นโยบาย", "Resources & Legal")}
          </h3>
          <ul className="space-y-2 text-[#475569] text-sm font-prompt">
            <li>
              <Link href="/bundles" className="hover:text-[#2563EB] transition-colors">
                {t("แพ็กเกจเหมาสุดคุ้ม (Bundles)", "Value Bundles (Save 51%)")}
              </Link>
            </li>
            <li>
              <Link href="/freebies" className="hover:text-[#92400E] transition-colors">
                {t("ของแจกฟรี (Freebies)", "Freebies Vault (0 THB)")}
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#0F172A] transition-colors">
                {t("เกี่ยวกับครูอ้น (About AiAon)", "About Kru Aon")}
              </Link>
            </li>
            <li>
              <a href="/brand/AiAon_Brand_Kit_v2.0.zip" download className="hover:text-[#2563EB] transition-colors">
                {t("ดาวน์โหลด Brand Kit V2.0 (.ZIP)", "Download Brand Kit V2.0 (.ZIP)")}
              </a>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[#0F172A] transition-colors">
                {t("เงื่อนไขการใช้งาน (Terms)", "Terms of Service")}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-[#0F172A] transition-colors">
                {t("นโยบายความเป็นส่วนตัว (PDPA)", "Privacy Policy (PDPA)")}
              </Link>
            </li>
            <li>
              <Link href="/refund" className="hover:text-[#0F172A] transition-colors">
                {t("นโยบายการคืนเงิน (Refund)", "Refund Policy")}
              </Link>
            </li>
          </ul>
        </div>

        {/* Social */}
        <div className="space-y-3">
          <h3 className="text-[#0F172A] font-bold font-prompt text-sm uppercase tracking-wider">
            {t("Connect With iAon", "Connect With iAon")}
          </h3>
          <div className="flex gap-2.5">
            <a
              href="https://www.youtube.com/@aiaontech"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[#475569] hover:text-red-600 hover:border-red-200 transition-all shadow-2xs"
              title="YouTube"
              aria-label="YouTube"
            >
              <FaYoutube className="w-5 h-5" />
            </a>
            <a
              href="https://www.tiktok.com/@aiaontech"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:border-slate-300 transition-all shadow-2xs"
              title="TikTok"
              aria-label="TikTok"
            >
              <FaTiktok className="w-5 h-5" />
            </a>
            <a
              href="https://www.facebook.com/iAontech"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#2563EB] hover:border-blue-200 transition-all shadow-2xs"
              title="Facebook"
              aria-label="Facebook"
            >
              <FaFacebook className="w-5 h-5" />
            </a>
            <a
              href={lineHref}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-[#06C755] text-[#052E16] hover:bg-[#05b34c] transition-all shadow-2xs"
              title="LINE OA (@deu6776s)"
              aria-label="LINE OA (@deu6776s)"
            >
              <FaLine className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>

      {/* Copyright & Legal Links Bar */}
      <div className="border-t border-[#E2E8F0] mt-10 pt-6 px-4 sm:px-6 md:pr-28 pb-32 md:pb-8 text-[#64748B] font-prompt text-xs relative z-10 flex flex-col md:flex-row items-center justify-between gap-4 max-w-[1240px] mx-auto">
        <p suppressHydrationWarning>
          © {new Date().getFullYear()} AiAon Tech Ecosystem · One Universe, Different Worlds.
        </p>
        <div className="flex items-center gap-5">
          <Link href="/terms" className="hover:text-[#0F172A] transition-colors">
            {t("เงื่อนไขการใช้งาน", "Terms")}
          </Link>
          <span>•</span>
          <Link href="/privacy" className="hover:text-[#0F172A] transition-colors">
            {t("PDPA", "Privacy")}
          </Link>
          <span>•</span>
          <Link href="/refund" className="hover:text-[#0F172A] transition-colors">
            {t("นโยบายคืนเงิน", "Refund")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
