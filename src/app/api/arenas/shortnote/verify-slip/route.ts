import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getTGATProAdminWriter } from "@/utils/tgatpro/adminClient";
import {
  executeSlipVerification,
  pendingOrders,
} from "@/services/slip-verification";
import {
  FREE_DAILY_SINGLE_LIMIT,
  NO_STORE_HEADERS,
  getThaiDateKey,
} from "@/utils/tgatpro/quotaCookie";
import {
  getShortNoteConfig,
  isProfileProActive,
} from "@/data/arena-shortnotes";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  ...NO_STORE_HEADERS,
  "X-Content-Type-Options": "nosniff",
} as const;

const MAX_SLIP_BYTES = 6 * 1024 * 1024; // 6 MB

export async function POST(req: NextRequest) {
  try {
    // 1. Strict Authentication Check (Zero-Trust: ShortNote must bind to a real account)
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
            "กรุณาเข้าสู่ระบบ Google หรือ LINE ก่อนอัปโหลดสลิป เพื่อให้สิทธิ์ดาวน์โหลดชีตสรุปผูกกับบัญชีของคุณตลอดชีพครับ",
        },
        { status: 401, headers: RESPONSE_HEADERS }
      );
    }

    // 2. Parse FormData & Validate Arena Slug + Plan + Slip Image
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

    const rawSlug = String(formData.get("slug") || "").trim();
    const config = getShortNoteConfig(rawSlug);
    if (!config) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_slug",
          error: "ไม่พบชีตสรุปลายมือที่เลือก กรุณารีเฟรชหน้าแล้วลองใหม่อีกครั้งครับ",
        },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const rawPlan = String(formData.get("plan") || "").trim();
    const isDiscountPlan = rawPlan === "shortnote_39";
    const isStandardPlan = rawPlan === "shortnote_49";

    if (!isDiscountPlan && !isStandardPlan) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          status: "invalid_plan",
          error: "ไม่พบแพ็กเกจชีตสรุปที่เลือก กรุณาลองใหม่อีกครั้งครับ",
        },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const dbWriter = getTGATProAdminWriter(supabase);

    // Zero-Trust: Verify active PRO server-side before allowing 39 THB PRO-member discount
    if (isDiscountPlan) {
      const { data: checkProfile } = await dbWriter
        .from(config.profileTable)
        .select("is_pro, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{ is_pro: boolean; stats_json?: Record<string, unknown> | null }>();

      if (!isProfileProActive(checkProfile)) {
        return NextResponse.json(
          {
            success: false,
            verified: false,
            status: "pro_required_for_discount",
            error: `ราคาพิเศษ ${config.proPriceThb} ฿ สำหรับสมาชิก ${config.arenaName} PRO ที่ยังมีวันใช้งานอยู่ครับ บัญชีทั่วไปใช้ราคา ${config.standardPriceThb} ฿ ครับ`,
          },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
    }

    const expectedAmount = isDiscountPlan
      ? config.proPriceThb
      : config.standardPriceThb;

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
    const verifyUserId = `shortnote_${config.slug}_${user.id}`;
    const customerName =
      (user.user_metadata?.full_name as string | undefined) ||
      (user.user_metadata?.name as string | undefined) ||
      user.email ||
      `${config.arenaName}-${user.id.slice(0, 8)}`;

    pendingOrders.set(verifyUserId, {
      userId: verifyUserId,
      itemTitle: `${config.arenaName} ${config.title} (PDF ตลอดชีพ)`,
      baseAmount: expectedAmount,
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

    // 4. ONLY Approved Slips Unlock ShortNote via service_role (Day-0 RLS Compliant)
    if (verification.status === "approved") {
      const today = getThaiDateKey();
      const nowIso = new Date().toISOString();

      const { data: existing } = await dbWriter
        .from(config.profileTable)
        .select("is_pro, credits, display_name, stats_json")
        .eq("user_id", user.id)
        .maybeSingle<{
          is_pro: boolean;
          credits: number;
          display_name: string | null;
          stats_json?: Record<string, unknown> | null;
        }>();

      const prevStats =
        existing?.stats_json && typeof existing.stats_json === "object"
          ? existing.stats_json
          : { answered: 0, correct: 0, streak: 1 };

      const prevMap =
        prevStats.unlocked_shortnotes &&
        typeof prevStats.unlocked_shortnotes === "object" &&
        !Array.isArray(prevStats.unlocked_shortnotes)
          ? (prevStats.unlocked_shortnotes as Record<string, unknown>)
          : {};

      const nextStatsJson: Record<string, unknown> = {
        ...prevStats,
        unlocked_shortnote: true,
        unlocked_shortnotes: {
          ...prevMap,
          [config.shortnoteId]: {
            unlockedAt: nowIso,
            planId: rawPlan,
            amountPaid: expectedAmount,
          },
        },
      };

      if (existing) {
        const { error: updateErr } = await dbWriter
          .from(config.profileTable)
          .update({
            stats_json: nextStatsJson,
            updated_at: nowIso,
          })
          .eq("user_id", user.id);

        if (updateErr) {
          console.error(
            `[ShortNote Verify-Slip ${config.slug}] update error:`,
            updateErr.message
          );
          return NextResponse.json(
            {
              success: false,
              verified: false,
              status: "manual_review",
              error:
                "ตรวจสลิปผ่านแล้วแต่บันทึกสิทธิ์ชีตสรุปขัดข้อง กรุณาส่งสลิปที่ LINE @deu6776s เพื่อปลดล็อกให้ทันทีครับ",
            },
            { status: 500, headers: RESPONSE_HEADERS }
          );
        }
      } else {
        const { error: insertErr } = await dbWriter
          .from(config.profileTable)
          .insert({
            user_id: user.id,
            display_name: customerName.slice(0, 80),
            is_pro: false,
            credits: 0,
            daily_quota_date: today,
            daily_quota_left: FREE_DAILY_SINGLE_LIMIT,
            stats_json: nextStatsJson,
            updated_at: nowIso,
          });

        if (insertErr) {
          console.error(
            `[ShortNote Verify-Slip ${config.slug}] insert error:`,
            insertErr.message
          );
          return NextResponse.json(
            {
              success: false,
              verified: false,
              status: "manual_review",
              error:
                "ตรวจสลิปผ่านแล้วแต่บันทึกสิทธิ์ชีตสรุปขัดข้อง กรุณาส่งสลิปที่ LINE @deu6776s เพื่อปลดล็อกให้ทันทีครับ",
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
          unlocked: true,
          downloadUrl: `/api/arenas/shortnote/download?slug=${encodeURIComponent(config.slug)}`,
          message: `🎉 ปลดล็อก ${config.title} สำเร็จแล้ว! กดดาวน์โหลด PDF ฉบับเต็มได้ทันทีครับ`,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    // 5. Rejected / Duplicate / Manual Review
    return NextResponse.json(
      {
        success: false,
        verified: false,
        status: verification.status,
        error:
          verification.replyText ||
          "ไม่สามารถยืนยันสลิปอัตโนมัติได้ กรุณาตรวจสอบยอดโอนให้ตรงและอัปโหลดสลิปชัดๆ อีกครั้งครับ",
      },
      { status: 200, headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    console.error("[Arena ShortNote Verify-Slip API] Error:", err);
    return NextResponse.json(
      {
        success: false,
        verified: false,
        status: "error",
        error: "ระบบตรวจสอบสลิปขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง หรือทัก LINE @deu6776s ครับ",
      },
      { status: 500, headers: RESPONSE_HEADERS }
    );
  }
}
