"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, User, ArrowRight, ArrowLeft, ExternalLink, Copy, Check } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { login, signup } from "./actions";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { PillarThemeWrapper } from "@/components/layout/PillarThemeWrapper";

function LoginPageContent() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const safeNext =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";
  const isKruRank = safeNext.startsWith("/krurank");
  const isGorPorPro =
    safeNext.startsWith("/GorPorPro") || safeNext.startsWith("/gorporpro");
  const isM1Pro =
    safeNext.startsWith("/M1Pro") || safeNext.startsWith("/m1pro");
  const isPolicePro =
    safeNext.startsWith("/PolicePro") || safeNext.startsWith("/policepro");
  const isM4Pro =
    safeNext.startsWith("/M4Pro") || safeNext.startsWith("/m4pro");
  const isSobTongtin =
    safeNext.startsWith("/SobTongtin") || safeNext.startsWith("/sobtongtin");
  const isOmsinPro =
    safeNext.startsWith("/OmsinPro") || safeNext.startsWith("/omsinpro");
  const isICPro =
    safeNext.startsWith("/ICPro") || safeNext.startsWith("/icpro");
  const isDirectorPro =
    safeNext.startsWith("/DirectorPro") || safeNext.startsWith("/directorpro");
  const isTGATPro =
    safeNext.startsWith("/TGATPro") || safeNext.startsWith("/tgatpro");
  const isKuruPro =
    safeNext.startsWith("/KuruPro") || safeNext.startsWith("/kurupro");
  const isExamApp = isKruRank || isGorPorPro || isM1Pro || isPolicePro || isM4Pro || isSobTongtin || isOmsinPro || isICPro || isDirectorPro || isTGATPro || isKuruPro;

  const [isLogin, setIsLogin] = useState(true);
  const urlError = searchParams.get("error");
  const initialUrlError = (() => {
    switch (urlError) {
      case "line_cancelled":
        return "ยกเลิกการเข้าสู่ระบบด้วย LINE แล้ว สามารถลองใหม่หรือเข้าด้วย Google ได้ครับ";
      case "line_not_configured":
        return "ระบบ LINE Login กำลังรอเปิดใช้งานค่าตัวแปรเซิร์ฟเวอร์ — ใช้ Google หรืออีเมลแทนได้ทันทีครับ";
      case "line_invalid_state":
        return "เซสชันการเข้าสู่ระบบ LINE หมดอายุ กรุณากดเข้าสู่ระบบด้วย LINE ใหม่อีกครั้งครับ";
      case "line_confirm_required":
      case "line_session_failed":
      case "line_token_failed":
      case "line_profile_failed":
      case "line_unexpected_error":
        return "ไม่สามารถเชื่อมต่อบัญชี LINE ได้ชั่วคราว กรุณาลองใหม่หรือเข้าด้วย Google แทนครับ";
      case "auth-code-error":
        return "ไม่สามารถยืนยันการเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้งครับ";
      default:
        return "";
    }
  })();
  const [errorMsg, setErrorMsg] = useState(initialUrlError);
  const [loading, setLoading] = useState(false);
  const [lastProvider, setLastProvider] = useState<"line" | "google" | "email" | null>(null);
  const [inAppBrowser, setInAppBrowser] = useState<"line" | "social" | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem("krurank_last_auth_provider");
        if (saved === "line" || saved === "google" || saved === "email") {
          setLastProvider(saved);
        }
      } catch {
        // Ignore storage access errors in private browsing
      }

      try {
        const ua = navigator.userAgent || "";
        if (/\bLine\//i.test(ua)) {
          setInAppBrowser("line");
        } else if (/\b(FBAN|FBAV|FB_IAB|Instagram|Messenger)\b/i.test(ua)) {
          setInAppBrowser("social");
        }
      } catch {
        // Ignore UA access errors
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const openInExternalBrowser = () => {
    try {
      const targetUrl = new URL(window.location.href);
      targetUrl.searchParams.delete("error");
      targetUrl.searchParams.set("openExternalBrowser", "1");
      window.location.href = targetUrl.toString();
    } catch {
      window.location.href = `${window.location.origin}/login?next=${encodeURIComponent(safeNext)}&openExternalBrowser=1`;
    }
  };

  const copyCurrentUrl = async () => {
    try {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("error");
      cleanUrl.searchParams.delete("openExternalBrowser");
      const text = cleanUrl.toString();

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 3000);
    } catch {
      setErrorMsg("ไม่สามารถคัดลอกลิงก์อัตโนมัติได้ กรุณากดปุ่มจุด 3 จุดมุมขวาบน แล้วเลือก 'เปิดในเบราว์เซอร์' ครับ");
    }
  };

  const rememberProvider = (provider: "line" | "google" | "email") => {
    try {
      window.localStorage.setItem("krurank_last_auth_provider", provider);
    } catch {
      // Ignore storage errors
    }
  };

  const lineLoginHref = `/api/auth/line/start?next=${encodeURIComponent(safeNext)}`;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    rememberProvider("email");

    const formData = new FormData(e.currentTarget);

    // Server action call
    const result = isLogin ? await login(formData) : await signup(formData);

    if (result && result.error) {
      setErrorMsg(result.error);
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (inAppBrowser) {
      setErrorMsg(
        inAppBrowser === "line"
          ? "Google บล็อกการเข้าสู่ระบบในเบราว์เซอร์ของ LINE — แนะนำกด 'เข้าสู่ระบบด้วย LINE' (1 คลิก) หรือกดปุ่ม 'เปิดใน Safari / Chrome' ด้านล่างก่อนใช้ Google ครับ"
          : "Google บล็อกการเข้าสู่ระบบผ่านเบราว์เซอร์ในแอปนี้ — แนะนำกด 'เข้าสู่ระบบด้วย LINE' หรือคัดลอกลิงก์ไปเปิดใน Safari / Chrome ครับ"
      );
      return;
    }
    rememberProvider("google");
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
      },
    });
  };

  return (
    <PillarThemeWrapper pillar="about">
      <div className="min-h-[82vh] pt-10 pb-28 md:py-16 px-4 flex items-center justify-center relative overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-3xl p-7 md:p-10 shadow-sm relative z-10"
        >
          {isExamApp ? (
            <div className="text-center mb-6">
              <div
                className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl mb-4 border ${
                  isKuruPro
                    ? "bg-[#EFF6FF] border-[#93C5FD]"
                    : isTGATPro
                    ? "bg-[#FFF7ED] border-[#FED7AA]"
                    : isDirectorPro
                    ? "bg-[#EEF2FF] border-[#C7D2FE]"
                    : isICPro
                    ? "bg-[#F0FDF4] border-[#BBF7D0]"
                    : isOmsinPro
                    ? "bg-[#FDF2F8] border-[#FBCFE8]"
                    : isSobTongtin
                    ? "bg-[#F5F3FF] border-[#DDD6FE]"
                    : isM4Pro
                    ? "bg-[#CCFBF1] border-[#99F6E4]"
                    : isPolicePro
                    ? "bg-[#FEF2F2] border-[#FECACA]"
                    : isM1Pro
                    ? "bg-[#E0F2FE] border-[#BAE6FD]"
                    : isGorPorPro
                    ? "bg-[#EEF2FF] border-[#C7D2FE]"
                    : "bg-[#EFF6FF] border-[#BFDBFE]"
                }`}
              >
                <img
                  src={
                    isKuruPro
                      ? "/kurupro/assets/icon.webp?v=1"
                      : isTGATPro
                      ? "/tgatpro/assets/icon.webp?v=1"
                      : isDirectorPro
                      ? "/directorpro/assets/icon.webp?v=1"
                      : isICPro
                      ? "/icpro/assets/icon.webp?v=1"
                      : isOmsinPro
                      ? "/omsinpro/assets/icon.webp?v=1"
                      : isSobTongtin
                      ? "/sobtongtin/assets/icon.webp?v=1"
                      : isM4Pro
                      ? "/m4pro/assets/icon.webp?v=4"
                      : isPolicePro
                      ? "/policepro/assets/icon.webp?v=4"
                      : isM1Pro
                      ? "/m1pro/assets/icon.webp?v=4"
                      : isGorPorPro
                      ? "/gorporpro/assets/icon.webp?v=4"
                      : "/krurank/assets/icon.webp?v=3"
                  }
                  alt={isKuruPro ? "โลโก้ KuruPro" : isTGATPro ? "โลโก้ TGATPro" : isDirectorPro ? "โลโก้ DirectorPro" : isICPro ? "โลโก้ ICPro" : isOmsinPro ? "โลโก้ OmsinPro" : isSobTongtin ? "โลโก้ SobTongtin" : isM4Pro ? "โลโก้ M4Pro" : isPolicePro ? "โลโก้ PolicePro" : isM1Pro ? "โลโก้ M1Pro" : isGorPorPro ? "โลโก้ GorPorPro" : "โลโก้ KruRank"}
                  className="w-8 h-8 rounded-lg object-cover bg-white border border-[#E2E8F0]"
                />
                <div className="text-left">
                  <div className="font-prompt font-extrabold text-base leading-tight text-[#0F172A]">
                    {isKuruPro ? (
                      <>
                        Kuru<span className="text-[#1D4ED8]">Pro</span>
                      </>
                    ) : isTGATPro ? (
                      <>
                        TGAT<span className="text-[#C2410C]">Pro</span>
                      </>
                    ) : isDirectorPro ? (
                      <>
                        Director<span className="text-[#312E81]">Pro</span>
                      </>
                    ) : isICPro ? (
                      <>
                        IC<span className="text-[#166534]">Pro</span>
                      </>
                    ) : isOmsinPro ? (
                      <>
                        Omsin<span className="text-[#BE185D]">Pro</span>
                      </>
                    ) : isSobTongtin ? (
                      <>
                        Sob<span className="text-[#5B21B6]">Tongtin</span>
                      </>
                    ) : isM4Pro ? (
                      <>
                        M4<span className="text-[#0F766E]">Pro</span>
                      </>
                    ) : isPolicePro ? (
                      <>
                        Police<span className="text-[#7F1D1D]">Pro</span>
                      </>
                    ) : isM1Pro ? (
                      <>
                        M1<span className="text-[#0369A1]">Pro</span>
                      </>
                    ) : isGorPorPro ? (
                      <>
                        GorPor<span className="text-[#1E3A8A]">Pro</span>
                      </>
                    ) : (
                      <>
                        Kru<span className="text-[#2563EB]">Rank</span>
                      </>
                    )}
                  </div>
                  <div className="font-prompt text-[11px] text-[#475569] leading-tight">
                    {isKuruPro
                      ? "สนามซ้อมสอบใบอนุญาตประกอบวิชาชีพครู (คุรุสภา) • โดยครูอ้น AiAon Tech"
                      : isTGATPro
                      ? "สนามซ้อมสอบ TGAT 1-2-3 เข้ามหาวิทยาลัย (TCAS) • โดยครูอ้น AiAon Tech"
                      : isDirectorPro
                      ? "สนามซ้อมสอบผู้บริหารสถานศึกษา (รอง ผอ./ผอ. สพฐ.) • โดยครูอ้น AiAon Tech"
                      : isICPro
                      ? "สนามซ้อมสอบ IC License (P1 ก.ล.ต.) • โดยครูอ้น AiAon Tech"
                      : isOmsinPro
                      ? "สนามซ้อมสอบธนาคารออมสิน (GSB) • โดยครูอ้น AiAon Tech"
                      : isSobTongtin
                      ? "สนามซ้อมสอบท้องถิ่น ภาค ก (อปท.) • โดยครูอ้น AiAon Tech"
                      : isM4Pro
                      ? "สนามซ้อมสอบเข้า ม.4 • โดยครูอ้น AiAon Tech"
                      : isPolicePro
                      ? "สนามซ้อมสอบนายสิบตำรวจ นสต. • โดยครูอ้น AiAon Tech"
                      : isM1Pro
                      ? "สนามซ้อมสอบเข้า ม.1 • โดยครูอ้น AiAon Tech"
                      : isGorPorPro
                      ? "สนามซ้อมสอบ ก.พ. ภาค ก • โดยครูอ้น AiAon Tech"
                      : "สนามซ้อมสอบครูผู้ช่วย • โดยครูอ้น AiAon Tech"}
                  </div>
                </div>
              </div>
              <h1 className="font-prompt text-xl md:text-2xl font-extrabold text-[#0F172A] mb-2 leading-snug">
                {isKuruPro
                  ? "KuruPro — สนามซ้อมสอบใบอนุญาตประกอบวิชาชีพครู (คุรุสภา)"
                  : isTGATPro
                  ? "TGATPro — สนามซ้อมสอบ TGAT 1-2-3 เข้ามหาวิทยาลัย (TCAS)"
                  : isDirectorPro
                  ? "DirectorPro — สนามซ้อมสอบผู้บริหารสถานศึกษา (สพฐ.)"
                  : isICPro
                  ? "ICPro — สนามซ้อมสอบ IC License (P1 ก.ล.ต.)"
                  : isOmsinPro
                  ? "OmsinPro — สนามซ้อมสอบธนาคารออมสิน (GSB)"
                  : isSobTongtin
                  ? "SobTongtin — สนามซ้อมสอบท้องถิ่น ภาค ก (อปท.)"
                  : isM4Pro
                  ? "M4Pro — สนามซ้อมสอบเข้า ม.4"
                  : isPolicePro
                  ? "PolicePro — สนามซ้อมสอบนายสิบตำรวจ (นสต.)"
                  : isM1Pro
                  ? "M1Pro — สนามซ้อมสอบเข้า ม.1"
                  : isGorPorPro
                  ? "GorPorPro — สนามซ้อมสอบ ก.พ. ภาค ก"
                  : "KruRank — สนามซ้อมสอบครูผู้ช่วย"}
              </h1>
              <p className="text-[#475569] text-xs md:text-sm font-prompt leading-relaxed">
                ซิงค์ประวัติการซ้อม ข้อที่พลาดบ่อย คั่นหน้า และสิทธิ์ PRO ไว้ใช้งานได้ทั้งมือถือและคอมฯ
              </p>
              <div className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-prompt font-semibold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1 rounded-full">
                <img src="/brand/aiaon-tech-mark.svg" alt="AiAon Tech" width={18} height={11} className="h-[11px] w-auto" />
                <span>บัญชีเดียวปลอดภัยในเครือ <strong>AiAon Tech</strong> • ใช้ได้ครบ 9 สนามสอบ</span>
              </div>
            </div>
          ) : (
            <div className="text-center mb-8">
              <Link href="/" className="inline-flex items-center gap-2.5 mb-5">
                <svg aria-hidden="true" width="32" height="26" viewBox="0 0 64 52" className="shrink-0">
                  <circle cx="15" cy="8" r="6" fill="#22D3EE" />
                  <path d="M10 19h13L10 49H0zm6 30L36 5q5-7 10 0l18 44H50L40 24 29 49z" fill="#2563EB" />
                  <path d="M34 36h13l6 13H43z" fill="#0EA5E9" />
                </svg>
                <span className="font-prompt text-xl font-bold tracking-tight text-[#0F172A]">
                  AiAon <span className="text-[#2563EB]">Tech</span>
                </span>
              </Link>
              <h1 className="font-prompt text-2xl md:text-3xl font-bold text-[#0F172A] mb-2">
                {isLogin ? "ยินดีต้อนรับกลับมา" : "สร้างบัญชีใหม่"}
              </h1>
              <p className="text-[#475569] text-sm font-prompt">
                {isLogin
                  ? "เข้าสู่ระบบเพื่อเข้าสู่ Dashboard ของคุณ"
                  : "เข้าร่วมชุมชนนักสร้างสรรค์เทคโนโลยีการศึกษา"}
              </p>
            </div>
          )}

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-sm mb-6 font-prompt text-center font-medium">
              {errorMsg}
            </div>
          )}

          {isExamApp && (
            <>
              {lastProvider && (
                <div className="mb-3.5 rounded-2xl bg-[#FEF9EF] border border-[#FDE68A] px-3.5 py-2.5 text-xs text-[#78350F] font-prompt leading-relaxed flex items-start gap-2">
                  <span aria-hidden="true" className="shrink-0">💡</span>
                  <span>
                    ล่าสุดเครื่องนี้เข้าสู่ระบบด้วย{" "}
                    <strong className="text-[#92400E]">
                      {lastProvider === "line" ? "LINE" : lastProvider === "google" ? "Google" : "อีเมล"}
                    </strong>{" "}
                    — แนะนำใช้ช่องทางเดิมเพื่อให้สิทธิ์ PRO และสถิติต่อเนื่องครับ
                  </span>
                </div>
              )}

              <div className="space-y-2.5">
                <a
                  href={lineLoginHref}
                  onClick={() => rememberProvider("line")}
                  className={`relative w-full min-h-[52px] bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt font-extrabold text-[13px] sm:text-sm py-3 px-3.5 rounded-2xl transition-colors flex justify-center items-center gap-2 cursor-pointer shadow-sm whitespace-nowrap ${
                    lastProvider === "line" ? "ring-2 ring-[#052E16] ring-offset-2" : ""
                  }`}
                >
                  <span className="w-7 h-7 rounded-full bg-white text-[#06C755] flex items-center justify-center shrink-0 font-extrabold text-xs">
                    LINE
                  </span>
                  <span>เข้าสู่ระบบด้วย LINE (แนะนำ · 1 คลิก)</span>
                  {lastProvider === "line" && (
                    <span className="ml-1 text-[10px] font-extrabold bg-[#052E16] text-white px-2 py-0.5 rounded-full">
                      ล่าสุด
                    </span>
                  )}
                </a>

                <button
                  onClick={handleGoogleLogin}
                  type="button"
                  className={`relative w-full min-h-[52px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-prompt font-bold text-[13px] sm:text-sm py-3 px-3.5 rounded-2xl transition-colors flex justify-center items-center gap-2 cursor-pointer shadow-sm whitespace-nowrap ${
                    lastProvider === "google" ? "ring-2 ring-[#F59E0B] ring-offset-2" : ""
                  }`}
                >
                  <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shrink-0">
                    <FcGoogle className="w-5 h-5" />
                  </span>
                  <span>
                    {inAppBrowser
                      ? "เข้าด้วย Google (ต้องเปิดใน Safari/Chrome)"
                      : "เข้าสู่ระบบด้วย Google (1 คลิก)"}
                  </span>
                  {lastProvider === "google" && !inAppBrowser && (
                    <span className="ml-1 text-[10px] font-extrabold bg-[#FEF3C7] text-[#78350F] px-2 py-0.5 rounded-full">
                      ล่าสุด
                    </span>
                  )}
                </button>
              </div>

              {inAppBrowser && (
                <div className="mt-3 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] p-3.5 text-left font-prompt">
                  <div className="text-xs font-bold text-[#0C4A6E] mb-1 flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#0284C7]" />
                    <span>
                      {inAppBrowser === "line"
                        ? "กำลังเปิดผ่านเบราว์เซอร์ในแอป LINE"
                        : "กำลังเปิดผ่านเบราว์เซอร์ในแอปโซเชียล"}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#334155] leading-relaxed mb-2.5">
                    กดปุ่มสีเขียว <strong className="text-[#052E16]">เข้าสู่ระบบด้วย LINE</strong> ด้านบนได้ทันทีครับ หรือหากต้องการเข้าด้วย Google กดเปิดในเบราว์เซอร์หลักได้เลย:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {inAppBrowser === "line" && (
                      <button
                        type="button"
                        onClick={openInExternalBrowser}
                        className="flex-1 min-w-[150px] min-h-[38px] px-3 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span>เปิดใน Safari / Chrome</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={copyCurrentUrl}
                      className={`${
                        inAppBrowser === "line" ? "px-3" : "w-full px-3.5"
                      } min-h-[38px] py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer`}
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                          <span className="text-[#059669]">คัดลอกลิงก์แล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#475569] shrink-0" />
                          <span>
                            {inAppBrowser === "line"
                              ? "คัดลอกลิงก์"
                              : "คัดลอกลิงก์ไปเปิดใน Safari / Chrome"}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
              <p className="text-center text-xs text-[#64748B] font-prompt mt-2.5 leading-relaxed">
                ปลอดภัย ไม่ต้องจำรหัสผ่าน • สิทธิ์ PRO / เครดิตผูกตามช่องทางที่เข้าสู่ระบบ (LINE และ Google แยกบัญชีกัน)
              </p>

              <div className="my-6 relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E2E8F0]" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-white text-[#64748B] font-prompt">หรือเข้าสู่ระบบด้วยอีเมล</span>
                </div>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="hidden" name="next" value={safeNext} />
            {!isLogin && (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-[#64748B]" />
                </div>
                <input
                  type="text"
                  name="fullName"
                  required
                  className="w-full bg-[#FAF8F5] border border-[#E2E8F0] rounded-xl pl-10 pr-4 py-3 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition-all font-prompt text-sm"
                  placeholder="ชื่อ-นามสกุล"
                />
              </div>
            )}

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Mail className="h-4 w-4 text-[#64748B]" />
              </div>
              <input
                type="email"
                name="email"
                required
                className="w-full bg-[#FAF8F5] border border-[#E2E8F0] rounded-xl pl-10 pr-4 py-3 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition-all font-prompt text-sm"
                placeholder="อีเมลของคุณ"
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Lock className="h-4 w-4 text-[#64748B]" />
              </div>
              <input
                type="password"
                name="password"
                required
                className="w-full bg-[#FAF8F5] border border-[#E2E8F0] rounded-xl pl-10 pr-4 py-3 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition-all font-prompt text-sm"
                placeholder="รหัสผ่าน"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full font-prompt font-semibold py-3 rounded-xl transition-colors flex justify-center items-center gap-2 group disabled:opacity-50 cursor-pointer shadow-xs ${
                isExamApp
                  ? "bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1]"
                  : "bg-[#0F172A] hover:bg-[#1E293B] text-white"
              }`}
            >
              {loading ? "กำลังดำเนินการ..." : isLogin ? "เข้าสู่ระบบด้วยอีเมล" : "สมัครสมาชิก"}
              {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          {!isExamApp && (
            <>
              <div className="mt-7 relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E2E8F0]" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-white text-[#64748B] font-prompt">หรือใช้งานผ่าน</span>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <a
                  href={lineLoginHref}
                  className="w-full bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt font-extrabold py-3 rounded-xl transition-colors flex justify-center items-center gap-2.5 cursor-pointer shadow-2xs text-sm"
                >
                  <span className="px-1.5 py-0.5 rounded bg-white text-[#06C755] text-[11px] font-extrabold">LINE</span>
                  <span>เข้าสู่ระบบด้วย LINE</span>
                </a>
                <button
                  onClick={handleGoogleLogin}
                  type="button"
                  className="w-full bg-white hover:bg-[#FAF8F5] border border-[#E2E8F0] text-[#0F172A] font-prompt font-semibold py-3 rounded-xl transition-colors flex justify-center items-center gap-3 cursor-pointer shadow-2xs"
                >
                  <FcGoogle className="w-5 h-5" />{" "}
                  {inAppBrowser ? "Google (ต้องเปิดใน Safari/Chrome)" : "Google (OAuth)"}
                </button>
              </div>
              {inAppBrowser && (
                <div className="mt-3 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] p-3 text-left font-prompt">
                  <p className="text-[11px] text-[#334155] leading-relaxed mb-2">
                    หากต้องการเข้าด้วย Google กรุณาเปิดหน้านี้ใน Safari / Chrome:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {inAppBrowser === "line" && (
                      <button
                        type="button"
                        onClick={openInExternalBrowser}
                        className="flex-1 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span>เปิดใน Safari / Chrome</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={copyCurrentUrl}
                      className="px-3 min-h-[36px] py-1.5 rounded-lg bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#059669]" />
                          <span className="text-[#059669]">คัดลอกแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#475569]" />
                          <span>คัดลอกลิงก์</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          <p className="mt-6 text-center text-[#475569] text-sm font-prompt">
            {isLogin ? "ยังไม่มีบัญชีใช่ไหม? " : "มีบัญชีอยู่แล้วใช่ไหม? "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              type="button"
              className="text-[#2563EB] hover:text-[#1D4ED8] font-semibold underline underline-offset-4 cursor-pointer"
            >
              {isLogin ? "สมัครเลยที่นี่" : "เข้าสู่ระบบ"}
            </button>
          </p>

          {isExamApp && (
            <div className="mt-5 pt-4 border-t border-[#E2E8F0] text-center">
              <a
                href={isKuruPro ? "/KuruPro" : isTGATPro ? "/TGATPro" : isDirectorPro ? "/DirectorPro" : isICPro ? "/ICPro" : isOmsinPro ? "/OmsinPro" : isSobTongtin ? "/SobTongtin" : isM4Pro ? "/M4Pro" : isPolicePro ? "/PolicePro" : isM1Pro ? "/M1Pro" : isGorPorPro ? "/GorPorPro" : "/krurank"}
                className="inline-flex items-center gap-1.5 text-xs font-prompt font-semibold text-[#475569] hover:text-[#1D4ED8] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isKuruPro ? "กลับหน้าซ้อมสอบ KuruPro" : isTGATPro ? "กลับหน้าซ้อมสอบ TGATPro" : isDirectorPro ? "กลับหน้าซ้อมสอบ DirectorPro" : isICPro ? "กลับหน้าซ้อมสอบ ICPro" : isOmsinPro ? "กลับหน้าซ้อมสอบ OmsinPro" : isSobTongtin ? "กลับหน้าซ้อมสอบ SobTongtin" : isM4Pro ? "กลับหน้าซ้อมสอบ M4Pro" : isPolicePro ? "กลับหน้าซ้อมสอบ PolicePro" : isM1Pro ? "กลับหน้าซ้อมสอบ M1Pro" : isGorPorPro ? "กลับหน้าซ้อมสอบ GorPorPro" : "กลับหน้าซ้อมสอบ KruRank"}</span>
              </a>
            </div>
          )}
        </motion.div>
      </div>
    </PillarThemeWrapper>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <PillarThemeWrapper pillar="about">
          <div className="min-h-[82vh] py-16 px-4 flex items-center justify-center">
            <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-3xl p-8 text-center font-prompt text-sm text-[#475569]">
              กำลังโหลดหน้าเข้าสู่ระบบ...
            </div>
          </div>
        </PillarThemeWrapper>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
