import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  executeSlipVerification,
  pendingOrders,
} from "@/services/slip-verification";

const PLAN_CONFIG = {
  credits_59: {
    amount: 59,
    title: "PolicePro เติมเครดิตซ้อมเพิ่ม +100 ข้อ",
    creditsBonus: 100,
    unlockPro: false,
  },
  pro_199: {
    amount: 199,
    title: "PolicePro PRO ปลดล็อกไม่อั้น 6 วิชาหลัก นสต. + ห้องสอบจำลองจับเวลา",
    creditsBonus: 0,
    unlockPro: true,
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
          error: "ไม่พบแพ็กเกจที่เลือก กรุณาเลือกแพ็กเกจ 59 ฿ หรือ 199 ฿ ใหม่อีกครั้งครับ",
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
    const verifyUserId = `policepro_${user.id}`;
    const customerName =
      (user.user_metadata?.full_name as string | undefined) ||
      user.email ||
      `PolicePro-${user.id.slice(0, 8)}`;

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
      const today = new Date().toISOString().slice(0, 10);
      const { data: existing } = await supabase
        .from("policepro_profiles")
        .select("is_pro, credits, display_name, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{
          is_pro: boolean;
          credits: number;
          display_name: string | null;
          stats_json?: Record<string, unknown> | null;
        }>();

      const nextIsPro = plan.unlockPro ? true : Boolean(existing?.is_pro);
      const nextCredits = (existing?.credits ?? 0) + plan.creditsBonus;
      const nextStatsJson =
        existing?.stats_json && typeof existing.stats_json === "object"
          ? existing.stats_json
          : { answered: 0, correct: 0, streak: 1 };

      if (existing) {
        const { error: updateErr } = await supabase
          .from("policepro_profiles")
          .update({
            is_pro: nextIsPro,
            credits: nextCredits,
            stats_json: nextStatsJson,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);

        if (updateErr) {
          console.error("[PolicePro Verify-Slip] Supabase update error:", updateErr.message);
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
        const { error: insertErr } = await supabase
          .from("policepro_profiles")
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
          console.error("[PolicePro Verify-Slip] Supabase insert error:", insertErr.message);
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

      return NextResponse.json({
        success: true,
        verified: true,
        status: "approved",
        plan: rawPlan,
        is_pro: nextIsPro,
        credits: nextCredits,
        unlocked_majors: [],
        transRef: verification.transRef || "",
        bankName: verification.bankName || "",
        actualSlipAmount: verification.actualSlipAmount || plan.amount,
        message: plan.unlockPro
          ? "👑 ขอบคุณที่สมัคร PolicePro PRO นะครับ! ครูอ้นเปิดสิทธิ์ซ้อมไม่อั้นครบ 6 วิชา นสต. + ห้องสอบจำลองจับเวลาจริงให้แล้ว ขอให้สอบติดนายสิบตำรวจรอบนี้เลยนะครับ!"
          : "⚡ ขอบคุณที่เติมเครดิต +100 ข้อครับ! ขอให้ว่าที่นายสิบตำรวจฟิตเต็มร้อยและสอบติดรอบนี้เลยนะครับ!",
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
    console.error("[PolicePro Verify-Slip Route Error]:", err);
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
