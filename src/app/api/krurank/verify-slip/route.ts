import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getKruRankAdminWriter } from "@/utils/krurank/adminClient";
import {
  computeStackedProExpiry,
  getProDaysLeft,
  getThaiDateKey,
  isProActive,
} from "@/utils/krurank/quotaCookie";
import {
  executeSlipVerification,
  pendingOrders,
} from "@/services/slip-verification";
import {
  extractUnlockedMajors,
  getMajorSpecByKey,
  type MajorAddonKey,
} from "@/data/krurank/majors";

const PLAN_CONFIG = {
  pro_99: {
    amount: 99,
    days: 30,
    title: "KruRank PRO 30 วัน (โปรโมชันพิเศษ • ภาค ก + ภาค ข + ห้องสอบจำลอง OMR 2B)",
    creditsBonus: 0,
    unlockPro: true,
  },
  pro_199: {
    amount: 199,
    days: 90,
    title: "KruRank PRO 90 วัน (โปรโมชันพิเศษ • ซ้อมไม่อั้น ภาค ก + ภาค ข + ห้องสอบจำลอง OMR 2B)",
    creditsBonus: 0,
    unlockPro: true,
  },
  pro_399: {
    amount: 399,
    days: 365,
    title: "KruRank PRO 365 วัน (โปรโมชันพิเศษ • ซ้อมยาวตลอดปีสอบครูผู้ช่วย)",
    creditsBonus: 0,
    unlockPro: true,
  },
  pro_149: {
    amount: 149,
    days: 30,
    title: "KruRank PRO 30 วัน (ภาค ก + ภาค ข 520 ข้อ + ห้องสอบจำลอง OMR 2B + ชีต 10 จุดหลอก PDF)",
    creditsBonus: 0,
    unlockPro: true,
  },
  pro_299: {
    amount: 299,
    days: 90,
    title: "KruRank PRO 90 วัน — แพ็กเกจแนะนำ คุ้มสุด! (ภาค ก + ภาค ข 520 ข้อ + ห้องสอบจำลอง OMR 2B + ชีต 10 จุดหลอก PDF)",
    creditsBonus: 0,
    unlockPro: true,
  },
  pro_499: {
    amount: 499,
    days: 365,
    title: "KruRank PRO 365 วัน (ซ้อมยาวตลอดปีสอบครูผู้ช่วย + ห้องสอบจำลอง OMR 2B + ชีต 10 จุดหลอก PDF)",
    creditsBonus: 0,
    unlockPro: true,
  },
  credits_59: {
    amount: 59,
    days: 0,
    title: "KruRank เติมเครดิตซ้อมเพิ่ม +100 ข้อ (Legacy)",
    creditsBonus: 100,
    unlockPro: false,
  },
} as const;

type PlanKey = keyof typeof PLAN_CONFIG;
type ProPlanKey = "pro_99" | "pro_199" | "pro_399" | "pro_149" | "pro_299" | "pro_499";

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

    const rawPlan = String(formData.get("plan") || "").trim();
    const isMajorPlan = rawPlan.startsWith("major_");
    const proBundleMatch = /^pro_bundle_(?:(149|299|499)_)?(.+)$/.exec(rawPlan);
    const isProBundlePlan = Boolean(proBundleMatch);
    const bundleTierKey: ProPlanKey =
      proBundleMatch?.[1] === "149"
        ? "pro_149"
        : proBundleMatch?.[1] === "499"
        ? "pro_499"
        : "pro_299";
    const majorSpec = isMajorPlan
      ? getMajorSpecByKey(rawPlan.replace(/^major_/, ""))
      : proBundleMatch
      ? getMajorSpecByKey(proBundleMatch[2])
      : undefined;

    if (!isMajorPlan && !isProBundlePlan && !(rawPlan in PLAN_CONFIG)) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_plan",
          error: "ไม่พบแพ็กเกจที่เลือก กรุณาเลือก 149 ฿ (30 วัน), 299 ฿ (90 วัน), 499 ฿ (365 วัน) หรือแพ็กวิชาเอกใหม่อีกครั้งครับ",
        },
        { status: 400 }
      );
    }
    if ((isMajorPlan || isProBundlePlan) && !majorSpec) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_plan",
          error: "ไม่พบวิชาเอกที่เลือก กรุณาเลือกวิชาเอกใหม่อีกครั้งครับ",
        },
        { status: 400 }
      );
    }

    // Read existing profile before verification to compute exact PRO discount for Major Add-ons
    const { data: preExisting } = await supabase
      .from("krurank_profiles")
      .select("is_pro, credits, display_name, stats_json")
      .eq("user_id", user.id)
      .maybeSingle<{
        is_pro: boolean;
        credits: number;
        display_name: string | null;
        stats_json?: Record<string, unknown> | null;
      }>();

    const userIsCurrentlyPro = isProActive(preExisting);
    const baseBundlePlan = PLAN_CONFIG[bundleTierKey];
    const plan = isProBundlePlan && majorSpec
      ? {
          amount: baseBundlePlan.amount + majorSpec.pricePro,
          days: baseBundlePlan.days,
          title: `KruRank PRO ${baseBundlePlan.days} วัน + ${majorSpec.label}`,
          creditsBonus: 0,
          unlockPro: true,
          unlockMajorKey: majorSpec.key as MajorAddonKey,
        }
      : majorSpec
      ? {
          amount: userIsCurrentlyPro ? majorSpec.pricePro : majorSpec.priceRegular,
          days: 0,
          title: `KruRank Add-on ${majorSpec.label}`,
          creditsBonus: 0,
          unlockPro: false,
          unlockMajorKey: majorSpec.key as MajorAddonKey,
        }
      : {
          ...PLAN_CONFIG[rawPlan as PlanKey],
          unlockMajorKey: null as MajorAddonKey | null,
        };
    const planKey = rawPlan;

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

    // 4. ONLY Approved Slips Unlock PRO, Add Credits, or Unlock Major Add-on on Server (Supabase krurank_profiles)
    if (verification.status === "approved") {
      const today = getThaiDateKey();
      const dbWriter = getKruRankAdminWriter(supabase);
      const { data: existing } = await dbWriter
        .from("krurank_profiles")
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
      const existingMajors = extractUnlockedMajors(existing?.stats_json);
      const nextUnlockedMajors: MajorAddonKey[] = plan.unlockMajorKey
        ? Array.from(new Set([...existingMajors, plan.unlockMajorKey]))
        : existingMajors;
      const nextProExpiresAt =
        plan.unlockPro && plan.days > 0
          ? computeStackedProExpiry(existing, plan.days)
          : undefined;
      const nextStatsJson: Record<string, unknown> = {
        ...(existing?.stats_json && typeof existing.stats_json === "object"
          ? existing.stats_json
          : { answered: 0, correct: 0, streak: 1 }),
        unlocked_majors: nextUnlockedMajors,
        ...(nextProExpiresAt
          ? {
              proExpiresAt: nextProExpiresAt,
              lastProPlan: planKey,
            }
          : {}),
      };
      const updatedProfileLike = { is_pro: nextIsPro, stats_json: nextStatsJson };
      const proDaysLeft = getProDaysLeft(updatedProfileLike);

      if (existing) {
        const { error: updateErr } = await dbWriter
          .from("krurank_profiles")
          .update({
            is_pro: nextIsPro,
            credits: nextCredits,
            stats_json: nextStatsJson,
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
        const { error: insertErr } = await dbWriter
          .from("krurank_profiles")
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
        pro_expires_at: nextProExpiresAt ?? null,
        pro_days_left: proDaysLeft,
        credits: nextCredits,
        unlocked_majors: nextUnlockedMajors,
        transRef: verification.transRef || "",
        bankName: verification.bankName || "",
        actualSlipAmount: verification.actualSlipAmount || plan.amount,
        message: isProBundlePlan && majorSpec
          ? `👑🎓 ขอบคุณที่สมัคร KruRank PRO (${plan.days} วัน) + ${majorSpec.label} นะครับ! เปิดสิทธิ์ซ้อมไม่อั้น ภาค ก+ข + วิชาเอก + ห้องสอบจำลอง OMR 2B + ชีต 10 จุดหลอก PDF ให้ครบแล้ว (คงเหลือ ${proDaysLeft ?? plan.days} วัน) ขอให้สอบได้บรรจุสมความตั้งใจนะคุณครู!`
          : majorSpec
          ? `🎓 ขอบคุณที่ปลดล็อก${majorSpec.label}นะครับ! ซ้อมข้อสอบวิชาเอก + ห้องสอบจำลองวิชาเอกได้ไม่อั้นแล้ว ขอให้สอบได้บรรจุสมความตั้งใจนะคุณครู!`
          : plan.unlockPro
          ? `👑 ขอบคุณที่สมัคร KruRank PRO (${plan.days} วัน) นะครับ! เปิดสิทธิ์ซ้อมไม่อั้น ภาค ก+ข + ห้องสอบจำลอง OMR 2B + ชีต 10 จุดหลอก PDF ให้แล้ว (คงเหลือ ${proDaysLeft ?? plan.days} วัน) ขอให้สอบได้บรรจุสมความตั้งใจนะคุณครู!`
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
