import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getKuruProAdminWriter } from "@/utils/kurupro/adminClient";
import {
  executeSlipVerification,
  pendingOrders,
} from "@/services/slip-verification";
import { getProPlanById } from "@/data/kurupro/tracks";
import {
  FREE_DAILY_SINGLE_LIMIT,
  NO_STORE_HEADERS,
  computeStackedProExpiry,
  getProCardTier,
  getProDaysLeft,
  getThaiDateKey,
  isProActive,
} from "@/utils/kurupro/quotaCookie";

const EBOOK_PLANS: Record<string, { id: string; label: string; priceThb: number; requiresPro: boolean }> = {
  ebook_149: {
    id: "ebook_149",
    label: "E-Book คัมภีร์ดักหลอก วิชาครู 5 มาตรฐาน (400 ข้อ ตลอดชีพ)",
    priceThb: 149,
    requiresPro: false,
  },
  ebook_99: {
    id: "ebook_99",
    label: "E-Book คัมภีร์ดักหลอก วิชาครู 5 มาตรฐาน (ราคาพิเศษสมาชิก PRO ตลอดชีพ)",
    priceThb: 99,
    requiresPro: true,
  },
};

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

    // 2. Parse FormData & Validate Plan (99 / 199 / 399 THB) + Image Binary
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
    const ebookPlan = EBOOK_PLANS[rawPlan] || null;
    const plan = ebookPlan ? null : getProPlanById(rawPlan);
    if (!plan && !ebookPlan) {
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

    // Zero-Trust: If requesting PRO-discounted E-Book (99 THB), verify active PRO server-side first
    if (ebookPlan?.requiresPro) {
      const dbCheck = getKuruProAdminWriter(supabase);
      const { data: checkProfile } = await dbCheck
        .from("kurupro_profiles")
        .select("is_pro, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{ is_pro: boolean; stats_json?: Record<string, unknown> | null }>();
      if (!isProActive(checkProfile)) {
        return NextResponse.json(
          {
            success: false,
            verified: false,
            status: "pro_required_for_discount",
            error: "ราคาพิเศษ 99 ฿ สำหรับสมาชิก KuruPro PRO ที่ยังมีวันใช้งานอยู่ครับ บัญชีทั่วไปใช้แพ็กเกจ 149 ฿ ครับ",
          },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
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
    const verifyUserId = `kurupro_${user.id}`;
    const customerName =
      (user.user_metadata?.full_name as string | undefined) ||
      (user.user_metadata?.name as string | undefined) ||
      user.email ||
      `KuruPro-${user.id.slice(0, 8)}`;

    pendingOrders.set(verifyUserId, {
      userId: verifyUserId,
      itemTitle: ebookPlan
        ? `KuruPro ${ebookPlan.label}`
        : `KuruPro ${plan!.label} (${plan!.days} วัน — สนามซ้อมสอบใบประกอบวิชาชีพครู คุรุสภา วิชาครู 5 มาตรฐาน)`,
      baseAmount: ebookPlan ? ebookPlan.priceThb : plan!.priceThb,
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
      const dbWriter = getKuruProAdminWriter(supabase);

      const { data: existing } = await dbWriter
        .from("kurupro_profiles")
        .select("is_pro, credits, display_name, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{
          is_pro: boolean;
          credits: number;
          display_name: string | null;
          stats_json?: Record<string, unknown> | null;
        }>();

      // Standalone E-Book Unlock Path (Decoupled from PRO Pass)
      if (ebookPlan) {
        const nextStatsJson: Record<string, unknown> = {
          ...(existing?.stats_json && typeof existing.stats_json === "object"
            ? existing.stats_json
            : { answered: 0, correct: 0, streak: 1 }),
          unlocked_ebook: true,
          ebookPlan: ebookPlan.id,
          ebookPaidAt: new Date().toISOString(),
        };

        if (existing) {
          const { error: updateErr } = await dbWriter
            .from("kurupro_profiles")
            .update({
              stats_json: nextStatsJson,
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", user.id);

          if (updateErr) {
            console.error("[KuruPro Verify-Slip E-Book] update error:", updateErr.message);
            return NextResponse.json(
              {
                success: false,
                verified: false,
                status: "manual_review",
                error:
                  "ตรวจสลิปผ่านแล้วแต่บันทึกสิทธิ์ E-Book ขัดข้อง กรุณาส่งสลิปที่ LINE @deu6776s เพื่อปลดล็อกให้ทันทีครับ",
              },
              { status: 500, headers: RESPONSE_HEADERS }
            );
          }
        } else {
          const { error: insertErr } = await dbWriter
            .from("kurupro_profiles")
            .insert({
              user_id: user.id,
              display_name: customerName.slice(0, 80),
              is_pro: false,
              credits: 0,
              daily_quota_date: today,
              daily_quota_left: FREE_DAILY_SINGLE_LIMIT,
              stats_json: nextStatsJson,
              updated_at: new Date().toISOString(),
            });

          if (insertErr) {
            console.error("[KuruPro Verify-Slip E-Book] insert error:", insertErr.message);
            return NextResponse.json(
              {
                success: false,
                verified: false,
                status: "manual_review",
                error:
                  "ตรวจสลิปผ่านแล้วแต่บันทึกสิทธิ์ E-Book ขัดข้อง กรุณาส่งสลิปที่ LINE @deu6776s เพื่อปลดล็อกให้ทันทีครับ",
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
            plan: ebookPlan.id,
            unlocked_ebook: true,
            transRef: verification.transRef || "",
            bankName: verification.bankName || "",
            actualSlipAmount: verification.actualSlipAmount || ebookPlan.priceThb,
            message: `📚 ปลดล็อก E-Book คัมภีร์ดักหลอก วิชาครู 5 มาตรฐาน คุรุสภา ครบตลอดชีพเรียบร้อยแล้วครับ! อ่านบนเว็บ + พิมพ์/เซฟลง GoodNotes ได้ทันทีเลยครับ 🎓`,
          },
          { status: 200, headers: RESPONSE_HEADERS }
        );
      }

      const nextProExpiresAt = computeStackedProExpiry(existing, plan!.days);
      const nextStatsJson: Record<string, unknown> = {
        ...(existing?.stats_json && typeof existing.stats_json === "object"
          ? existing.stats_json
          : { answered: 0, correct: 0, streak: 1 }),
        proExpiresAt: nextProExpiresAt,
        lastProPlan: plan!.id,
        lastProPaidAt: new Date().toISOString(),
      };

      const updatedProfileLike = { is_pro: true, stats_json: nextStatsJson };
      const proDaysLeft = getProDaysLeft(updatedProfileLike);
      const proCardTier = getProCardTier(updatedProfileLike);

      if (existing) {
        const { error: updateErr } = await dbWriter
          .from("kurupro_profiles")
          .update({
            is_pro: true,
            stats_json: nextStatsJson,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);

        if (updateErr) {
          console.error("[KuruPro Verify-Slip] update error:", updateErr.message);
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
          .from("kurupro_profiles")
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
          console.error("[KuruPro Verify-Slip] insert error:", insertErr.message);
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
          plan: plan!.id,
          is_pro: true,
          pro_expires_at: nextProExpiresAt,
          proExpiresAt: nextProExpiresAt,
          pro_days_left: proDaysLeft,
          proDaysLeft: proDaysLeft,
          pro_card_tier: proCardTier,
          cardTier: proCardTier,
          transRef: verification.transRef || "",
          bankName: verification.bankName || "",
          actualSlipAmount: verification.actualSlipAmount || plan!.priceThb,
          message: `🎓 ขอบคุณที่สมัคร KuruPro ${plan!.label} ครับ! เปิดสิทธิ์ซ้อมไม่อั้น 300 ข้อ 5 มาตรฐาน (5 ตัวเลือก ก–จ) + Full Mock 100 ข้อ / 180 นาที + ดวล 1v1 ไม่อั้นให้แล้ว (คงเหลือ ${proDaysLeft ?? plan!.days} วัน) ขอให้สอบผ่านคว้าใบประกอบวิชาชีพครู B-License รอบเดียวเลยครับ!`,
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
    console.error("[KuruPro Verify-Slip] Unexpected error:", err);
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
