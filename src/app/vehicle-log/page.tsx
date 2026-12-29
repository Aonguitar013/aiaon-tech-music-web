import type { Metadata } from "next";
import { Systems20ShowcaseSection } from "@/components/catalog/Systems20ShowcaseSection";

export const metadata: Metadata = {
  title: "ระบบบันทึกข้อมูลการใช้ยานพาหนะ | Hatyaiwittayalai School",
  description: "ระบบบันทึกสถิติการใช้ยานพาหนะส่วนกลาง โรงเรียนหาดใหญ่วิทยาลัย พัฒนาโดย iAonTechxMusic",
};

export default function VehicleLogPage() {
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzHSv1rNvJ_KF4GjPTu_bh63Dq9x9G_wJxZeOS0MVySpUemjYE9Q37nUvc9jVWJko6Mcg/exec";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-prompt text-[#1E293B]">
      {/* Header section */}
      <div className="space-y-4 mb-8 text-center md:text-left">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
              Vehicle Log System
            </span>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#1E293B] mt-3">
              ระบบบันทึกข้อมูล<span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-blue-500 drop-shadow-[0_0_20px_rgba(6,182,212,0.2)]">การใช้ยานพาหนะ</span>
            </h1>
            <p className="text-slate-500 text-sm max-w-2xl font-light">
              บันทึกเวลาและสถิติการใช้รถส่วนกลาง โรงเรียนหาดใหญ่วิทยาลัย (Hatyaiwittayalai School • Vehicle Department)
            </p>
          </div>

          <div className="flex justify-center md:justify-end shrink-0">
            <a
              href={SCRIPT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-sm transition-all duration-300 hover:scale-[1.02] active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.3)]"
            >
              🚀 เปิดในหน้าต่างใหม่ (Open Fullscreen)
            </a>
          </div>
        </div>
      </div>

      {/* Info Notice & Troubleshooting Panel */}
      <div className="mb-6 p-5 rounded-2xl bg-white border border-amber-200/70 space-y-3">
        <div className="text-teal-700 text-xs flex items-center gap-2 font-medium">
          <span className="flex h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse shrink-0"></span>
          <span>ระบบบันทึกข้อมูลนี้เชื่อมต่อโดยตรงกับฐานข้อมูลคลาวด์ Google Sheets และระบบประมวลผลอัตโนมัติ</span>
        </div>
        
        <div className="text-slate-500 text-[11px] leading-relaxed border-t border-amber-200/70 pt-2.5">
          <p className="font-semibold text-slate-600 mb-1">💡 หากหน้าจอไม่แสดงผล หรือขึ้นสัญลักษณ์ห้ามเข้า (Refused to connect):</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>
              <strong>สาเหตุหลัก:</strong> เกิดจากความปลอดภัยของ Google (X-Frame-Options) หรือเนื่องจากเบราว์เซอร์ของคุณมีการล็อกอินบัญชี Google หลายบัญชีพร้อมกัน (Multi-login) ทำให้ Google บล็อกการแสดงผลใน iframe
            </li>
            <li>
              <strong>วิธีแก้ไขที่ 1:</strong> คลิกปุ่ม <strong>&quot;เปิดในหน้าต่างใหม่&quot;</strong> ด้านบนเพื่อใช้งานโดยตรง (แนะนำ ใช้งานได้ 100%)
            </li>
            <li>
              <strong>วิธีแก้ไขที่ 2:</strong> สำหรับผู้พัฒนาสคริปต์ ให้ใส่โค้ด <code>.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)</code> ในฟังก์ชัน <code>doGet()</code> ของ Apps Script แล้วสั่ง Deploy เวอร์ชันใหม่
            </li>
          </ul>
        </div>
      </div>

      {/* Premium iframe wrapper with cyan glow border */}
      <div className="glass-card p-1 md:p-2 bg-[#FEF9EF] border-teal-200 shadow-[0_0_40px_rgba(6,182,212,0.1)] rounded-2xl overflow-hidden transition-all duration-300 hover:border-cyan-500/30 hover:shadow-[0_0_55px_rgba(6,182,212,0.18)]">
        <div className="relative w-full rounded-xl overflow-hidden border border-amber-200/70 bg-[#FFFDF7]">
          <iframe
            src={SCRIPT_URL}
            className="w-full min-h-[750px] sm:min-h-[850px] border-0"
            allow="geolocation; microphone; camera"
            title="ระบบบันทึกข้อมูลการใช้ยานพาหนะ"
          />
        </div>
      </div>
      
      {/* Decorative Brand Footer */}
      <div className="mt-8 text-center text-slate-500 text-xs">
        <p>iAonTechxMusic Ecosystem · Powered by Google Apps Script</p>
      </div>

      <Systems20ShowcaseSection
        pagePath="/vehicle-log"
        sectionTitle="ชุดระบบยานพาหนะ & แจ้งซ่อมครบวงจร 4 ระบบสำหรับโรงเรียน (DIY / VIP Setup)"
      />
    </div>
  );
}
