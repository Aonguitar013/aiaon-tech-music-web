import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getM4ProAdminWriter } from "@/utils/m4pro/adminClient";
import {
  executeSlipVerification,
  pendingOrders,
} from "@/services/slip-verification";
import {
  computeStackedProExpiry,
  getProDaysLeft,
  getThaiDateKey,
  isProActive,
} from "@/utils/m4pro/quotaCookie";

const PLAN_CONFIG = {
  pro_99: {
    amount: 99,
    addDays: 30,
    title: "M4Pro PRO 30 วัน (ปลดล็อกไม่อั้น 5 วิชาหลัก + ห้องสอบจำลอง + AI 30 ครั้ง/วัน)",
    creditsBonus: 0,
    unlockPro: true,
  },
  pro_199: {
    amount: 199,
    addDays: 90,
    title: "M4Pro PRO 90 วัน — แพ็กเกจยอดนิยม คุ้มสุด! (ปลดล็อกไม่อั้น 5 วิชาหลัก + ห้องสอบจำลอง + AI 30 ครั้ง/วัน)",
    creditsBonus: 0,
    unlockPro: true,
  },
  pro_399: {
    amount: 399,
    addDays: 365,
    title: "M4Pro PRO 365 วัน (ซ้อมยาวตลอดปีสอบเข้า ม.4 + ห้องสอบจำลอง + AI 30 ครั้ง/วัน)",
    creditsBonus: 0,
    unlockPro: true,
  },
  pro_129: {
    amount: 129,
    addDays: 30,
    title: "M4Pro PRO 30 วัน (Legacy)",
    creditsBonus: 0,
    unlockPro: true,
  },
  pro_249: {
    amount: 249,
    addDays: 90,
    title: "M4Pro PRO 90 วัน (Legacy)",
    creditsBonus: 0,
    unlockPro: true,
  },
  pro_499: {
    amount: 499,
    addDays: 365,
    title: "M4Pro PRO 365 วัน (Legacy)",
    creditsBonus: 0,
    unlockPro: true,
  },
  credits_59: {
    amount: 59,
    addDays: 0,
    title: "M4Pro เติมเครดิตซ้อมเพิ่ม +100 ข้อ (Legacy)",
    creditsBonus: 100,
    unlockPro: false,
  },
} as const;

type PlanKey = keyof typeof PLAN_CONFIG;

const MAX_SLIP_BYTES = 6 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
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
            "กรุณาเข้าสู่ระบบ LINE หรือ Google ก่อนอัปโหลดสลิป เพื่อให้สิทธิ์ผูกกับบัญชีของคุณถาวรครับ",
        },
        { status: 401 }
      );
    }

    const formData = await req.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_request",
          error: "รูปแบบข้อมูลไม่ถูกต้อง กรุณาอัปโหลดรูปภาพสลิปใหม่อีกครั้งครับ",
        },
        { status: 400 }
      );
    }

    const rawPlan = String(formData.get("plan") || "").trim();
    if (!(rawPlan in PLAN_CONFIG)) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_plan",
          error: "ไม่พบแพ็กเกจที่เลือก กรุณาเลือกแพ็กเกจ 99 ฿ (30 วัน), 199 ฿ (90 วัน) หรือ 399 ฿ (365 วัน) ใหม่อีกครั้งครับ",
        },
        { status: 400 }
      );
    }

    const plan = PLAN_CONFIG[rawPlan as PlanKey];
    const slipEntry = formData.get("slip");
    if (!slipEntry || !(slipEntry instanceof Blob)) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "missing_slip",
          error: "กรุณาเลือกรูปภาพสลิปโอนเงินก่อนกดตรวจสอบครับ",
        },
        { status: 400 }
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
        { status: 400 }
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
        { status: 400 }
      );
    }

    const imageBuffer = await slipEntry.arrayBuffer();
    const verifyUserId = `m4pro_${user.id}`;
    const customerName =
      (user.user_metadata?.full_name as string | undefined) ||
      user.email ||
      `M4Pro-${user.id.slice(0, 8)}`;

    pendingOrders.set(verifyUserId, {
      userId: verifyUserId,
      itemTitle: plan.title,
      baseAmount: plan.amount,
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

    if (verification.status === "approved") {
      // Strict amount verification guard
      const paidAmount = Number(verification.actualSlipAmount ?? plan.amount);
      if (Math.abs(paidAmount - plan.amount) > 0.01) {
        return NextResponse.json(
          {
            success: false,
            verified: false,
            status: "amount_mismatch",
            error: `ยอดเงินในสลิป (${paidAmount} ฿) ไม่ตรงกับแพ็กเกจที่เลือก (${plan.amount} ฿) กรุณาตรวจสอบและส่งสลิปใหม่ครับ`,
          },
          { status: 400 }
        );
      }

      const today = getThaiDateKey();
      const dbWriter = getM4ProAdminWriter(supabase);
      const { data: existing } = await dbWriter
        .from("m4pro_profiles")
        .select("is_pro, credits, display_name, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{
          is_pro: boolean;
          credits: number;
          display_name: string | null;
          stats_json?: Record<string, unknown> | null;
        }>();

      const nextIsPro = plan.unlockPro ? true : isProActive(existing);
      const nextCredits = (existing?.credits ?? 0) + plan.creditsBonus;
      const baseStatsJson: Record<string, unknown> =
        existing?.stats_json && typeof existing.stats_json === "object"
          ? { ...existing.stats_json }
          : { answered: 0, correct: 0, streak: 1 };

      let nextProExpiresAt: string | null = null;
      if (plan.unlockPro && plan.addDays > 0) {
        nextProExpiresAt = computeStackedProExpiry(existing, plan.addDays);
        baseStatsJson.proExpiresAt = nextProExpiresAt;
        baseStatsJson.lastProPlan = rawPlan;
        baseStatsJson.lastProPaidAt = new Date().toISOString();
      }
      const nextStatsJson = baseStatsJson;

      if (existing) {
        const { error: updateErr } = await dbWriter
          .from("m4pro_profiles")
          .update({
            is_pro: nextIsPro,
            credits: nextCredits,
            stats_json: nextStatsJson,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);

        if (updateErr) {
          console.error("[M4Pro Verify-Slip] Supabase update error:", updateErr.message);
          return NextResponse.json(
            {
              success: false,
              verified: false,
              status: "manual_review",
              error:
                "ตรวจสลิปผ่านแล้วแต่บันทึกสิทธิ์เข้าฐานข้อมูลขัดข้อง กรุณาส่งสลิปที่ LINE @deu6776s เพื่อปลดล็อกให้ทันทีครับ",
            },
            { status: 500 }
          );
        }
      } else {
        const { error: insertErr } = await dbWriter
          .from("m4pro_profiles")
          .insert({
            user_id: user.id,
            display_name: customerName.slice(0, 80),
            is_pro: nextIsPro,
            credits: nextCredits,
            daily_quota_date: today,
            daily_quota_left: 15,
            stats_json: nextStatsJson,
            updated_at: new Date().toISOString(),
          });

        if (insertErr) {
          console.error("[M4Pro Verify-Slip] Supabase insert error:", insertErr.message);
          return NextResponse.json(
            {
              success: false,
              verified: false,
              status: "manual_review",
              error:
                "ตรวจสลิปผ่านแล้วแต่บันทึกสิทธิ์เข้าฐานข้อมูลขัดข้อง กรุณาส่งสลิปที่ LINE @deu6776s เพื่อปลดล็อกให้ทันทีครับ",
            },
            { status: 500 }
          );
        }
      }

      const proDaysLeft = getProDaysLeft({ is_pro: nextIsPro, stats_json: nextStatsJson });
      return NextResponse.json({
        success: true,
        verified: true,
        status: "approved",
        plan: rawPlan,
        is_pro: nextIsPro,
        proExpiresAt: nextProExpiresAt,
        proDaysLeft,
        pro_expires_at: nextProExpiresAt,
        pro_days_left: proDaysLeft,
        addedDays: plan.addDays,
        credits: nextCredits,
        unlocked_majors: [],
        transRef: verification.transRef || "",
        bankName: verification.bankName || "",
        actualSlipAmount: paidAmount,
        message: plan.unlockPro
          ? `👑 ขอบคุณที่สมัคร M4Pro PRO (+${plan.addDays} วัน) นะครับ! เปิดสิทธิ์ซ้อมไม่อั้น 5 วิชาหลัก + ห้องสอบจำลอง + AI 30 ครั้ง/วัน ให้แล้ว (รวมคงเหลือ ${proDaysLeft ?? plan.addDays} วัน)`
          : "⚡ ขอบคุณที่เติมเครดิต +100 ข้อครับ! ขอให้น้องซ้อมสนุกและสอบติด ม.4 โรงเรียนที่ตั้งใจนะครับ!",
      });
    }

    if (verification.status === "manual_review") {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "manual_review",
          error:
            verification.replyText ||
            "ระบบไม่สามารถยืนยันสลิปอัตโนมัติได้ ส่งเรื่องให้ครูอ้นตรวจสอบแล้ว หรือทัก LINE @deu6776s พร้อมสลิปเพื่อปลดล็อกได้ทันทีครับ",
          message:
            verification.replyText ||
            "ระบบส่งเรื่องให้ครูอ้นตรวจสอบแล้ว หรือทัก LINE @deu6776s พร้อมสลิปเพื่อปลดล็อกได้ทันทีครับ",
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        verified: false,
        status: verification.status || "rejected",
        error:
          verification.replyText ||
          "สลิปไม่ผ่านการตรวจสอบ 5 ชั้น (ไม่พบสลิปโอนเงินจริง ยอดเงินไม่ตรง หรือสลิปซ้ำ) กรุณาตรวจสอบอีกครั้งครับ",
        message:
          verification.replyText ||
          "สลิปไม่ผ่านการตรวจสอบ 5 ชั้น กรุณาตรวจสอบอีกครั้งครับ",
      },
      { status: 400 }
    );
  } catch (err) {
    console.error("[M4Pro Verify-Slip Route Error]:", err);
    return NextResponse.json(
      {
        success: false,
        verified: false,
        status: "error",
        error:
          "เกิดข้อผิดพลาดระหว่างตรวจสลิป กรุณาลองใหม่หรือส่งสลิปที่ LINE @deu6776s ครับ",
      },
      { status: 500 }
    );
  }
}
