import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  executeSlipVerification,
  pendingOrders,
} from "@/services/slip-verification";

const PLAN_CONFIG = {
  credits_59: {
    amount: 59,
    title: "KruRank เติมเครดิตซ้อมเพิ่ม +100 ข้อ",
    creditsBonus: 100,
    unlockPro: false,
  },
  pro_199: {
    amount: 199,
    title: "KruRank PRO ปลดล็อกไม่อั้น + ห้องสอบจำลองจับเวลา",
    creditsBonus: 0,
    unlockPro: true,
  },
} as const;

type PlanKey = keyof typeof PLAN_CONFIG;

const MAX_SLIP_BYTES = 6 * 1024 * 1024; // 6 MB

export async function POST(req: NextRequest) {
  try {
    // 1. Strict Authentication Check (Zero-Trust: PRO/Credits must bind to a real Google/Supabase user)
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

    // 2. Parse FormData & Validate Plan + Image Binary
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

    const rawPlan = String(formData.get("plan") || "");
    if (!(rawPlan in PLAN_CONFIG)) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_plan",
          error: "ไม่พบแพ็กเกจที่เลือก กรุณาเลือก 59 ฿ หรือ 199 ฿ ใหม่อีกครั้งครับ",
        },
        { status: 400 }
      );
    }
    const planKey = rawPlan as PlanKey;
    const plan = PLAN_CONFIG[planKey];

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

    // 3. Register Server-Side Pending Order & Execute Real 5-Layer Slip Verification Engine
    const verifyUserId = `krurank_${user.id}`;
    const customerName =
      (user.user_metadata?.full_name as string | undefined) ||
      user.email ||
      `KruRank-${user.id.slice(0, 8)}`;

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

    // 4. ONLY Approved Slips Unlock PRO or Add Credits on Server (Supabase krurank_profiles)
    if (verification.status === "approved") {
      const today = new Date().toISOString().slice(0, 10);
      const { data: existing } = await supabase
        .from("krurank_profiles")
        .select("is_pro, credits, display_name")
        .eq("user_id", user.id)
        .maybeSingle<{
          is_pro: boolean;
          credits: number;
          display_name: string | null;
        }>();

      const nextIsPro = plan.unlockPro ? true : Boolean(existing?.is_pro);
      const nextCredits = (existing?.credits ?? 0) + plan.creditsBonus;

      if (existing) {
        const { error: updateErr } = await supabase
          .from("krurank_profiles")
          .update({
            is_pro: nextIsPro,
            credits: nextCredits,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);

        if (updateErr) {
          console.error("[KruRank Verify-Slip] Supabase update error:", updateErr.message);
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
          .from("krurank_profiles")
          .insert({
            user_id: user.id,
            display_name: customerName.slice(0, 80),
            is_pro: nextIsPro,
            credits: nextCredits,
            daily_quota_date: today,
            daily_quota_left: 15,
            updated_at: new Date().toISOString(),
          });

        if (insertErr) {
          console.error("[KruRank Verify-Slip] Supabase insert error:", insertErr.message);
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
        plan: planKey,
        is_pro: nextIsPro,
        credits: nextCredits,
        transRef: verification.transRef || "",
        bankName: verification.bankName || "",
        actualSlipAmount: verification.actualSlipAmount || plan.amount,
        message: plan.unlockPro
          ? "👑 ขอบคุณที่สมัคร KruRank PRO นะครับ! ครูอ้นเปิดสิทธิ์ซ้อมไม่อั้น + ห้องสอบจำลอง + ชีต 10 จุดหลอก PDF ให้แล้ว ขอให้สอบได้บรรจุสมความตั้งใจนะคุณครู!"
          : "⚡ ขอบคุณที่เติมเครดิต +100 ข้อครับ! ครูอ้นขอเป็นกำลังใจให้ ขอให้สอบได้บรรจุนะคุณครู!",
      });
    }

    // 5. Manual Review -> NEVER unlock automatically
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

    // 6. Fail-Closed Rejection (Fake slip, wrong amount, old slip, duplicate ref, payment QR, etc.)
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
    console.error("[KruRank Verify-Slip Route Error]:", err);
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
