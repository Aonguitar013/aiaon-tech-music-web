import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getDirectorProAdminWriter } from "@/utils/directorpro/adminClient";
import {
  executeSlipVerification,
  pendingOrders,
} from "@/services/slip-verification";
import { getProPlanById } from "@/data/directorpro/tracks";
import {
  FREE_DAILY_SINGLE_LIMIT,
  NO_STORE_HEADERS,
  computeStackedProExpiry,
  getProCardTier,
  getProDaysLeft,
  getThaiDateKey,
} from "@/utils/directorpro/quotaCookie";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

const MAX_SLIP_BYTES = 6 * 1024 * 1024; // 6 MB

export async function POST(req: NextRequest) {
  try {
    // 1. Strict Authentication Check (Zero-Trust: PRO must bind to a real LINE/Google user)
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "unauthenticated",
          error:
            "กรุณาเข้าสู่ระบบ LINE หรือ Google ก่อนอัปโหลดสลิป เพื่อให้สิทธิ์ PRO ผูกกับบัญชีของคุณถาวรครับ",
        },
        { status: 401, headers: RESPONSE_HEADERS }
      );
    }

    // 2. Parse FormData & Validate Plan (Golden Template V2.5: 99 / 199 / 399 THB) + Image Binary
    const formData = await req.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_request",
          error: "รูปแบบข้อมูลไม่ถูกต้อง กรุณาอัปโหลดรูปภาพสลิปใหม่อีกครั้งครับ",
        },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const rawPlan = String(formData.get("plan") || "").trim();
    const plan = getProPlanById(rawPlan);
    if (!plan) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_plan",
          error: "ไม่พบแพ็กเกจที่เลือก กรุณาเลือกแพ็กเกจ 99 ฿, 199 ฿ หรือ 399 ฿ ใหม่อีกครั้งครับ",
        },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const slipEntry = formData.get("slip");
    if (!slipEntry || !(slipEntry instanceof Blob)) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "missing_slip",
          error: "กรุณาเลือกรูปภาพสลิปโอนเงินก่อนกดตรวจสอบครับ",
        },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const contentType = slipEntry.type || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_file_type",
          error: "รองรับเฉพาะไฟล์รูปภาพสลิป (JPG, PNG, WebP) เท่านั้นครับ",
        },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    if (slipEntry.size <= 0 || slipEntry.size > MAX_SLIP_BYTES) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_file_size",
          error: "ขนาดไฟล์รูปภาพต้องไม่เกิน 6 MB ครับ",
        },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const imageBuffer = await slipEntry.arrayBuffer();

    // 3. Register Pending Order & Execute Shared SlipOK Bank-Verified + used_slip_refs Atomic Lock
    const verifyUserId = `directorpro_${user.id}`;
    const customerName =
      (user.user_metadata?.full_name as string | undefined) ||
      (user.user_metadata?.name as string | undefined) ||
      user.email ||
      `DirectorPro-${user.id.slice(0, 8)}`;

    pendingOrders.set(verifyUserId, {
      userId: verifyUserId,
      itemTitle: `DirectorPro ${plan.label} (${plan.days} วัน — สนามซ้อมสอบผู้บริหารสถานศึกษา สพฐ.)`,
      baseAmount: plan.priceThb,
      vipAmount: 0,
      isVipSelected: false,
      orderedAt: new Date().toISOString(),
      status: "pending_slip",
      customerEmail: user.email,
    });

    const verification = await executeSlipVerification({
      imageBuffer,
      contentType,
      userId: verifyUserId,
      customerName,
      channel: "Website Checkout",
    });

    // 4. ONLY Approved Slips Unlock & Stack PRO Days via service_role (Day-0 RLS Trigger Compliant)
    if (verification.status === "approved") {
      const today = getThaiDateKey();
      const dbWriter = getDirectorProAdminWriter(supabase);

      const { data: existing } = await dbWriter
        .from("directorpro_profiles")
        .select("is_pro, credits, display_name, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{
          is_pro: boolean;
          credits: number;
          display_name: string | null;
          stats_json?: Record<string, unknown> | null;
        }>();

      const nextProExpiresAt = computeStackedProExpiry(existing, plan.days);
      const nextStatsJson: Record<string, unknown> = {
        ...(existing?.stats_json && typeof existing.stats_json === "object"
          ? existing.stats_json
          : { answered: 0, correct: 0, streak: 1 }),
        proExpiresAt: nextProExpiresAt,
        lastProPlan: plan.id,
        lastProPaidAt: new Date().toISOString(),
      };

      const updatedProfileLike = { is_pro: true, stats_json: nextStatsJson };
      const proDaysLeft = getProDaysLeft(updatedProfileLike);
      const proCardTier = getProCardTier(updatedProfileLike);

      if (existing) {
        const { error: updateErr } = await dbWriter
          .from("directorpro_profiles")
          .update({
            is_pro: true,
            stats_json: nextStatsJson,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);

        if (updateErr) {
          console.error("[DirectorPro Verify-Slip] update error:", updateErr.message);
          return NextResponse.json(
            {
              success: false,
              verified: false,
              status: "manual_review",
              error:
                "ตรวจสลิปผ่านแล้วแต่บันทึกสิทธิ์เข้าฐานข้อมูลขัดข้อง กรุณาส่งสลิปที่ LINE @deu6776s เพื่อปลดล็อกให้ทันทีครับ",
            },
            { status: 500, headers: RESPONSE_HEADERS }
          );
        }
      } else {
        const { error: insertErr } = await dbWriter
          .from("directorpro_profiles")
          .insert({
            user_id: user.id,
            display_name: customerName.slice(0, 80),
            is_pro: true,
            credits: 0,
            daily_quota_date: today,
            daily_quota_left: FREE_DAILY_SINGLE_LIMIT,
            stats_json: nextStatsJson,
            updated_at: new Date().toISOString(),
          });

        if (insertErr) {
          console.error("[DirectorPro Verify-Slip] insert error:", insertErr.message);
          return NextResponse.json(
            {
              success: false,
              verified: false,
              status: "manual_review",
              error:
                "ตรวจสลิปผ่านแล้วแต่บันทึกสิทธิ์เข้าฐานข้อมูลขัดข้อง กรุณาส่งสลิปที่ LINE @deu6776s เพื่อปลดล็อกให้ทันทีครับ",
            },
            { status: 500, headers: RESPONSE_HEADERS }
          );
        }
      }

      return NextResponse.json(
        {
          success: true,
          verified: true,
          status: "approved",
          plan: plan.id,
          is_pro: true,
          pro_expires_at: nextProExpiresAt,
          pro_days_left: proDaysLeft,
          pro_card_tier: proCardTier,
          transRef: verification.transRef || "",
          bankName: verification.bankName || "",
          actualSlipAmount: verification.actualSlipAmount || plan.priceThb,
          message: `👑 ขอบคุณที่สมัคร DirectorPro ${plan.label} ครับ! เปิดสิทธิ์ซ้อมไม่อั้น 400 ข้อ + Full Mock 100 ข้อ / 120 นาที OMR 2B (ตรงเกณฑ์ ก.ค.ศ. สพฐ. ≥ 60%) + ดวล 1v1 ไม่อั้นให้แล้ว (คงเหลือ ${proDaysLeft ?? plan.days} วัน) ขอให้สอบผ่านขึ้นบัญชีผู้บริหารสถานศึกษารอบเดียวครับ!`,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    // 5. Manual Review -> Fail-Closed (NEVER unlock automatically)
    if (verification.status === "manual_review") {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "manual_review",
          error:
            verification.replyText ||
            "ระบบไม่สามารถยืนยันสลิปอัตโนมัติได้ ส่งเรื่องให้ทีมงานตรวจสอบแล้ว หรือทัก LINE @deu6776s พร้อมสลิปเพื่อปลดล็อกได้ทันทีครับ",
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    // 6. Fail-Closed Rejection
    return NextResponse.json(
      {
        success: false,
        verified: false,
        status: verification.status || "rejected",
        error:
          verification.replyText ||
          "สลิปไม่ผ่านการตรวจสอบ (ยอดเงินไม่ตรง สลิปซ้ำ หรือไม่ใช่สลิปโอนเงินจริง) กรุณาตรวจสอบอีกครั้งครับ",
      },
      { status: 400, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[DirectorPro Verify-Slip] Unexpected error:", err);
    return NextResponse.json(
      {
        success: false,
        verified: false,
        status: "error",
        error: "เกิดข้อผิดพลาดระหว่างตรวจสลิป กรุณาลองใหม่หรือส่งสลิปที่ LINE @deu6776s ครับ",
      },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
