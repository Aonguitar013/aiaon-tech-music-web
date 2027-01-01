"use client";

import { useState, useMemo, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import generatePayload from "promptpay-qr";
import { createClient } from "@/utils/supabase/client";
import {
  Upload,
  CheckCircle2,
  Smartphone,
  Info,
  Wrench,
  ShieldCheck,
  MessageSquare,
  ArrowRight,
  Download,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { getLineOrderUrl } from "@/lib/line";

interface SlipUploaderProps {
  itemId: string;
  itemType: "course" | "product";
  productTitle: string;
  basePriceNumber: number;
  basePriceText: string;
  vipSetupPrice: number;
  userId: string;
}

const PROMPTPAY_ID = "0987262942";
const PROMPTPAY_DISPLAY = "098-726-2942";

type VerifyStep = 0 | 1 | 2 | 3;

const VERIFY_STEPS = [
  { step: 1 as const, label: "กำลังอ่านสลิป", desc: "อัปโหลดและสแกน Mini-QR" },
  { step: 2 as const, label: "ยืนยันยอดแล้ว", desc: "ตรวจสอบยอดโอนและบัญชีปลายทาง" },
  { step: 3 as const, label: "กดรับไฟล์/สิทธิ์ได้เลย", desc: "ปลดล็อกสิทธิ์ดาวน์โหลดทันที" },
];

export function SlipUploader({
  itemId,
  itemType,
  productTitle,
  basePriceNumber,
  basePriceText,
  vipSetupPrice,
  userId,
}: SlipUploaderProps) {
  const [includeVipSetup, setIncludeVipSetup] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [verifyStep, setVerifyStep] = useState<VerifyStep>(0);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [aiApproved, setAiApproved] = useState(false);
  const [signedDeliveryUrl, setSignedDeliveryUrl] = useState<string | null>(null);
  const [backupOneDriveUrl, setBackupOneDriveUrl] = useState<string | null>(null);
  const [unlockedCodes, setUnlockedCodes] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedPromptPay, setCopiedPromptPay] = useState(false);
  const [qrSaved, setQrSaved] = useState(false);

  const qrWrapperRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const totalAmount = useMemo(() => {
    return includeVipSetup ? basePriceNumber + vipSetupPrice : basePriceNumber;
  }, [includeVipSetup, basePriceNumber, vipSetupPrice]);

  const promptPayPayload = useMemo(() => {
    try {
      return generatePayload(PROMPTPAY_ID, { amount: totalAmount });
    } catch {
      return `00020101021129370016A00000067701011101130066${PROMPTPAY_ID.substring(1)}5802TH5303764540${totalAmount}5802TH6304`;
    }
  }, [totalAmount]);

  const lineSetupMessage = useMemo(() => {
    const orderRef = orderId ? ` | Order ID: ${orderId}` : "";
    return `สวัสดีครับครูอ้น ผมสั่งซื้อระบบ "${productTitle}" (ยอด ${totalAmount.toLocaleString("th-TH")} ฿${orderRef}) ${includeVipSetup ? "พร้อมเลือกบริการ VIP Setup ให้ครูอ้นติดตั้งให้" : ""} เรียบร้อยแล้วครับ นี่คือข้อมูลสำหรับขึ้นระบบครับ:`;
  }, [productTitle, totalAmount, includeVipSetup, orderId]);

  const lineRecoveryMessage = useMemo(() => {
    const orderRef = orderId ? orderId : `TEMP-${itemId}`;
    return `สวัสดีครับครูอ้น ระบบตรวจสลิปอัตโนมัติแจ้งให้ช่วยตรวจสอบเพิ่มเติมครับ\n• Order ID: ${orderRef}\n• สินค้า: ${productTitle}\n• ยอดโอน: ${totalAmount.toLocaleString("th-TH")} ฿\n(แนบสลิปโอนเงินในแชตนี้ครับ)`;
  }, [orderId, itemId, productTitle, totalAmount]);

  const handleCopyPromptPay = async () => {
    try {
      await navigator.clipboard.writeText(PROMPTPAY_ID);
      setCopiedPromptPay(true);
      setTimeout(() => setCopiedPromptPay(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveQrImage = () => {
    const svgEl = qrWrapperRef.current?.querySelector("svg");
    if (!svgEl) return;

    const svgData = new XMLSerializer().serializeToString(svgEl);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      const width = 640;
      const height = 820;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        return;
      }

      // Warm card background
      ctx.fillStyle = "#FAF8F5";
      ctx.fillRect(0, 0, width, height);

      // Top brand bar
      ctx.fillStyle = "#1E40AF";
      ctx.fillRect(0, 0, width, 110);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 28px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PromptPay QR • AiAon Tech", width / 2, 52);
      ctx.font = "20px sans-serif";
      ctx.fillStyle = "#DBEAFE";
      ctx.fillText("ชื่อบัญชี: นายจิรวัฒน์ เดชเส้ง (098-726-2942)", width / 2, 86);

      // White QR frame
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(90, 145, 460, 460);
      ctx.strokeStyle = "#E7E2DA";
      ctx.lineWidth = 3;
      ctx.strokeRect(90, 145, 460, 460);
      ctx.drawImage(img, 120, 175, 400, 400);

      // Amount & Product caption
      ctx.fillStyle = "#1C1917";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText(`ยอดชำระ ${totalAmount.toLocaleString("th-TH")} บาท`, width / 2, 668);

      ctx.fillStyle = "#57534E";
      ctx.font = "20px sans-serif";
      const safeTitle = productTitle.length > 42 ? `${productTitle.slice(0, 42)}…` : productTitle;
      ctx.fillText(safeTitle, width / 2, 712);

      ctx.fillStyle = "#1E40AF";
      ctx.font = "18px sans-serif";
      ctx.fillText("สแกนผ่านแอปธนาคารใดก็ได้ แล้วอัปโหลดสลิปที่ www.aiaon.tech", width / 2, 764);

      const pngUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `AiAon-PromptPay-${totalAmount}THB.png`;
      link.href = pngUrl;
      link.click();

      URL.revokeObjectURL(url);
      setQrSaved(true);
      setTimeout(() => setQrSaved(false), 2500);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
    };

    img.src = url;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    setError(null);
    setStatusMessage(null);
    setUploading(true);
    setVerifyStep(1);
    const file = e.target.files[0];

    const fileExt = file.name.split(".").pop() || "png";
    const fileName = `${userId}-${Date.now()}.${fileExt}`;

    try {
      // 1. Upload to Storage
      const { error: uploadError } = await supabase.storage
        .from("payment_slips")
        .upload(fileName, file, { cacheControl: "3600", upsert: false });

      if (uploadError) throw uploadError;

      // 2. Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("payment_slips").getPublicUrl(fileName);

      // 3. Create Order Record with total amount & setup note
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const orderPayload: Record<string, any> = {
        user_id: userId,
        amount: `${totalAmount} ฿` + (includeVipSetup ? " (รวมบริการ VIP Setup)" : ""),
        slip_url: publicUrl,
        status: "pending",
      };
      if (itemType === "course") {
        orderPayload.course_id = itemId;
      } else {
        orderPayload.product_id = itemId;
      }

      const { data: insertedOrder, error: insertError } = await supabase
        .from("orders")
        .insert([orderPayload])
        .select()
        .single();

      if (insertError) throw insertError;

      const createdOrderId = insertedOrder?.id ? String(insertedOrder.id) : null;
      if (createdOrderId) {
        setOrderId(createdOrderId);
      }

      setVerifyStep(2);

      // 4. Trigger 5-Layer Server-Side Slip Verification
      let isAiVerified = false;
      try {
        const verifyRes = await fetch("/api/checkout/verify-slip", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: createdOrderId,
            slipUrl: publicUrl,
            expectedAmount: totalAmount,
          }),
        });
        const verifyData = await verifyRes.json().catch(() => ({}));

        if (
          !verifyRes.ok ||
          verifyData.status === "rejected" ||
          verifyData.status === "payment_qr" ||
          verifyData.status === "not_a_slip"
        ) {
          setError(
            verifyData.error ||
              verifyData.message ||
              "ระบบอ่านสลิปไม่ผ่าน กรุณาตรวจสอบว่าเป็นภาพสลิปโอนเงินฉบับเต็มที่มี Mini-QR ชัดเจน หรือส่งสลิปให้ครูอ้นช่วยตรวจทาง LINE ได้ทันทีครับ"
          );
          return;
        }

        if (verifyData.verified) {
          isAiVerified = true;
          setVerifyStep(3);
          if (verifyData.deliveryUrl) {
            setSignedDeliveryUrl(verifyData.deliveryUrl);
          }
          if (verifyData.extraOneDriveLink) {
            setBackupOneDriveUrl(verifyData.extraOneDriveLink);
          }
          if (Array.isArray(verifyData.unlockedCodes)) {
            setUnlockedCodes(verifyData.unlockedCodes);
          }
        } else if (verifyData.message) {
          setStatusMessage(verifyData.message);
        }
      } catch (vErr) {
        console.warn("AI Verification call failed, fallback to manual approval:", vErr);
      }

      setAiApproved(isAiVerified);
      setSuccess(true);
    } catch (err: unknown) {
      console.error("Upload error: ", err);
      setError(
        "เกิดข้อผิดพลาดระหว่างอัปโหลดสลิป กรุณาลองอัปโหลดอีกครั้ง หรือส่งสลิปให้ครูอ้นช่วยตรวจทาง LINE @deu6776s ได้เลยครับ"
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const PRODUCT_DOWNLOAD_LINKS: Record<string, string> = {
    AONE02: "https://1drv.ms/f/c/ce3ad5ba004eb0c7/IgATR6et6O-BS61MuoKMqj_GAYU-TtWQfIJanJqGekSkGbk?e=AaoHOh",
    AONA07: "https://1drv.ms/f/c/ce3ad5ba004eb0c7/IgDJlCMMPrrsT41Ts0p0_mG3ARQDzg2jFhgxYKp8p5n6gNA?e=X8Nj74",
    AONE12: "https://1drv.ms/f/c/ce3ad5ba004eb0c7/IgD_Jr6rfSsxSpAKzMlvYwa0AUZTGXnV_mi0Q5WW4ra9jKI?e=6afyzo",
  };
  const matchedDownloadUrl = Object.entries(PRODUCT_DOWNLOAD_LINKS).find(([k]) =>
    productTitle.includes(k)
  )?.[1];
  const directDownloadUrl =
    signedDeliveryUrl ||
    matchedDownloadUrl ||
    (itemType === "course" ? `/dashboard/academy/${itemId}` : `/dashboard/marketplace/${itemId}`);
  const secondaryOneDriveUrl = backupOneDriveUrl || matchedDownloadUrl || null;

  const renderThreeStepBar = (activeStep: VerifyStep, hasError = false) => (
    <div
      aria-label="สถานะการตรวจสอบสลิป 3 ขั้นตอน"
      className="w-full rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-4"
    >
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {VERIFY_STEPS.map((item) => {
          const isCompleted = !hasError && (activeStep > item.step || (success && aiApproved));
          const isCurrent = activeStep === item.step && !isCompleted;
          return (
            <li
              key={item.step}
              className={cn(
                "flex items-start gap-2.5 rounded-xl border p-3 transition-colors",
                isCompleted
                  ? "border-emerald-200 bg-emerald-50/80"
                  : isCurrent && hasError
                  ? "border-amber-300 bg-amber-50/90"
                  : isCurrent
                  ? "border-blue-300 bg-[#EFF6FF]"
                  : "border-[#E7E2DA] bg-white"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold font-prompt tabular-nums",
                  isCompleted
                    ? "bg-emerald-600 text-white"
                    : isCurrent && hasError
                    ? "bg-amber-600 text-white"
                    : isCurrent
                    ? "bg-[#1E40AF] text-white"
                    : "bg-stone-200 text-[#57534E]"
                )}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isCurrent && uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  item.step
                )}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold font-prompt text-[#1C1917] leading-snug">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[11px] text-[#57534E] leading-snug">
                  {item.desc}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );

  if (success) {
    return (
      <div className="w-full rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-10 shadow-sm space-y-6">
        {renderThreeStepBar(aiApproved ? 3 : 2, false)}

        <div className="flex flex-col items-center justify-center text-center space-y-4 pt-2">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-prompt text-[#1C1917]">
              {aiApproved
                ? "ยืนยันยอดแล้ว! กดรับไฟล์/สิทธิ์ได้เลย"
                : "ได้รับสลิปเรียบร้อยแล้ว (กำลังรอตรวจยืนยัน)"}
            </h2>
            {orderId && (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E2DA] px-3 py-1 font-mono text-xs font-semibold text-[#57534E]">
                Order ID: {orderId}
              </p>
            )}
            <p className="text-[#57534E] text-sm sm:text-base max-w-xl mx-auto leading-[1.7] whitespace-pre-line">
              {aiApproved ? (
                <>
                  ระบบ SlipOK ตรวจสอบยอด{" "}
                  <strong className="text-emerald-700 tabular-nums">
                    {totalAmount.toLocaleString("th-TH")} ฿
                  </strong>{" "}
                  และบัญชีปลายทางถูกต้องแล้ว ปลดล็อกสิทธิ์ดาวน์โหลด{" "}
                  <span className="text-[#1C1917] font-bold">{productTitle}</span> ให้คุณทันทีครับ
                </>
              ) : statusMessage ? (
                statusMessage
              ) : (
                <>
                  ระบบบันทึกคำสั่งซื้อยอด{" "}
                  <strong className="text-[#1E40AF] tabular-nums">
                    {totalAmount.toLocaleString("th-TH")} ฿
                  </strong>{" "}
                  เรียบร้อยแล้ว หากต้องการใช้งานด่วน สามารถกดปุ่มด้านล่างเพื่อส่งสลิปให้ครูอ้นช่วยตรวจทาง LINE ได้ทันทีครับ
                </>
              )}
            </p>
          </div>

          {aiApproved && (
            <div className="w-full max-w-lg space-y-3 pt-2">
              <a
                href={directDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl bg-[#1E40AF] hover:bg-blue-800 text-white font-prompt font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <Download className="w-5 h-5" />
                <span>
                  ดาวน์โหลดชุดไฟล์ติดตั้งทันที ({unlockedCodes.length > 0 ? `${unlockedCodes.join(", ")}.ZIP` : ".ZIP"})
                </span>
              </a>
              {secondaryOneDriveUrl && secondaryOneDriveUrl !== directDownloadUrl && (
                <a
                  href={secondaryOneDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#1E40AF] font-prompt text-sm font-semibold transition-colors"
                >
                  <span>ลิงก์สำรอง OneDrive</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              )}
              <Link
                href={itemType === "course" ? `/dashboard/academy/${itemId}` : `/dashboard/marketplace/${itemId}`}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#FAF8F5] hover:bg-stone-100 border border-[#E7E2DA] text-[#1C1917] font-prompt text-sm font-semibold transition-colors"
              >
                <span>ไปที่หน้ารายละเอียดและคู่มือ</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {includeVipSetup && (
            <div className="w-full max-w-lg p-5 rounded-2xl bg-[#FEF3E2] border border-amber-200 text-left space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#B45309] text-white text-xs font-prompt font-bold uppercase">
                  บริการ VIP SETUP
                </span>
                <span className="text-xs text-[#9A3412] font-prompt font-semibold">
                  ขั้นตอนถัดไปสำหรับคุณ
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                กดปุ่มด้านล่างเพื่อส่ง <strong>อีเมล Gmail</strong> และ <strong>ไฟล์รายชื่อนักเรียน/บุคลากร</strong> ให้ครูอ้นใน LINE OA เพื่อเริ่มขึ้นระบบให้ทันทีครับ
              </p>
              <a
                href={getLineOrderUrl(lineSetupMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] py-3.5 px-4 rounded-xl bg-[#007A36] hover:bg-emerald-800 text-white font-prompt font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-5 h-5" />
                <span>ส่งรายชื่อ &amp; Gmail ให้ครูอ้นทาง LINE @deu6776s</span>
              </a>
            </div>
          )}

          {!aiApproved && (
            <div className="w-full max-w-lg rounded-2xl border border-amber-200 bg-[#FEF3E2]/70 p-5 text-left space-y-3">
              <p className="text-sm font-bold font-prompt text-[#1C1917]">
                ต้องการรับไฟล์ด่วน หรืออยากให้ครูอ้นช่วยตรวจสลิปให้ทันที?
              </p>
              <a
                href={getLineOrderUrl(lineRecoveryMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#007A36] hover:bg-emerald-800 text-white font-prompt font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>ส่งสลิปนี้ให้ครูอ้นช่วยตรวจทาง LINE @deu6776s</span>
              </a>
              <Link
                href="/dashboard/marketplace"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E7E2DA] bg-white px-4 py-2.5 text-xs font-semibold font-prompt text-[#1C1917] hover:bg-stone-50"
              >
                <span>กลับสู่หน้าคลังสินค้า</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 3-Step Reassuring Progress Bar (Toss-style) */}
      {renderThreeStepBar(verifyStep, Boolean(error))}

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Left QR Code Area */}
        <div className="flex-1 flex flex-col items-center justify-center rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-xs">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] border border-blue-200 px-3 py-1 text-xs font-bold font-prompt text-[#1E40AF] mb-3">
            <Smartphone className="w-3.5 h-3.5" />
            <span>สแกนจ่ายผ่าน QR PromptPay</span>
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold font-prompt text-[#1C1917] text-center">
            นายจิรวัฒน์ เดชเส้ง
          </h3>
          <p className="text-xs sm:text-sm text-[#57534E] mt-1 mb-5 text-center">
            พร้อมเพย์:{" "}
            <strong className="text-[#1E40AF] tabular-nums">{PROMPTPAY_DISPLAY}</strong>{" "}
            • SCB: <strong className="text-[#1C1917] tabular-nums">850-290019-4</strong>
          </p>

          {/* QR Code Container */}
          <div
            ref={qrWrapperRef}
            className="bg-white p-4 rounded-2xl border-2 border-[#E7E2DA] shadow-xs"
          >
            <QRCodeSVG
              value={promptPayPayload}
              size={224}
              bgColor="#ffffff"
              fgColor="#000000"
              level="M"
              includeMargin={false}
              className="rounded-lg"
            />
          </div>

          {/* Action Buttons: Save QR + Copy PromptPay Number */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 w-full max-w-[300px]">
            <button
              type="button"
              onClick={handleSaveQrImage}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E40AF] hover:bg-blue-800 px-4 py-2.5 text-xs sm:text-sm font-bold font-prompt text-white transition-colors cursor-pointer"
            >
              {qrSaved ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              <span>{qrSaved ? "บันทึกภาพ QR แล้ว" : "บันทึกภาพ QR พร้อมเพย์"}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyPromptPay}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] hover:bg-stone-100 px-3.5 py-2.5 text-xs font-bold font-prompt text-[#1C1917] transition-colors cursor-pointer"
              title="คัดลอกเบอร์พร้อมเพย์"
            >
              {copiedPromptPay ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>คัดลอกแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#57534E]" />
                  <span>คัดลอกเบอร์</span>
                </>
              )}
            </button>
          </div>

          {/* Price Breakdown */}
          <div className="mt-6 w-full max-w-[300px] p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E2DA] space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between text-[#57534E]">
              <span>ค่าระบบ/ไฟล์สินค้า</span>
              <span className="font-semibold text-[#1C1917] tabular-nums">{basePriceText}</span>
            </div>
            {includeVipSetup && (
              <div className="flex justify-between text-[#9A3412] font-semibold">
                <span>บริการ VIP Setup</span>
                <span className="tabular-nums">+{vipSetupPrice.toLocaleString("th-TH")} ฿</span>
              </div>
            )}
            <div className="pt-2 border-t border-[#E7E2DA] flex justify-between items-baseline">
              <span className="font-bold font-prompt text-[#1C1917]">ยอดชำระสุทธิ</span>
              <span className="text-2xl font-extrabold font-prompt text-[#1E40AF] tabular-nums">
                {totalAmount.toLocaleString("th-TH")} ฿
              </span>
            </div>
          </div>
        </div>

        {/* Right Upload, VIP Upsell & Recovery Area */}
        <div className="flex-1 flex flex-col justify-between space-y-5">
          {itemType === "product" && (
            <label
              className={cn(
                "block p-5 rounded-2xl border transition-all cursor-pointer select-none",
                includeVipSetup
                  ? "bg-[#FEF3E2] border-amber-400 shadow-xs"
                  : "bg-white border-[#E7E2DA] hover:border-amber-300"
              )}
            >
              <div className="flex items-start gap-3.5">
                <input
                  type="checkbox"
                  checked={includeVipSetup}
                  onChange={(e) => setIncludeVipSetup(e.target.checked)}
                  className="mt-1 w-5 h-5 rounded-md accent-[#B45309] cursor-pointer shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold font-prompt text-sm text-[#1C1917] flex items-center gap-1.5">
                      <Wrench className="w-4 h-4 text-[#B45309]" />
                      <span>ให้ครูอ้นติดตั้งและตั้งค่าให้พร้อมใช้ (VIP Setup)</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-[#9A3412] text-xs font-bold font-prompt tabular-nums border border-amber-200">
                      +{vipSetupPrice.toLocaleString("th-TH")} ฿
                    </span>
                  </div>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    ครูอ้นช่วยนำเข้ารายชื่อนักเรียน/บุคลากร ผูก Google Drive/Docs/Slides และ Deploy ส่งมอบลิงก์ Web App พร้อมใช้งานให้ทันทีใน 24 ชม.
                  </p>
                </div>
              </div>
            </label>
          )}

          <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-[#1E40AF] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#1C1917] leading-relaxed">
              หลังจากสแกนจ่ายยอด{" "}
              <strong className="text-[#1E40AF] tabular-nums">
                {totalAmount.toLocaleString("th-TH")} ฿
              </strong>{" "}
              เรียบร้อยแล้ว อัปโหลดภาพสลิปที่มี{" "}
              <strong className="text-[#1E40AF]">Mini-QR Code ชัดเจน</strong>{" "}
              ระบบ SlipOK จะตรวจสอบและปลดล็อกไฟล์ให้ใน 1–3 วินาทีครับ
            </p>
          </div>

          {/* Upload Box */}
          <div className="flex-1 border-2 border-dashed border-stone-300 bg-white rounded-3xl flex flex-col items-center justify-center p-8 hover:border-[#1E40AF] hover:bg-[#EFF6FF]/40 transition-all group relative cursor-pointer min-h-[210px]">
            <Upload className="w-11 h-11 text-stone-400 group-hover:text-[#1E40AF] transition-colors mb-3" />
            <h3 className="text-base font-bold font-prompt text-[#1C1917] mb-1 group-hover:text-[#1E40AF] transition-colors text-center">
              แตะเพื่ออัปโหลดภาพสลิปโอนเงิน
            </h3>
            <p className="text-xs text-[#57534E] text-center">
              รองรับไฟล์ JPG, PNG ขนาดไม่เกิน 5MB (ใช้ภาพสลิปต้นฉบับจากแอปธนาคาร)
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              onChange={handleFileUpload}
              disabled={uploading}
            />

            {uploading && (
              <div className="absolute inset-0 bg-white/95 backdrop-blur-xs rounded-3xl flex items-center justify-center flex-col gap-2 z-20 p-6 text-center">
                <Loader2 className="w-9 h-9 text-[#1E40AF] animate-spin" />
                <p className="font-prompt text-sm font-bold text-[#1C1917]">
                  {verifyStep === 1
                    ? "ขั้นที่ 1/3: กำลังอ่านสลิปและตรวจสอบ Mini-QR..."
                    : "ขั้นที่ 2/3: กำลังยืนยันยอดโอนกับระบบ SlipOK..."}
                </p>
                <p className="text-xs text-[#57534E]">
                  กรุณารอสักครู่ (ปกติใช้เวลาประมาณ 1–3 วินาที)
                </p>
              </div>
            )}
          </div>

          {/* SlipOK Recovery Box (Zero Dead-End Error Handling) */}
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-300 bg-[#FEF3E2] p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-bold font-prompt text-[#1C1917]">
                    ไม่ต้องกังวลครับ! เงินไม่หายแน่นอน — เลือกแก้ได้ 2 ทางทันที
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#57534E] leading-relaxed">
                    {error}
                  </p>
                  {orderId && (
                    <p className="mt-1.5 font-mono text-xs font-semibold text-[#9A3412]">
                      Order ID อ้างอิง: {orderId}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <a
                  href={getLineOrderUrl(lineRecoveryMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#007A36] hover:bg-emerald-800 px-4 py-2.5 text-xs sm:text-sm font-bold font-prompt text-white transition-colors"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>ส่งสลิปนี้ให้ครูอ้นช่วยตรวจทาง LINE @deu6776s</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setVerifyStep(0);
                    fileInputRef.current?.click();
                  }}
                  className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7E2DA] bg-white hover:bg-stone-50 px-4 py-2.5 text-xs sm:text-sm font-bold font-prompt text-[#1C1917] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>อัปโหลดสลิปใหม่</span>
                </button>
              </div>
            </div>
          )}

          {/* Always-visible gentle Recovery Escape Hatch */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] px-4 py-3 text-xs text-[#57534E]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1E40AF] shrink-0" />
              <span>ปลอดภัย 100% • ตรวจสลิป PromptPay อัตโนมัติ</span>
            </span>
            <a
              href={getLineOrderUrl(lineRecoveryMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold font-prompt text-[#007A36] hover:underline underline-offset-2"
            >
              ติดปัญหาโอน/สลิป? ส่งให้ครูอ้นช่วยตรวจทาง LINE @deu6776s →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
