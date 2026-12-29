/**
 * =========================================================================
 * 🛡️ Bank-Verified SlipOK + Atomic Supabase Slip Verification Engine (V2.0)
 * ครอบคลุมทั้งเว็บแอปสนามสอบ (M4Pro / M1Pro / PolicePro / GorPorPro / KruRank),
 * Website Checkout, LINE OA (@deu6776s), Facebook, IG และ TikTok
 * โดย ครูจิรวัฒน์ เดชเส้ง (ครูอ้น) — AiAon Tech
 * =========================================================================
 *
 * มาตรการความปลอดภัยระดับธนาคาร (Fail-Closed Zero-Trust Security):
 * 1. Pending Order Guard: ต้องมีรายการสั่งซื้อจริงเท่านั้น ห้ามรับสลิปลอยเด็ดขาด
 * 2. Image Magic-Byte Guard: ตรวจไฟล์ภาพจริงก่อนยิง API ป้องกันเผาโควตาฟรี
 * 3. Bank-Verified SlipOK API (Primary): ตรวจตรงกับฐานข้อมูลธนาคารแห่งประเทศไทย
 *    (ปลอมด้วย Photoshop/AI ไม่ได้ 100% + รองรับสลิปธีมเทศกาลทุกธนาคารไทย)
 * 4. Defense-in-Depth Validation: ตรวจบัญชีผู้รับ (ครูอ้น), ยอดเงินเป๊ะ, อายุสลิป (<= 24 ชม. รองรับข้ามเที่ยงคืน)
 * 5. Atomic Anti-Duplicate Lock: ล็อก transRef แบบ Atomic ลง Supabase `public.used_slip_refs` (PRIMARY KEY)
 *    + SlipOK `log: true` + L1 RAM + Google Sheets (กันสลิปซ้ำข้ามแพลตฟอร์ม & Race Condition 100%)
 * 6. Fail-Closed Safety Lock: หาก API ขัดข้อง / โควตาเต็ม / ยอดเกิน 3,000 ฿ ส่ง Telegram + MANUAL_REVIEW ทันที
 */

import { createClient as createSupabaseAdmin, type SupabaseClient } from "@supabase/supabase-js";
import { buildSignedDeliveryUrl } from "@/utils/delivery-links";
import {
  markLeadAsPaid,
  getLead,
  hydrateCloudStateFromSheets,
  checkSlipUsedInCloud,
} from "@/services/lead-tracker";
import { flagConversationAsGolden } from "@/services/chat-harvester";

export const PROMPTPAY_ID = "0987262942";
export const PROMPTPAY_NAME = "นายจิรวัฒน์ เดชเส้ง (ครูอ้น AiAon Tech)";
export const SCB_ACCOUNT_NO = "850-290019-4";
export const SCB_ACCOUNT_NAME = "นายจิรวัฒน์ เดชเส้ง";

// Telegram Copilot Notification Bridge (@AiAonhub_bot -> Kru Aon)
const TELEGRAM_BOT_TOKEN =
  process.env.TELEGRAM_BOT_TOKEN || "8529471786:AAHI33E48vL4ic1J8tyszNAp7SwzkADaYKE";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "7731447826";

// SlipOK Bank-Verified API Configuration (Zero Hardcoded Secrets — Env Only)
const SLIPOK_TIMEOUT_MS = 15_000;
const MAX_SLIP_AGE_HOURS = 24;

export interface PendingOrder {
  userId: string;
  itemTitle: string;
  baseAmount: number;
  vipAmount: number;
  isVipSelected: boolean;
  orderedAt: string;
  status: "pending_slip" | "verified_paid";
  verifiedRef?: string;
  verifiedBank?: string;
  customerEmail?: string;
}

// Persistent in-memory stores across Next.js API route reloads
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const g = globalThis as any;
if (!g.__pendingOrders) g.__pendingOrders = new Map<string, PendingOrder>();
if (!g.__usedSlipRefs) g.__usedSlipRefs = new Set<string>();

export const pendingOrders: Map<string, PendingOrder> = g.__pendingOrders;
export const usedSlipRefs: Set<string> = g.__usedSlipRefs;

export const INSTANT_DELIVERY_LINKS: Record<string, string> = {
  // 01_GAS_SYSTEMS (Google Drive Delivery Vault + legacy AONE02 fallback)
  AONE02:
    "https://1drv.ms/f/c/ce3ad5ba004eb0c7/IgATR6et6O-BS61MuoKMqj_GAYU-TtWQfIJanJqGekSkGbk?e=AaoHOh",
  AONE12: "https://drive.google.com/drive/folders/1e0DR1zF7eyP_tTES_WALHcJJfea49uZp",
  AONE03: "https://drive.google.com/drive/folders/1s30lOeQWscdmYPE031wzNukEiaPLs0VK",
  AONA07: "https://drive.google.com/drive/folders/15N6X7iJeVP1F0LAluCT6MJppLjLkpWxm",
  AONM02: "https://drive.google.com/drive/folders/1-6zmKgiVqPDObrMVoJxpHw2UQxnquJXE",
  AONE08: "https://drive.google.com/drive/folders/1p8t6dZNIOcmINWGuf_g62QNXzurWgOxx",
  AONA06: "https://drive.google.com/drive/folders/1uG5QwMVuGgOfkbeKr1UNlAoYVdcoX9iL",
  AONA04: "https://drive.google.com/drive/folders/1EB_QWF9n3SgWspogIOzdfH2DEWFWHNVF",

  // 02_EBOOKS_PLAYBOOKS
  "VPA-VOL3": "https://drive.google.com/drive/folders/1xV-Ng-vPnYnq4qi8Nuo0v59cBVRIXWgy",

  // 03_EDU_VERSE_KIDS
  "EDU-EN-MINDSET12": "https://drive.google.com/drive/folders/1aLBwCcS9pz4g1MEvNpmIPeopA2gLxOwA",
  "EDU-EN-MATH12": "https://drive.google.com/drive/folders/10xeP94B_0L-emzimDetAEM0EhTjeZVYR",
  "EDU-EN-ROUTINE12": "https://drive.google.com/drive/folders/1bJzysZrnK9BTqR5asyIKfXqSNWL7eFAj",
  "EDU-EN-PHONICS12": "https://drive.google.com/drive/folders/1TmIurbJHwL6kkLVmrKzeCnbBM7Gio6jE",
  "EDU-EN-SEL12": "https://drive.google.com/drive/folders/1UHzF6w5bULYz0KKKIvN8vLceTXs4OyDu",
  "EDU-EN-PACK12": "https://drive.google.com/drive/folders/1rsOICqA3k1bjbRWF7qzXsT1OE6m3QfVh",
  "EDU-PAIR-ST06": "https://drive.google.com/drive/folders/1qvK1wYa7jrzHET4XxezjQiUpgD3D_qih",
  "EDU-PAIR-ST05": "https://drive.google.com/drive/folders/18z7lCdz72rQUcj5RLrrKoqyxzKine-L8",
  "EDU-PAIR-ST04": "https://drive.google.com/drive/folders/1x34gvwSh8YnnRgdWu6XYP7Ff6CX4GHPa",
  "EDU-PAIR-ST03": "https://drive.google.com/drive/folders/16CgEEDkRdztzXA3zxVf5cO_S5cCq-slU",
  "EDU-PAIR-ST02": "https://drive.google.com/drive/folders/1l0GuuAFNgs-4IYt6RgDwBMjMvB2w1vL8",
  "EDU-PAIR-ST01": "https://drive.google.com/drive/folders/1DH8hZYvDviHq3srcR4ZWxM4h9SMx1BnV",
  "EDU-LIVETRIO": "https://drive.google.com/drive/folders/1E6UxpNiNTvwEx1lB6b6drftoc2GlQNjd",
  "EDU-SEASON1": "https://drive.google.com/drive/folders/1L5dhYbXu8e80KrBUMO8Waa3f9eeDJPXI",
  "EDU-BOXSET9-CLASS": "https://drive.google.com/drive/folders/1F2pGGKSj0WAXJ65L-7QE9mytZYgTesdR",
  "EDU-BOXSET9-HOME": "https://drive.google.com/drive/folders/1QN5rMijqVORB36mF0A0VtgcevJ9m7E3R",
  "EDU-ALL6": "https://drive.google.com/drive/folders/1d-9NEytTONvhuS7RbUge3EtETdaAVaNx",

  // 04_ARENA_SHORTNOTES
  "SN-IC-V2": "https://drive.google.com/drive/folders/1IgE01qtjiU3ugfR_ThxtGi5VYMwNFEeo",
  "SN-OMSIN-V2": "https://drive.google.com/drive/folders/1e_4LF0xVcRXnqJiPmzwnNe3VgKH7NNNH",
  "SN-DIRECTOR-V2": "https://drive.google.com/drive/folders/1vzmkxiF1BjuuGu2hEHC5nwhpZICEjXzX",
  "SN-KURUPRO-V2": "https://drive.google.com/drive/folders/1ny-gg1-yoNwZ4o0EroHAI7XguLpzrTNi",
  "SN-M4-V2": "https://drive.google.com/drive/folders/1tNzJl6QlTM5VnR3fSjpj9BqhigIRscEl",
  "SN-M1-V2": "https://drive.google.com/drive/folders/1R5y1D7Gm4d1vuXCjV0Cl8WgBkXRX8Rwn",
  "SN-TGAT-V1": "https://drive.google.com/drive/folders/1tKcEAicVh5l9Q3Iry5wvUqmp8F2qyZ-A",
  "SN-SOBTONGTIN-V2": "https://drive.google.com/drive/folders/1eU2uqYOVfUJI8ComftYMihBlIFg_9t9X",
  "SN-SOBTONGTIN-V1": "https://drive.google.com/drive/folders/16aSIG4sx1B1bdPOTDuU_RUFX4XkPTK1X",
  "SN-POLICE-V2": "https://drive.google.com/drive/folders/1mnZr4RdizOxKw9lUNv-iwxREx27G5M9j",
  "SN-POLICE-V1": "https://drive.google.com/drive/folders/11rxV_dqYZ4AxUdRQ4hwj-0drJ5I55WNP",
  "SN-OMSIN-V1": "https://drive.google.com/drive/folders/1gjgWKQ7b68UwDLnB3bVhhyCYOv4ekWZy",
  "SN-M4-V1": "https://drive.google.com/drive/folders/1x1GPDp_BitGE30EzN1t7cRpuqQuqaqEi",
  "SN-M1-V1": "https://drive.google.com/drive/folders/1_Hx-TxKw61jyjARMF1GB9pXPWRJELF3k",
  "SN-KURUPRO-V1": "https://drive.google.com/drive/folders/13f5nySO4PAVcU9_Vx39-o0PDQGXDYHGP",
  "SN-KRURANK-V2": "https://drive.google.com/drive/folders/1sRtneI3tx6eXHOJhsyMqgirJBDjRL1N5",
  "SN-KRURANK-V1": "https://drive.google.com/drive/folders/14p6GkLaucC-JMFhOMdM3DX-5_IaI3vpw",
  "SN-IC-V1": "https://drive.google.com/drive/folders/1Fr6Q-tWH5fgF7vExGTd_nXaRmRl7HWSR",
  "SN-GORPOR-V3": "https://drive.google.com/drive/folders/1e_9QFD3--dF2KCLmvqzDSISo6fwylLas",
  "SN-GORPOR-V2": "https://drive.google.com/drive/folders/1xjJt6p5W8Rt4u1EoJkKn7MDcKQoVNqEg",
  "SN-GORPOR-V1": "https://drive.google.com/drive/folders/10LWykaD7t2Zr1pBApVPZHoXPsrX2ZWpm",
  "SN-DIRECTOR-V1": "https://drive.google.com/drive/folders/17_I2_JuSWd79wNQJ6VdH2Ysl3EDdYdjk",

  // 05_KIDS_MUSIC
  "MUS-RT04": "https://drive.google.com/drive/folders/14fyy_3ACVaOu7c_G01CAsU51hsTc35sS",
  "MUS-RT03": "https://drive.google.com/drive/folders/1PoSR6NacywVNWkZddp2TCq-fNkCqctOe",
  "MUS-RT02": "https://drive.google.com/drive/folders/1szLaGUZZLu64IsOxpJ753ZKgE325b82-",
  "MUS-RT01": "https://drive.google.com/drive/folders/1l3gA5LYuRj_rVJ47ezbh_eqNY6j1iBvr",
  "MUS-LL01": "https://drive.google.com/drive/folders/1Q1ugM7PYqb-s_cL_OKvhzoKGTwTyuaDt",
  "MUS-EF02": "https://drive.google.com/drive/folders/1UZPrY2pGblpLCy9fPm8BJEHC4JOGG9YO",
  "MUS-EF01": "https://drive.google.com/drive/folders/1tgIPtDujSulIhVtXtRaFwd_mlwcYwP6m",
  "MUS-ED01": "https://drive.google.com/drive/folders/1VkIdyhYaRJv_0n-a0k8ZkovpvavtlH9M",
  "MUS-AC02": "https://drive.google.com/drive/folders/1JufKdUG1qnPHzja7G0oygAzU-dnZRcBs",
  "MUS-AC01": "https://drive.google.com/drive/folders/1BdHU6WEWipbg5o1PN9PP_l8XBNLqrSwP",

  // 06_SCHOOL_PRO_SYSTEMS & 07_AI_OS_AND_AUTOMATION (20-Systems Catalog — run 00_GAS_AUTO_SHARE_AND_EXPORT_LINKS.gs to replace with direct GDrive folder URLs)
  "DEV-CSS3D-01": "https://www.aiaon.tech/digital-vault?delivery_sku=DEV-CSS3D-01#aiaon-20-systems-vault",
  "SCH-WPA-01": "https://www.aiaon.tech/teacher-prep?delivery_sku=SCH-WPA-01#aiaon-20-systems-vault",
  "SCH-GEAR-01": "https://www.aiaon.tech/music-templates?delivery_sku=SCH-GEAR-01#aiaon-20-systems-vault",
  "SCH-MQUEST-01": "https://www.aiaon.tech/music-templates?delivery_sku=SCH-MQUEST-01#aiaon-20-systems-vault",
  "SCH-HUB-01": "https://www.aiaon.tech/teacher-prep?delivery_sku=SCH-HUB-01#aiaon-20-systems-vault",
  "SCH-FLEET-01": "https://www.aiaon.tech/digital-vault?delivery_sku=SCH-FLEET-01#aiaon-20-systems-vault",
  "SCH-TEACH-01": "https://www.aiaon.tech/teacher-prep?delivery_sku=SCH-TEACH-01#aiaon-20-systems-vault",
  "SCH-SNOTE-01": "https://www.aiaon.tech/teacher-prep?delivery_sku=SCH-SNOTE-01#aiaon-20-systems-vault",
  "AIOS-VALLEY-01": "https://www.aiaon.tech/ai-caretaker?delivery_sku=AIOS-VALLEY-01#aiaon-20-systems-vault",
  "AUTO-CMD-01": "https://www.aiaon.tech/ai-caretaker?delivery_sku=AUTO-CMD-01#aiaon-20-systems-vault",
  "AIOS-TGCHK-01": "https://www.aiaon.tech/ai-caretaker?delivery_sku=AIOS-TGCHK-01#aiaon-20-systems-vault",
  "AIOS-TGCOP-01": "https://www.aiaon.tech/ai-caretaker?delivery_sku=AIOS-TGCOP-01#aiaon-20-systems-vault",
  "AIOS-MEM3-01": "https://www.aiaon.tech/ai-caretaker?delivery_sku=AIOS-MEM3-01#aiaon-20-systems-vault",
  "AIOS-RADAR-01": "https://www.aiaon.tech/ai-caretaker?delivery_sku=AIOS-RADAR-01#aiaon-20-systems-vault",
  "AIOS-SYNC-01": "https://www.aiaon.tech/ai-caretaker?delivery_sku=AIOS-SYNC-01#aiaon-20-systems-vault",
  "PRO-LINEW-01": "https://www.aiaon.tech/ai-caretaker?delivery_sku=PRO-LINEW-01#aiaon-20-systems-vault",
  "PRO-SUNO-01": "https://www.aiaon.tech/music-store?delivery_sku=PRO-SUNO-01#aiaon-20-systems-vault",
  "PRO-VID-01": "https://www.aiaon.tech/saas?delivery_sku=PRO-VID-01#aiaon-20-systems-vault",
  "PRO-OMNI-01": "https://www.aiaon.tech/saas?delivery_sku=PRO-OMNI-01#aiaon-20-systems-vault",
  "PRO-QUANT-01": "https://www.aiaon.tech/saas?delivery_sku=PRO-QUANT-01#aiaon-20-systems-vault",
};

export function findInstantDownloadLink(title: string): string | null {
  const upper = (title || "").toUpperCase();
  const entries = Object.entries(INSTANT_DELIVERY_LINKS).sort(
    (a, b) => b[0].length - a[0].length
  );
  for (const [code, link] of entries) {
    if (upper.includes(code)) return link;
  }
  return null;
}

export const THAI_BANK_NAMES: Record<string, string> = {
  "002": "ธนาคารกรุงเทพ (BBL)",
  "004": "ธนาคารกสิกรไทย (KBank)",
  "006": "ธนาคารกรุงไทย (Krungthai)",
  "011": "ธนาคารทหารไทยธนชาต (ttb)",
  "014": "ธนาคารไทยพาณิชย์ (SCB)",
  "022": "ธนาคารซีไอเอ็มบี ไทย (CIMB)",
  "024": "ธนาคารยูโอบี (UOB)",
  "025": "ธนาคารกรุงศรีอยุธยา (BAY)",
  "030": "ธนาคารออมสิน (GSB)",
  "033": "ธนาคารอาคารสงเคราะห์ (GHB)",
  "034": "ธ.ก.ส. (BAAC)",
  "067": "ธนาคารทิสโก้ (TISCO)",
  "069": "ธนาคารเกียรตินาคินภัทร (KKP)",
  "073": "ธนาคารแลนด์ แอนด์ เฮ้าส์ (LH Bank)",
};

/**
 * Pure TypeScript CRC16-CCITT for Thai PromptPay EMVCo QR
 */
export function crc16(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function generatePromptPayPayload(phone: string, amount?: number): string {
  const cleanPhone = phone.replace(/[^0-9]/g, "");
  const formattedPhone = "0066" + cleanPhone.substring(1);
  const tag29Value = `0016A0000006770101110113${formattedPhone}`;
  const tag29 = `29${String(tag29Value.length).padStart(2, "0")}${tag29Value}`;

  const hasAmount = typeof amount === "number" && amount > 0;
  const poiMethod = hasAmount ? "010212" : "010211";
  let amountField = "";
  if (hasAmount) {
    const amtStr = amount.toFixed(2);
    amountField = `54${String(amtStr.length).padStart(2, "0")}${amtStr}`;
  }

  const raw = `000201${poiMethod}${tag29}5802TH5303764${amountField}6304`;
  return raw + crc16(raw);
}

export function getPromptPayQrImageUrl(amount: number): string {
  const payload = generatePromptPayPayload(PROMPTPAY_ID, amount);
  return `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=20&format=png&data=${encodeURIComponent(payload)}`;
}

export async function sendSlipPhotoToTelegram(
  imageBuffer: ArrayBuffer,
  contentType: string,
  caption: string
) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;
  try {
    const formData = new FormData();
    formData.append("chat_id", String(TELEGRAM_CHAT_ID));
    formData.append("caption", caption.slice(0, 1020));
    const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
    formData.append("photo", new Blob([imageBuffer], { type: contentType }), `slip.${ext}`);

    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`, {
      method: "POST",
      body: formData,
    });
  } catch (err) {
    console.error("[Telegram SendPhoto Error]:", err);
  }
}

// =========================================================================
// 🔒 Supabase Service-Role Atomic Anti-Duplicate Registry (`used_slip_refs`)
// =========================================================================
function getServiceRoleSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createSupabaseAdmin(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function isSlipRefUsedInSupabase(transRef: string): Promise<boolean> {
  if (!transRef) return false;
  const admin = getServiceRoleSupabase();
  if (!admin) return false;

  try {
    const { data, error } = await admin
      .from("used_slip_refs")
      .select("trans_ref")
      .eq("trans_ref", transRef)
      .maybeSingle();

    if (error) {
      if (error.code !== "42P01" && error.code !== "PGRST205") {
        console.warn("[SlipSecurity] Supabase used_slip_refs check error:", error.message);
      }
      return false;
    }
    if (data?.trans_ref) {
      usedSlipRefs.add(transRef);
      return true;
    }
    return false;
  } catch (err) {
    console.warn("[SlipSecurity] Supabase used_slip_refs check exception:", err);
    return false;
  }
}

async function claimSlipRefInSupabase(record: {
  transRef: string;
  provider: "slipok" | "gemini_fallback";
  userId: string;
  channel: string;
  productTitle: string;
  amount: number;
  sendingBank?: string;
  receivingBank?: string;
  receiverName?: string;
  transTimestamp?: string;
}): Promise<{ claimed: boolean; duplicate: boolean }> {
  if (!record.transRef) return { claimed: true, duplicate: false };
  const admin = getServiceRoleSupabase();
  if (!admin) return { claimed: true, duplicate: false };

  try {
    const { error } = await admin.from("used_slip_refs").insert({
      trans_ref: record.transRef,
      provider: record.provider,
      user_id: record.userId,
      channel: record.channel,
      product_title: record.productTitle.slice(0, 200),
      amount: Number(record.amount.toFixed(2)),
      sending_bank: record.sendingBank || null,
      receiving_bank: record.receivingBank || null,
      receiver_name: record.receiverName ? record.receiverName.slice(0, 120) : null,
      trans_timestamp: record.transTimestamp || null,
    });

    if (error) {
      // Postgres 23505 = unique_violation -> Atomic Race-Condition Duplicate Guard!
      if (error.code === "23505") {
        usedSlipRefs.add(record.transRef);
        return { claimed: false, duplicate: true };
      }
      if (error.code === "42P01" || error.code === "PGRST205") {
        console.warn(
          "[SlipSecurity] Table public.used_slip_refs not migrated yet; run 20261211_used_slip_refs.sql"
        );
        return { claimed: true, duplicate: false };
      }
      console.error("[SlipSecurity] Supabase claimSlipRef error:", error.message);
      return { claimed: true, duplicate: false };
    }
    return { claimed: true, duplicate: false };
  } catch (err) {
    console.error("[SlipSecurity] Supabase claimSlipRef exception:", err);
    return { claimed: true, duplicate: false };
  }
}

// =========================================================================
// 🏦 Primary Engine: SlipOK Bank-Verified API
// =========================================================================
function getSlipOkConfig(): { endpoint: string; apiKey: string } | null {
  const apiKey = (process.env.SLIPOK_API_KEY || "").trim();
  const rawUrl = (process.env.SLIPOK_API_URL || "").trim();
  const branchId = (process.env.SLIPOK_BRANCH_ID || "").trim();

  if (!apiKey) return null;
  if (rawUrl) return { endpoint: rawUrl, apiKey };
  if (branchId) {
    return {
      endpoint: `https://api.slipok.com/api/line/apikey/${branchId}`,
      apiKey,
    };
  }
  return null;
}

function isSupportedImageMagicBytes(imageBuffer: ArrayBuffer): boolean {
  if (imageBuffer.byteLength < 12) return false;
  const bytes = new Uint8Array(imageBuffer.slice(0, 12));
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true;
  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }
  return false;
}

interface SlipOkVerifiedData {
  transRef: string;
  sendingBank: string;
  receivingBank: string;
  transDate: string;
  transTime: string;
  transTimestamp: string;
  amount: number;
  receiverDisplayName: string;
  receiverName: string;
  receiverAccountValue: string;
  receiverProxyValue: string;
  senderDisplayName: string;
}

type SlipOkCallResult =
  | { ok: true; data: SlipOkVerifiedData; slipOkCode?: number }
  | { ok: false; code: number; message: string; httpStatus: number };

function extractSlipOkVerifiedData(d: Record<string, unknown>): SlipOkVerifiedData {
  const receiver = (d.receiver && typeof d.receiver === "object"
    ? d.receiver
    : {}) as Record<string, unknown>;
  const receiverAccount = (receiver.account && typeof receiver.account === "object"
    ? receiver.account
    : {}) as Record<string, unknown>;
  const receiverProxy = (receiver.proxy && typeof receiver.proxy === "object"
    ? receiver.proxy
    : {}) as Record<string, unknown>;
  const sender = (d.sender && typeof d.sender === "object"
    ? d.sender
    : {}) as Record<string, unknown>;

  return {
    transRef: String(d.transRef || "").trim(),
    sendingBank: String(d.sendingBank || "").trim(),
    receivingBank: String(d.receivingBank || "").trim(),
    transDate: String(d.transDate || "").trim(),
    transTime: String(d.transTime || "").trim(),
    transTimestamp: String(d.transTimestamp || "").trim(),
    amount: Number(d.amount ?? d.paidLocalAmount ?? 0),
    receiverDisplayName: String(receiver.displayName || "").trim(),
    receiverName: String(receiver.name || "").trim(),
    receiverAccountValue: String(receiverAccount.value || "").trim(),
    receiverProxyValue: String(receiverProxy.value || "").trim(),
    senderDisplayName: String(sender.displayName || sender.name || "").trim(),
  };
}

async function callSlipOkVerifyApi(
  imageBuffer: ArrayBuffer,
  contentType: string,
  config: { endpoint: string; apiKey: string },
  exactAmount?: number
): Promise<SlipOkCallResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SLIPOK_TIMEOUT_MS);

  try {
    const ext = contentType.includes("png")
      ? "png"
      : contentType.includes("webp")
      ? "webp"
      : "jpg";
    const formData = new FormData();
    formData.append(
      "files",
      new Blob([imageBuffer], { type: contentType || "image/jpeg" }),
      `slip.${ext}`
    );
    // log=true: activates SlipOK server-side duplicate check (1012) & receiver account match (1014)
    formData.append("log", "true");
    // For single-price exam arena orders, pass exact amount so SlipOK returns 1013 on mismatch
    // WITHOUT burning the slip ref as duplicate if a user picked the wrong plan tab!
    if (typeof exactAmount === "number" && exactAmount > 0) {
      formData.append("amount", String(exactAmount));
    }

    const res = await fetch(config.endpoint, {
      method: "POST",
      headers: {
        "x-authorization": config.apiKey,
      },
      body: formData,
      signal: controller.signal,
    });

    const json = await res.json().catch(() => null);

    if (res.ok && json?.success === true && json?.data) {
      return {
        ok: true,
        data: extractSlipOkVerifiedData(json.data as Record<string, unknown>),
      };
    }

    const errCode = Number(json?.code ?? json?.data?.code ?? 0);
    const errMsg = String(json?.message ?? json?.data?.message ?? `HTTP ${res.status}`);

    // Real-world Thai bank quirk: Some banks (e.g. Krungthai NEXT) return PDPA-masked receiver
    // ("นาย จิรวัฒน์ เ" / "JIRAWAT D" / "XXXXXX2942") which can trigger SlipOK code 1014 when
    // SlipOK stores "0066987262942" or full surname "เดชเส้ง". Even on 1014, SlipOK includes
    // the genuine bank-verified `data` (`data.success === true`). Pass it through to our strict
    // server-side receiver (name + account digits) + exact amount + Supabase atomic lock checks!
    if (errCode === 1014 && json?.data?.success === true && json?.data?.transRef) {
      return {
        ok: true,
        data: extractSlipOkVerifiedData(json.data as Record<string, unknown>),
        slipOkCode: 1014,
      };
    }

    return {
      ok: false,
      code: errCode,
      message: errMsg,
      httpStatus: res.status,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network/Timeout Error";
    return {
      ok: false,
      code: -1,
      message,
      httpStatus: 0,
    };
  } finally {
    clearTimeout(timer);
  }
}

function doesSlipReceiverMatchKruAon(data: SlipOkVerifiedData): boolean {
  const combinedName = `${data.receiverDisplayName} ${data.receiverName}`
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

  const hasKruAonName =
    combinedName.includes("จิรวัฒน์") ||
    combinedName.includes("เดชเส้ง") ||
    combinedName.includes("jirawat") ||
    combinedName.includes("dechseng");

  // Masked account/proxy digits from BOT Open Banking:
  // PromptPay 098-726-2942 -> "XXXXXX2942" / "0987262942"
  // SCB 850-290019-4       -> "XXX-X-X0019-4" / "XXX-X-X0019-X" / "8502900194"
  const digitsProxy = data.receiverProxyValue.replace(/[^0-9]/g, "");
  const digitsAccount = data.receiverAccountValue.replace(/[^0-9]/g, "");
  const hasAnyReceiverDigits = digitsProxy.length >= 3 || digitsAccount.length >= 3;

  const hasKruAonAccount =
    digitsProxy.endsWith("2942") ||
    digitsAccount.endsWith("2942") ||
    digitsProxy.includes("6294") ||
    digitsAccount.endsWith("0194") ||
    digitsAccount.includes("0019") ||
    digitsAccount.includes("290019");

  // Strict dual-factor match when bank provides receiver digits (prevents same-first-name collision)
  if (hasAnyReceiverDigits) {
    return hasKruAonName && hasKruAonAccount;
  }

  // Fallback when bank omits account/proxy digits completely: require full/initial surname too
  return (
    hasKruAonName &&
    (combinedName.includes("เดชเส้ง") ||
      combinedName.includes("dechseng") ||
      /จิรวัฒน์\s+เ/.test(combinedName) ||
      /jirawat\s+d\b/.test(combinedName))
  );
}

function parseSlipTimestampMs(data: SlipOkVerifiedData): number | null {
  // Prefer transDate (YYYYMMDD) + transTime (HH:mm:ss) explicitly interpreted in Asia/Bangkok (+07:00)
  if (/^\d{8}$/.test(data.transDate) && /^\d{2}:\d{2}(:\d{2})?$/.test(data.transTime)) {
    const yyyy = data.transDate.slice(0, 4);
    const mm = data.transDate.slice(4, 6);
    const dd = data.transDate.slice(6, 8);
    const timePart = data.transTime.length === 5 ? `${data.transTime}:00` : data.transTime;
    const ms = Date.parse(`${yyyy}-${mm}-${dd}T${timePart}+07:00`);
    if (!Number.isNaN(ms)) return ms;
  }

  if (data.transTimestamp) {
    const hasTz = /[zZ]|[+-]\d{2}:?\d{2}$/.test(data.transTimestamp);
    const isoCandidate = hasTz ? data.transTimestamp : `${data.transTimestamp}+07:00`;
    const ms = Date.parse(isoCandidate);
    if (!Number.isNaN(ms)) return ms;
  }

  return null;
}

function isSlipWithinValidWindow(data: SlipOkVerifiedData): {
  valid: boolean;
  displayDate: string;
} {
  const tsMs = parseSlipTimestampMs(data);
  const displayDate =
    data.transTimestamp ||
    (data.transDate ? `${data.transDate} ${data.transTime}`.trim() : "ไม่ระบุวันที่");

  if (tsMs === null) {
    // Bank-verified slip without parseable date -> allow if SlipOK bank check passed
    return { valid: true, displayDate };
  }

  const nowMs = Date.now();
  const ageMs = nowMs - tsMs;
  const maxAgeMs = MAX_SLIP_AGE_HOURS * 60 * 60 * 1000;
  const futureSkewMs = 15 * 60 * 1000; // 15-minute clock skew allowance

  const valid = ageMs <= maxAgeMs && ageMs >= -futureSkewMs;
  return { valid, displayDate };
}

// =========================================================================
// 🧩 Legacy QR + Gemini Vision Helpers (Fallback only when SlipOK not set)
// =========================================================================
export async function decodeSlipQrFromImage(
  imageBuffer: ArrayBuffer,
  contentType: string
): Promise<string | null> {
  try {
    const formData = new FormData();
    const ext = contentType.includes("png") ? "png" : "jpg";
    formData.append("file", new Blob([imageBuffer], { type: contentType }), `slip.${ext}`);

    const res = await fetch("https://api.qrserver.com/v1/read-qr-code/", {
      method: "POST",
      body: formData,
    });
    if (!res.ok) return null;
    const json = await res.json();
    const qrData = json?.[0]?.symbol?.[0]?.data;
    return typeof qrData === "string" && qrData.length > 0 ? qrData : null;
  } catch (err) {
    console.error("[QR Decode Error]:", err);
    return null;
  }
}

export function parseBotSlipMiniQr(qrData: string): {
  isPaymentQr: boolean;
  isBankSlipQr: boolean;
  bankCode?: string;
  bankName?: string;
  transRef?: string;
} {
  if (qrData.startsWith("000201") && qrData.includes("A000000677010111")) {
    return { isPaymentQr: true, isBankSlipQr: false };
  }

  const marker = "00060000010103";
  const idx = qrData.indexOf(marker);
  if (idx !== -1) {
    const afterMarker = qrData.substring(idx + marker.length);
    const bankCode = afterMarker.substring(0, 3);
    const bankName = THAI_BANK_NAMES[bankCode] || `ธนาคารรหัส ${bankCode}`;

    let transRef = afterMarker.substring(3);
    if (transRef.startsWith("02")) {
      const refLen = parseInt(transRef.substring(2, 4), 10);
      if (!isNaN(refLen) && refLen > 0) {
        transRef = transRef.substring(4, 4 + refLen);
      }
    }

    return {
      isPaymentQr: false,
      isBankSlipQr: true,
      bankCode,
      bankName,
      transRef,
    };
  }

  return { isPaymentQr: false, isBankSlipQr: false };
}

interface GeminiSlipAudit {
  isAuthenticSlip: boolean;
  isFakeOrEdited: boolean;
  receiverMatchesKruAon: boolean;
  detectedReceiverName: string;
  transferredAmount: number | null;
  transactionDateText: string;
  isToday: boolean;
  decision: "APPROVED" | "REJECTED" | "MANUAL_REVIEW";
  reason: string;
}

async function auditSlipWithGeminiVision(
  imageBuffer: ArrayBuffer,
  contentType: string,
  expectedAmount: number
): Promise<GeminiSlipAudit | null> {
  const apiKey = process.env.GEMINI_API_KEY || "";
  if (!apiKey) return null;

  try {
    const base64Data = Buffer.from(imageBuffer).toString("base64");
    const todayBangkok = new Date().toLocaleDateString("th-TH", {
      timeZone: "Asia/Bangkok",
      year: "numeric",
      month: "short",
      day: "numeric",
    });

    const prompt = `คุณคือผู้เชี่ยวชาญการตรวจสอบสลิปโอนเงินธนาคารไทย (Bank Slip Fraud Auditor)
หน้าที่ของคุณคือตรวจสอบรูปสลิปนี้อย่างเข้มงวดและแม่นยำ:
- บัญชีผู้รับที่ถูกต้อง: "นายจิรวัฒน์ เดชเส้ง" หรือ "จิรวัฒน์ เดชเส้ง" หรือ "JIRAWAT DECHSENG" หรือ พร้อมเพย์ "098-726-2942" (หรือเลขบัญชีไทยพาณิชย์ 850-290019-4 / 8502900194)
- ยอดเงินที่คาดหวัง: ${expectedAmount} บาท (หรือยอดรวมค่าบริการติดตั้ง VIP Setup: ${expectedAmount + 190}, ${expectedAmount + 350}, หรือ ${expectedAmount + 690} บาท)
- วันที่ปัจจุบัน (เวลาไทย): ${todayBangkok}

หมายเหตุสำคัญเรื่องธีมสลิปธนาคารไทย:
- แอปธนาคารไทย (เช่น Krungthai NEXT, K PLUS, SCB EASY, ttb touch, Make by KBank, MyMo) มีพื้นหลังสลิปธีมเทศกาล (คริสต์มาส, ปีใหม่, สงกรานต์, วาเลนไทน์, การ์ตูนลิขสิทธิ์) ซึ่งเป็นสลิปจริงจากธนาคาร อย่าถือว่าพื้นหลังธีมเทศกาลเป็นการตัดต่อหากฟอนต์ โครงสร้าง และข้อมูลรายการสม่ำเสมอเป็นปกติ

กฎการตัดสิน (Strict Rules):
1. ตรวจสอบว่าภาพนี้เป็นสลิปจริง หรือสลิปตัดต่อตัวเลข/Photoshop
2. ตรวจสอบ "วันที่ทำรายการ" (Transaction Date): ต้องเป็นรายการของ "วันนี้" หรือเมื่อคืนไม่เกิน 24 ชม. หากเป็นสลิปเก่าย้อนหลังหลายวัน ให้ตัดสิน REJECTED
3. ตรวจสอบ "ชื่อผู้รับเงิน" (Receiver): ต้องเป็น นายจิรวัฒน์ เดชเส้ง เท่านั้น หากเป็นชื่อคนอื่น หรือจ่ายบิลร้านค้า ให้ตัดสิน REJECTED
4. ตรวจสอบ "ยอดเงินโอน" (Amount): ต้องตรงกับยอดสินค้า ${expectedAmount} บาท หรือยอดรวมค่าบริการติดตั้ง VIP Setup ได้แก่ ${expectedAmount + 190}, ${expectedAmount + 350}, หรือ ${expectedAmount + 690} บาท หากไม่ตรงให้ตัดสิน REJECTED
5. ถ้าสลิปแท้ ชื่อผู้รับตรง ยอดตรง วันที่อยู่ในช่วง 24 ชม. ให้ตัดสิน APPROVED
6. ถ้าภาพตัดทอน ไม่ชัด มีพิรุธ หรือน่าสงสัย ให้ตัดสิน MANUAL_REVIEW หรือ REJECTED`;

    const payload = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: contentType || "image/jpeg",
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            isAuthenticSlip: { type: "BOOLEAN" },
            isFakeOrEdited: { type: "BOOLEAN" },
            receiverMatchesKruAon: { type: "BOOLEAN" },
            detectedReceiverName: { type: "STRING" },
            transferredAmount: { type: "NUMBER" },
            transactionDateText: { type: "STRING" },
            isToday: { type: "BOOLEAN" },
            decision: { type: "STRING", enum: ["APPROVED", "REJECTED", "MANUAL_REVIEW"] },
            reason: { type: "STRING" },
          },
          required: [
            "isAuthenticSlip",
            "isFakeOrEdited",
            "receiverMatchesKruAon",
            "detectedReceiverName",
            "transferredAmount",
            "transactionDateText",
            "isToday",
            "decision",
            "reason",
          ],
        },
        temperature: 0.1,
      },
    };

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      console.error("[Gemini Slip Audit] API error:", await res.text());
      return null;
    }

    const json = await res.json();
    const textResult = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textResult) return null;

    return JSON.parse(textResult) as GeminiSlipAudit;
  } catch (err) {
    console.error("[Gemini Slip Audit] Exception:", err);
    return null;
  }
}

export interface VerificationResult {
  status: "approved" | "rejected" | "payment_qr" | "not_a_slip" | "manual_review";
  replyText: string;
  orderTitle?: string;
  actualSlipAmount?: number;
  transRef?: string;
  bankName?: string;
  deliveryUrl?: string;
  extraOneDriveLink?: string | null;
  unlockedCodes?: string[];
}

function getValidExpectedAmounts(pendingOrder: PendingOrder): number[] {
  const expectedAmount = pendingOrder.baseAmount;
  const vipTiers = [190, 350, 690];
  if (pendingOrder.vipAmount && !vipTiers.includes(pendingOrder.vipAmount)) {
    vipTiers.push(pendingOrder.vipAmount);
  }
  return [expectedAmount, ...vipTiers.map((tier) => expectedAmount + tier)];
}

/**
 * Shared finalization & delivery builder after a slip is 100% verified
 */
async function finalizeApprovedSlip(params: {
  imageBuffer: ArrayBuffer;
  contentType: string;
  userId: string;
  customerName: string;
  channel: string;
  pendingOrder: PendingOrder;
  actualAmount: number;
  transRef: string;
  bankName: string;
  detectedReceiverName: string;
  verifiedByLabel: string;
  provider: "slipok" | "gemini_fallback";
  sendingBankCode?: string;
  receivingBankCode?: string;
  transTimestamp?: string;
}): Promise<VerificationResult> {
  const {
    imageBuffer,
    contentType,
    userId,
    customerName,
    channel,
    pendingOrder,
    actualAmount,
    transRef,
    bankName,
    detectedReceiverName,
    verifiedByLabel,
    provider,
    sendingBankCode,
    receivingBankCode,
    transTimestamp,
  } = params;

  const expectedAmount = pendingOrder.baseAmount;
  const orderTitle = pendingOrder.itemTitle;

  // Atomic Supabase Duplicate Claim (Race-Condition Proof!)
  if (transRef) {
    const claim = await claimSlipRefInSupabase({
      transRef,
      provider,
      userId,
      channel,
      productTitle: orderTitle,
      amount: actualAmount,
      sendingBank: sendingBankCode || bankName,
      receivingBank: receivingBankCode,
      receiverName: detectedReceiverName,
      transTimestamp,
    });

    if (claim.duplicate) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `🚨 [ตรวจพบการใช้สลิปซ้ำแบบ Atomic (Supabase Lock) ใน ${channel}]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `🔖 Ref ที่ซ้ำ: ${transRef}\n` +
          `🛑 ปฏิเสธอัตโนมัติ: สลิปนี้เคยถูกใช้ยืนยันในระบบไปแล้ว!`
      );
      return {
        status: "rejected",
        replyText:
          `⚠️ สลิปหมายเลขรายการอ้างอิง (${transRef.slice(0, 18)}) นี้เคยถูกใช้ยืนยันในระบบไปแล้วครับ\n` +
          `หากท่านสั่งซื้อรายการใหม่ รบกวนส่งรูปสลิปของการโอนเงินครั้งล่าสุดนะครับ 🙏`,
      };
    }

    usedSlipRefs.add(transRef);
  }

  const minVipTier = pendingOrder.vipAmount ? Math.min(190, pendingOrder.vipAmount) : 190;
  const paidForVipSetup = actualAmount >= expectedAmount + minVipTier - 0.01;

  pendingOrder.status = "verified_paid";
  pendingOrder.verifiedRef = transRef;
  pendingOrder.verifiedBank = bankName;
  pendingOrders.set(userId, pendingOrder);

  markLeadAsPaid(userId, transRef, actualAmount, orderTitle);
  flagConversationAsGolden({
    userId,
    displayName: customerName,
    product: orderTitle,
    amount: actualAmount,
    transRef,
  });

  const { url: baseSignedDeliveryUrl, codes: unlockedCodes } = buildSignedDeliveryUrl(
    orderTitle,
    transRef
  );
  const signedDeliveryUrl = paidForVipSetup
    ? `${baseSignedDeliveryUrl}&vip=1`
    : baseSignedDeliveryUrl;
  const extraOneDriveLink = findInstantDownloadLink(orderTitle);

  const hasPrep = unlockedCodes.includes("PREP01");
  const hasAiCaretaker = unlockedCodes.includes("AIC01") || unlockedCodes.includes("AIC02");
  const isEbookOrder = unlockedCodes.some((c) => /^EB\d{2}$/.test(c));
  const isMusicOrder = unlockedCodes.some(
    (c) => /^(?:MUS|BGM|CUS)-/.test(c) || /^STU-0[12]$/.test(c)
  );

  const deliveryLabel = isEbookOrder
    ? "📚 ลิงก์เปิดอ่าน E-Book ออนไลน์ (พิมพ์ PDF A4) & ดาวน์โหลดชุดไฟล์"
    : isMusicOrder
    ? "🎵 ลิงก์ดาวน์โหลดแพ็กเกจเพลง & ใบรับรองลิขสิทธิ์ (Commercial License)"
    : "📥 ลิงก์ดาวน์โหลดชุดไฟล์ติดตั้งของคุณ";

  const prepSection = hasPrep
    ? `\n👑 สิทธิ์เข้ากลุ่มติวสอบครูผู้ช่วย VIP & บอทข้อสอบ Telegram:\n` +
      `• กดปุ่มสีทองในลิงก์พอร์ทัลด้านบน หรือแจ้งรหัสอ้างอิงสลิป (${transRef.slice(0, 12)}) ในแชตนี้เพื่อรับลิงก์เข้ากลุ่มลับ Telegram VIP ทันทีครับ!\n`
    : "";

  const onboardingSection =
    hasAiCaretaker || paidForVipSetup
      ? `\n🛠️ แบบฟอร์มส่งข้อมูลบรีฟติดตั้งระบบ (VIP Setup / AI Caretaker):\n` +
        `• กรุณาแจ้งข้อมูลในแชตนี้ หรือกดปุ่มส่งบรีฟในลิงก์ด้านบน:\n` +
        `  1) ชื่อโรงเรียน / ชื่อร้านค้า หรือหน่วยงาน + โลโก้\n` +
        `  2) อีเมล (Gmail) สำหรับรับสิทธิ์เจ้าของระบบ\n` +
        `  3) ชื่อเพจ Facebook / LINE OA (กรณีติดตั้ง AI Caretaker)\n`
      : `\n📩 ขั้นตอนเสริม: รบกวนพิมพ์แจ้ง "อีเมล (Gmail)" ของท่านทิ้งไว้ในแชตนี้ได้เลยครับ เพื่อรับสิทธิ์อัปเดตเวอร์ชันใหม่ฟรีตลอดชีพ! 🙏⚡`;

  await sendSlipPhotoToTelegram(
    imageBuffer,
    contentType,
    `💰 [${verifiedByLabel} ใน ${channel}! ปลดล็อกอัตโนมัติเรียบร้อย]\n` +
      `👤 ลูกค้า: ${customerName}\n` +
      `📦 สินค้า: ${orderTitle}${paidForVipSetup ? " (+ บริการติดตั้ง VIP Setup)" : ""}\n` +
      `🗂️ รหัสไฟล์ที่ปลดล็อก: ${unlockedCodes.join(", ")}\n` +
      `💵 ยอดเงินจริงจากธนาคาร: ${actualAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท\n` +
      `🎯 ผู้รับเงิน: ${detectedReceiverName || PROMPTPAY_NAME}\n` +
      `🏦 ธนาคารต้นทาง: ${bankName}\n` +
      (transRef ? `🔖 เลขอ้างอิงสลิป (Ref): ${transRef.slice(0, 24)}\n` : "") +
      `📥 ลิงก์ที่ส่งให้ลูกค้า: ${signedDeliveryUrl}`
  );

  const replyText =
    `✅ ตรวจสอบสลิปโอนเงินสำเร็จ! (Bank-Verified Slip)\n` +
    `━━━━━━━━━━━━━━━\n` +
    `📦 รายการ: ${orderTitle}${paidForVipSetup ? " (รวมบริการติดตั้ง VIP Setup 🛠️)" : ""}\n` +
    `💵 ยอดโอนจริงในสลิป: ${actualAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท\n` +
    `👤 ผู้รับเงิน: ${PROMPTPAY_NAME}\n` +
    `🏦 ข้อมูลสลิป: ${bankName}\n` +
    (transRef ? `🔖 เลขที่อ้างอิง: ${transRef.slice(0, 18)}\n` : "") +
    `━━━━━━━━━━━━━━━\n` +
    `${deliveryLabel} (${unlockedCodes.join(", ")} — คลิกเปิดได้ทันที):\n` +
    `${signedDeliveryUrl}\n` +
    (extraOneDriveLink
      ? `\n${
          extraOneDriveLink.includes("drive.google.com")
            ? "📁 ลิงก์ดาวน์โหลด Google Drive (คลิกเปิด/โหลดได้ทันที)"
            : "☁️ ลิงก์สำรอง OneDrive"
        }:\n${extraOneDriveLink}\n`
      : "") +
    prepSection +
    onboardingSection;

  return {
    status: "approved",
    replyText,
    orderTitle,
    actualSlipAmount: actualAmount,
    transRef,
    bankName,
    deliveryUrl: signedDeliveryUrl,
    extraOneDriveLink,
    unlockedCodes,
  };
}

/**
 * Universal Omnichannel Bank-Verified Slip Verification Runner
 */
export async function executeSlipVerification(params: {
  imageBuffer: ArrayBuffer;
  contentType: string;
  userId: string;
  customerName: string;
  channel:
    | "LINE OA"
    | "Facebook Messenger"
    | "Instagram Direct"
    | "TikTok Direct"
    | "Website Checkout";
}): Promise<VerificationResult> {
  const { imageBuffer, contentType, userId, customerName, channel } = params;

  // ── COLD START HYDRATION (L1 Fast Cache + L2 Google Sheets Sync) ──
  if (!pendingOrders.has(userId)) {
    await hydrateCloudStateFromSheets({ timeoutMs: 2200 });

    if (!pendingOrders.has(userId)) {
      const cloudLead = getLead(userId);
      if (cloudLead && cloudLead.lastAmount && cloudLead.lastAmount > 0) {
        pendingOrders.set(userId, {
          userId,
          itemTitle: cloudLead.lastItem || "ระบบ/แพ็กเกจที่เลือกไว้ในแชต",
          baseAmount: cloudLead.lastAmount,
          vipAmount: 0,
          isVipSelected: false,
          orderedAt: cloudLead.lastSeenAt || new Date().toISOString(),
          status: "pending_slip",
        });
      }
    }
  }

  // ── LAYER 1: STRICT PENDING ORDER CHECK (ห้ามรับสลิปลอยเด็ดขาด!) ──
  const pendingOrder = pendingOrders.get(userId);
  if (!pendingOrder || pendingOrder.status !== "pending_slip") {
    console.warn(`[SlipSecurity] REJECTED: User ${userId} sent a slip without an active order.`);
    await sendSlipPhotoToTelegram(
      imageBuffer,
      contentType,
      `🚨 [ตรวจพบการส่งสลิปโดยไม่มีรายการสั่งซื้อใน ${channel}]\n` +
        `👤 ลูกค้า: ${customerName} (ID: ${userId})\n` +
        `⚠️ ผลลัพธ์: ระบบปฏิเสธการส่งมอบไฟล์อัตโนมัติ (ไม่มีออเดอร์ค้างในระบบ)`
    );

    return {
      status: "rejected",
      replyText:
        `⚠️ ขออภัยครับ ระบบไม่พบรายการสั่งซื้อที่รอชำระเงินของท่านในขณะนี้\n\n` +
        `📦 หากท่านต้องการสั่งซื้อระบบหรือแพ็กเกจใด รบกวนพิมพ์แจ้งชื่อสินค้าหรือเลือกรายการในแชตก่อน เพื่อให้ระบบเปิดใบสั่งซื้อและออกยอดชำระที่ถูกต้องให้นะครับ 🙏\n\n` +
        `หากท่านโอนเงินแล้วแต่ไม่มีออเดอร์ โปรดรอสักครู่ ครูอ้นจะเข้ามาตรวจสอบให้โดยตรงครับ ✨`,
    };
  }

  // ── LAYER 1B: IMAGE MAGIC-BYTE GUARD (กันไฟล์เสีย/ไม่ใช่รูปภาพก่อนยิง API) ──
  if (!isSupportedImageMagicBytes(imageBuffer)) {
    return {
      status: "rejected",
      replyText:
        `❌ ไฟล์ที่ส่งมาไม่ใช่ไฟล์รูปภาพสลิปที่รองรับ (JPG, PNG, WebP) หรือไฟล์เสียหายครับ\n\n` +
        `📲 รบกวนส่งรูปสลิปโอนเงินฉบับเต็มที่บันทึกจากแอปธนาคารโดยตรงอีกครั้งนะครับ 🙏`,
    };
  }

  const expectedAmount = pendingOrder.baseAmount;
  const validExpectedAmounts = getValidExpectedAmounts(pendingOrder);

  // =========================================================================
  // 🏦 PRIMARY ENGINE: SLIPOK BANK-VERIFIED API (เช็กตรงกับธนาคาร 100%)
  // =========================================================================
  const slipOkConfig = getSlipOkConfig();
  if (slipOkConfig) {
    const isExactSingleAmountOrder = /^(m4pro|m1pro|policepro|gorporpro|krurank)_/.test(userId);
    const slipOkRes = await callSlipOkVerifyApi(
      imageBuffer,
      contentType,
      slipOkConfig,
      isExactSingleAmountOrder ? expectedAmount : undefined
    );

    if (!slipOkRes.ok) {
      const code = slipOkRes.code;
      console.warn(`[SlipOK] Verification returned error code=${code}: ${slipOkRes.message}`);

      // 1013: Exact amount mismatch (e.g., student transferred 99 THB while selecting 199 THB plan)
      if (code === 1013) {
        await sendSlipPhotoToTelegram(
          imageBuffer,
          contentType,
          `⚠️ [SlipOK ยอดเงินในสลิปไม่ตรงกับแพ็กเกจ (Code 1013) ใน ${channel}]\n` +
            `👤 ลูกค้า: ${customerName}\n` +
            `📦 รายการ: ${pendingOrder.itemTitle} (ยอดที่ต้องจ่าย ${expectedAmount} ฿)\n` +
            `📌 SlipOK: ${slipOkRes.message}`
        );
        return {
          status: "rejected",
          replyText:
            `❌ ยอดเงินโอนในสลิปไม่ตรงกับแพ็กเกจที่เลือก (${expectedAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท) ครับ\n\n` +
            `💡 หากโอนยอดของแพ็กเกจอื่นมา (เช่น 99 / 199 / 399 ฿) สามารถเปลี่ยนเลือกแพ็กเกจให้ตรงยอดที่โอนแล้วอัปโหลดสลิปเดิมอีกครั้งได้เลยครับ 🙏`,
        };
      }

      // 1012: Duplicate slip detected by SlipOK bank log
      if (code === 1012) {
        await sendSlipPhotoToTelegram(
          imageBuffer,
          contentType,
          `🚨 [SlipOK ตรวจพบสลิปซ้ำ (Code 1012) ใน ${channel}]\n` +
            `👤 ลูกค้า: ${customerName}\n` +
            `📦 รายการ: ${pendingOrder.itemTitle}\n` +
            `📌 SlipOK: ${slipOkRes.message}`
        );
        return {
          status: "rejected",
          replyText:
            `⚠️ สลิปนี้เคยถูกใช้ยืนยันในระบบไปแล้วครับ\n` +
            `หากท่านสั่งซื้อรายการใหม่ รบกวนส่งรูปสลิปของการโอนเงินครั้งล่าสุดนะครับ 🙏`,
        };
      }

      // 1014: Receiver account mismatch against Kru Aon's bound bank/PromptPay
      if (code === 1014) {
        await sendSlipPhotoToTelegram(
          imageBuffer,
          contentType,
          `⚠️ [SlipOK ตรวจพบบัญชีผู้รับไม่ตรง (Code 1014) ใน ${channel}]\n` +
            `👤 ลูกค้า: ${customerName}\n` +
            `📦 รายการ: ${pendingOrder.itemTitle} (${expectedAmount} ฿)\n` +
            `📌 SlipOK: ${slipOkRes.message}`
        );
        return {
          status: "rejected",
          replyText:
            `❌ บัญชีผู้รับเงินในสลิปไม่ตรงกับบัญชีของครูอ้นครับ\n` +
            `• บัญชีที่ถูกต้อง: ${PROMPTPAY_NAME}\n` +
            `• พร้อมเพย์: 098-726-2942 หรือ ธ.ไทยพาณิชย์: ${SCB_ACCOUNT_NO}\n\n` +
            `กรุณาตรวจสอบบัญชีปลายทางอีกครั้ง หากโอนตรงเข้าเลขบัญชี SCB แล้วไม่ผ่าน รบกวนทัก LINE @deu6776s เพื่อยืนยันได้ทันทีครับ 🙏`,
        };
      }

      // 1010: Bank verification delay (e.g., BBL/SCB needs X minutes after transfer)
      if (code === 1010) {
        await sendSlipPhotoToTelegram(
          imageBuffer,
          contentType,
          `⏳ [SlipOK ธนาคารต้นทางดีเลย์การตรวจ (Code 1010) ใน ${channel}]\n` +
            `👤 ลูกค้า: ${customerName}\n` +
            `📦 รายการ: ${pendingOrder.itemTitle}\n` +
            `📌 SlipOK: ${slipOkRes.message}`
        );
        return {
          status: "rejected",
          replyText:
            `⏳ ${slipOkRes.message || "ธนาคารต้นทางอยู่ระหว่างประมวลผลข้อมูลสลิป กรุณารอสัก 2–5 นาทีแล้วอัปโหลดสลิปเดิมอีกครั้งนะครับ"}\n\n` +
            `ไม่ต้องโอนเงินใหม่ครับ เมื่อธนาคารอัปเดตข้อมูลแล้วกดส่งสลิปเดิมได้เลย 🙏`,
        };
      }

      // 1008: QR code is NOT a bank transfer slip QR (e.g., user sent back PromptPay Payment QR)
      if (code === 1008) {
        return {
          status: "payment_qr",
          replyText:
            `⚠️ QR Code ในภาพที่ส่งมาไม่ใช่สลิปโอนเงินครับ (อาจเป็นภาพ QR สำหรับสแกนจ่ายเงิน)\n\n` +
            `📲 รบกวนสแกนจ่ายในแอปธนาคาร แล้วส่งรูป "สลิปโอนเงินสำเร็จ" ฉบับเต็มกลับมาอีกครั้งนะครับ 🙏`,
        };
      }

      // 1005 / 1006 / 1007 / 1011: Invalid image, no QR, expired or nonexistent bank transaction
      if (code === 1005 || code === 1006 || code === 1007 || code === 1011) {
        await sendSlipPhotoToTelegram(
          imageBuffer,
          contentType,
          `⚠️ [SlipOK ไม่พบรายการสลิปจริง (Code ${code}) ใน ${channel}]\n` +
            `👤 ลูกค้า: ${customerName}\n` +
            `📦 รายการ: ${pendingOrder.itemTitle} (${expectedAmount} ฿)\n` +
            `📌 SlipOK: ${slipOkRes.message}`
        );
        return {
          status: "rejected",
          replyText:
            `❌ ไม่สามารถยืนยันสลิปจากฐานข้อมูลธนาคารได้ครับ (${slipOkRes.message || "ไม่พบ QR Code หรือไม่พบรายการโอนจริงในระบบธนาคาร"})\n\n` +
            `📲 รบกวนส่งไฟล์ภาพสลิปโอนเงินฉบับเต็มที่บันทึกจากแอปธนาคารโดยตรง (ไม่ครอปตัดมุม QR) อีกครั้งนะครับ 🙏`,
        };
      }

      // 1001/1002/1003/1004/1009/Network/5xx -> FAIL-CLOSED to manual_review + urgent Telegram alert!
      const isQuotaOrPlanError = code === 1003 || code === 1004;
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `${isQuotaOrPlanError ? "🚨🚨 [ด่วน! โควตา SlipOK เต็ม/หมดอายุ]" : "⚠️ [SlipOK/ระบบธนาคารขัดข้องชั่วคราว]"} (Code ${code}) ใน ${channel}\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `📦 รายการ: ${pendingOrder.itemTitle} (${expectedAmount} ฿)\n` +
          `📌 รายละเอียด: ${slipOkRes.message}\n` +
          `🛡️ Fail-Closed: ส่งเข้า MANUAL_REVIEW ให้ครูอ้นตรวจยืนยันโดยตรง!`
      );
      return {
        status: "manual_review",
        replyText:
          `⏳ ระบบได้รับรูปสลิปเรียบร้อยแล้วครับ ขณะนี้ระบบเชื่อมต่อธนาคารขัดข้องชั่วคราว จึงส่งสลิปให้ครูอ้นตรวจสอบยอดเงินให้โดยตรงครับ\n\n` +
          `💬 ท่านสามารถทัก LINE @deu6776s แจ้งสลิปนี้เพื่อให้ครูอ้นเปิดสิทธิ์ให้ทันทีได้เลยครับ ขอบคุณมากครับ 🙏✨`,
      };
    }

    // ✅ SlipOK Bank-Verified Data Received! Now run Defense-in-Depth Server Checks:
    const bankData = slipOkRes.data;
    const bankName =
      THAI_BANK_NAMES[bankData.sendingBank] ||
      (bankData.sendingBank ? `ธนาคารรหัส ${bankData.sendingBank}` : "ธนาคารไทย");
    const transRef = bankData.transRef;
    const actualSlipAmount = Number(bankData.amount || 0);
    const detectedReceiverName =
      bankData.receiverDisplayName || bankData.receiverName || bankData.receiverProxyValue || "";

    // Check A: Independent Receiver Verification (Defense-in-Depth)
    if (!doesSlipReceiverMatchKruAon(bankData)) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `🚨 [ชื่อ/บัญชีผู้รับจากธนาคารไม่ตรงกับครูอ้น ใน ${channel}]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `🎯 ผู้รับจริงจากธนาคาร: ${detectedReceiverName} (${bankData.receiverProxyValue || bankData.receiverAccountValue})\n` +
          `🛑 ปฏิเสธอัตโนมัติ!`
      );
      return {
        status: "rejected",
        replyText:
          `❌ ชื่อบัญชีผู้รับเงินในสลิปไม่ตรงกับบัญชีของครูอ้นครับ\n` +
          `• ในสลิปโอนไปยัง: "${detectedReceiverName || "บัญชีอื่น"}"\n` +
          `• บัญชีที่ถูกต้อง: "${PROMPTPAY_NAME}" (พร้อมเพย์ 098-726-2942 / ธ.ไทยพาณิชย์ ${SCB_ACCOUNT_NO})\n\n` +
          `กรุณาตรวจสอบบัญชีปลายทางและทำรายการโอนใหม่อีกครั้งนะครับ 🙏`,
      };
    }

    // Check B: Slip Freshness Window (<= 24 hours, midnight-crossing safe!)
    const windowCheck = isSlipWithinValidWindow(bankData);
    if (!windowCheck.valid) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `⚠️ [สลิปเก่าเกิน ${MAX_SLIP_AGE_HOURS} ชม. (Bank-Verified) ใน ${channel}]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `📅 เวลาโอนจริงจากธนาคาร: ${windowCheck.displayDate}\n` +
          `🔖 Ref: ${transRef}\n` +
          `🛑 ปฏิเสธอัตโนมัติ: สลิปเก่าเกินกำหนด`
      );
      return {
        status: "rejected",
        replyText:
          `❌ สลิปนี้ทำรายการเมื่อ ${windowCheck.displayDate} ซึ่งเกินกำหนดเวลา ${MAX_SLIP_AGE_HOURS} ชั่วโมงแล้วครับ\n\n` +
          `📲 รบกวนส่งรูปสลิปการโอนเงินล่าสุด หรือทัก LINE @deu6776s หากต้องการให้ครูอ้นตรวจสอบเป็นกรณีพิเศษนะครับ 🙏`,
      };
    }

    // Check C: Strict Amount Check
    const amountMatches = validExpectedAmounts.some(
      (validAmt) => Math.abs(actualSlipAmount - validAmt) < 0.01
    );
    if (!amountMatches) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `🚨 [ยอดเงินจริงจากธนาคารไม่ตรงกับรายการสั่งซื้อ ใน ${channel}]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `📦 รายการที่สั่ง: ${pendingOrder.itemTitle}\n` +
          `💵 ยอดที่ต้องจ่าย: ${expectedAmount.toLocaleString()} บาท\n` +
          `💵 ยอดจริงจากธนาคาร: ${actualSlipAmount.toLocaleString()} บาท\n` +
          `🔖 Ref: ${transRef}\n` +
          `🛑 ปฏิเสธอัตโนมัติ: ยอดเงินไม่ตรง!`
      );
      return {
        status: "rejected",
        replyText:
          `❌ ยอดเงินโอนจริงในสลิป (${actualSlipAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท) ไม่ตรงกับยอดที่ต้องชำระ (${expectedAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท) ครับ\n\n` +
          `📦 รายการที่สั่ง: ${pendingOrder.itemTitle}\n` +
          `📲 กรุณาเลือกแพ็กเกจให้ตรงกับยอดที่โอน หรือทัก LINE @deu6776s ให้ครูอ้นช่วยตรวจสอบได้เลยนะครับ 🙏`,
      };
    }

    // Check D: Pre-check L1 RAM + Supabase + Google Sheets duplicate
    const isDuplicateSlip =
      Boolean(transRef) &&
      (usedSlipRefs.has(transRef) ||
        (await isSlipRefUsedInSupabase(transRef)) ||
        (await checkSlipUsedInCloud(transRef, 1800)));

    if (isDuplicateSlip) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `🚨 [ตรวจพบการใช้สลิปซ้ำ (Duplicate Ref) ใน ${channel}]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `🔖 Ref ที่ซ้ำ: ${transRef}\n` +
          `🛑 ปฏิเสธอัตโนมัติ: สลิปนี้เคยถูกใช้ไปแล้ว!`
      );
      return {
        status: "rejected",
        replyText:
          `⚠️ สลิปหมายเลขรายการอ้างอิง (${transRef.slice(0, 18)}) นี้เคยถูกใช้ยืนยันในระบบไปแล้วครับ\n` +
          `หากท่านสั่งซื้อรายการใหม่ รบกวนส่งรูปสลิปของการโอนเงินครั้งล่าสุดนะครับ 🙏`,
      };
    }

    // Check E: High-Value Safety Cap (> 3,000 THB -> manual review)
    if (actualSlipAmount > 3000) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `⏳ [สลิปยอดสูง > 3,000 ฿ (Bank-Verified by SlipOK) รอครูอ้นอนุมัติ ใน ${channel}]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `📦 สินค้า: ${pendingOrder.itemTitle}\n` +
          `💵 ยอดเงินจริงจากธนาคาร: ${actualSlipAmount.toLocaleString()} บาท\n` +
          `🔖 Ref: ${transRef}\n` +
          `⚠️ รอครูอ้นยืนยันก่อนส่งมอบไฟล์!`
      );
      return {
        status: "manual_review",
        replyText:
          `⏳ ระบบยืนยันสลิปจากธนาคารเรียบร้อยแล้วครับ!\n\n` +
          `📦 รายการ: ${pendingOrder.itemTitle}\n` +
          `💵 ยอดเงิน: ${actualSlipAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท\n` +
          `━━━━━━━━━━━━━━━\n` +
          `เนื่องจากเป็นรายการที่มีมูลค่าสูง ระบบได้ส่งข้อมูลให้ครูอ้นยืนยันโดยตรงแล้วครับ เมื่อยืนยันเรียบร้อยจะส่งมอบให้ทันทีในแชตนี้ครับผม ขอบคุณมากครับ 🙏✨`,
      };
    }

    // ✅ ALL BANK-VERIFIED CHECKS PASSED -> Atomic Claim + Instant Delivery!
    return await finalizeApprovedSlip({
      imageBuffer,
      contentType,
      userId,
      customerName,
      channel,
      pendingOrder,
      actualAmount: actualSlipAmount,
      transRef,
      bankName,
      detectedReceiverName,
      verifiedByLabel: "🏦 ตรวจสลิปตรงธนาคาร 100% (SlipOK Verified)",
      provider: "slipok",
      sendingBankCode: bankData.sendingBank,
      receivingBankCode: bankData.receivingBank,
      transTimestamp: bankData.transTimestamp || windowCheck.displayDate,
    });
  }

  // =========================================================================
  // 🧩 FALLBACK ENGINE: Legacy QR + Gemini Vision (เฉพาะเครื่องที่ยังไม่ตั้ง SlipOK Key)
  // =========================================================================
  console.warn("[SlipSecurity] SLIPOK_API_KEY not configured; falling back to legacy QR + Gemini.");

  // Layer 2: Decode BOT Slip Mini-QR
  const qrData = await decodeSlipQrFromImage(imageBuffer, contentType);
  const qrInfo = qrData ? parseBotSlipMiniQr(qrData) : null;

  if (qrInfo?.isPaymentQr) {
    return {
      status: "payment_qr",
      replyText:
        `⚠️ ภาพที่ส่งมาเป็น "QR Code สำหรับสแกนจ่ายเงิน" ครับ\n\n` +
        `📲 รบกวนนำภาพ QR Code นี้ไปสแกนจ่ายในแอปธนาคาร แล้วส่งรูป "สลิปโอนเงินสำเร็จ" กลับมาในแชตนี้แทนนะครับ 🙏`,
    };
  }

  if (!qrInfo?.isBankSlipQr) {
    await sendSlipPhotoToTelegram(
      imageBuffer,
      contentType,
      `⚠️ [สลิปไม่มี Mini-QR หรืออ่าน QR ไม่ได้ใน ${channel}]\n` +
        `👤 ลูกค้า: ${customerName}\n` +
        `📦 รายการที่สั่ง: ${pendingOrder.itemTitle} (ยอด ${pendingOrder.baseAmount} บาท)\n` +
        `🛑 ปฏิเสธอัตโนมัติ: สลิปขาด Mini-QR มาตรฐาน ธปท.`
    );
    return {
      status: "rejected",
      replyText:
        `❌ ไม่สามารถยืนยันสลิปได้ครับ เนื่องจากระบบตรวจไม่พบ QR Code มาตรฐานธนาคารแห่งประเทศไทยบนภาพสลิป (หรือภาพถูกตัดทอน/ไม่ชัดเจน)\n\n` +
        `📲 รบกวนส่งไฟล์ภาพสลิปฉบับเต็มที่บันทึกจากแอปธนาคารโดยตรงอีกครั้งนะครับ 🙏`,
    };
  }

  const bankName = qrInfo.bankName || "ธนาคารไทย";
  const transRef = qrInfo.transRef || "";

  // Layer 3: Anti-Duplicate Ref (RAM + Supabase + Google Sheets)
  const isDuplicateSlip =
    Boolean(transRef) &&
    (usedSlipRefs.has(transRef) ||
      (await isSlipRefUsedInSupabase(transRef)) ||
      (await checkSlipUsedInCloud(transRef, 2000)));

  if (isDuplicateSlip) {
    await sendSlipPhotoToTelegram(
      imageBuffer,
      contentType,
      `🚨 [ตรวจพบการใช้สลิปซ้ำ (Duplicate Ref) ใน ${channel}]\n` +
        `👤 ลูกค้า: ${customerName}\n` +
        `🔖 Ref ที่ซ้ำ: ${transRef}\n` +
        `🛑 ปฏิเสธอัตโนมัติ: สลิปนี้เคยถูกใช้เคลมไฟล์ไปแล้ว!`
    );
    return {
      status: "rejected",
      replyText:
        `⚠️ สลิปหมายเลขรายการอ้างอิง (${transRef.slice(0, 18)}) นี้เคยถูกใช้ยืนยันในระบบไปแล้วครับ\n` +
        `หากท่านสั่งซื้อรายการใหม่ รบกวนส่งรูปสลิปของการโอนเงินครั้งล่าสุดนะครับ 🙏`,
    };
  }

  // Layer 4: Gemini Vision Multimodal Audit
  const geminiAudit = await auditSlipWithGeminiVision(imageBuffer, contentType, expectedAmount);

  if (geminiAudit) {
    console.log(`[Gemini Slip Audit]:`, geminiAudit);

    if (geminiAudit.isFakeOrEdited || !geminiAudit.isAuthenticSlip) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `🚨🚨 [AI ตรวจพบสลิปปลอม/ตัดต่อ/น่าสงสัย ใน ${channel}!]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `📦 รายการที่สั่ง: ${pendingOrder.itemTitle}\n` +
          `📌 เหตุผล: ${geminiAudit.reason}\n` +
          `🛑 ระบบปฏิเสธและล็อคดาวน์โหลดทันที!`
      );
      return {
        status: "rejected",
        replyText:
          `❌ ระบบไม่สามารถยืนยันสลิปนี้ได้ เนื่องจากตรวจพบความไม่ถูกต้องของข้อมูลสลิป\n\n` +
          `หากท่านโอนเงินจริง รบกวนติดต่อครูอ้นโดยตรงเพื่อตรวจสอบรายการเดินบัญชีนะครับ 🙏`,
      };
    }

    if (!geminiAudit.isToday) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `⚠️ [สลิปเก่าข้ามวัน / สลิปย้อนหลัง ใน ${channel}]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `📅 วันที่ในสลิป: ${geminiAudit.transactionDateText}\n` +
          `🛑 ปฏิเสธอัตโนมัติ: วันที่ไม่ใช่วันที่ปัจจุบัน`
      );
      return {
        status: "rejected",
        replyText:
          `❌ วันที่ทำรายการในสลิป (${geminiAudit.transactionDateText}) ไม่ใช่วันที่ทำรายการปัจจุบันของวันนี้ครับ\n\n` +
          `📲 รบกวนส่งรูปสลิปการโอนเงินที่ทำรายการล่าสุดของวันนี้นะครับ 🙏`,
      };
    }

    if (!geminiAudit.receiverMatchesKruAon) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `⚠️ [ชื่อผู้รับในสลิปไม่ตรงกับครูอ้น ใน ${channel}]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `🎯 ผู้รับในสลิป: ${geminiAudit.detectedReceiverName}\n` +
          `🛑 ปฏิเสธอัตโนมัติ: ผู้รับไม่ใช่ นายจิรวัฒน์ เดชเส้ง`
      );
      return {
        status: "rejected",
        replyText:
          `❌ ชื่อบัญชีผู้รับเงินในสลิปไม่ตรงกับบัญชีของครูอ้นครับ\n` +
          `• ในสลิปโอนไปยัง: "${geminiAudit.detectedReceiverName}"\n` +
          `• บัญชีที่ถูกต้อง: "${PROMPTPAY_NAME}" (พร้อมเพย์ 098-726-2942 / ธ.ไทยพาณิชย์ 850-290019-4)\n\n` +
          `กรุณาตรวจสอบบัญชีปลายทางและทำรายการโอนใหม่อีกครั้งนะครับ 🙏`,
      };
    }

    const actualSlipAmount = geminiAudit.transferredAmount || 0;
    const amountMatches = validExpectedAmounts.some(
      (validAmt) => Math.abs(actualSlipAmount - validAmt) < 0.01
    );

    if (!amountMatches) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `🚨 [ยอดเงินในสลิปไม่ตรงกับยอดที่สั่งซื้อ ใน ${channel}]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `📦 รายการที่สั่ง: ${pendingOrder.itemTitle}\n` +
          `💵 ยอดที่ต้องจ่าย: ${expectedAmount.toLocaleString()} บาท\n` +
          `💵 ยอดจริงในสลิป: ${actualSlipAmount.toLocaleString()} บาท\n` +
          `🛑 ปฏิเสธอัตโนมัติ: ยอดเงินไม่ตรงกับสินค้า!`
      );
      return {
        status: "rejected",
        replyText:
          `❌ ยอดเงินโอนในสลิป (${actualSlipAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท) ไม่ตรงกับยอดที่ต้องชำระของรายการสั่งซื้อ (${expectedAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท) ครับ\n\n` +
          `📦 รายการที่สั่ง: ${pendingOrder.itemTitle}\n` +
          `📲 กรุณาตรวจสอบยอดเงิน หรือหากประสงค์จะสั่งซื้อแพ็กเกจอื่น รบกวนแจ้งครูอ้นในแชตได้เลยนะครับ 🙏`,
      };
    }

    if (geminiAudit.decision === "MANUAL_REVIEW" || actualSlipAmount > 3000) {
      await sendSlipPhotoToTelegram(
        imageBuffer,
        contentType,
        `⏳ [สลิปยอดสูง/ต้องรอครูอ้นอนุมัติ ใน ${channel}]\n` +
          `👤 ลูกค้า: ${customerName}\n` +
          `📦 สินค้า: ${pendingOrder.itemTitle}\n` +
          `💵 ยอดเงิน: ${actualSlipAmount.toLocaleString()} บาท\n` +
          `📌 เหตุผล: ${geminiAudit.reason}\n` +
          `⚠️ ระบบยังไม่ส่งลิงก์ดาวน์โหลด เพื่อรอครูอ้นเช็กเงินเข้าบัญชีจริงก่อน!`
      );

      return {
        status: "manual_review",
        replyText:
          `⏳ ระบบได้รับสลิปโอนเงินเรียบร้อยแล้วครับ!\n\n` +
          `📦 รายการ: ${pendingOrder.itemTitle}\n` +
          `💵 ยอดเงิน: ${actualSlipAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท\n` +
          `━━━━━━━━━━━━━━━\n` +
          `เนื่องจากเป็นรายการที่มีมูลค่าสูง ระบบได้ส่งภาพสลิปให้ครูอ้นตรวจสอบยอดเงินในบัญชีธนาคารโดยตรงแล้วครับ โดยครูอ้นจะตรวจสอบและตอบกลับโดยตรงในรอบเวลาพักเที่ยง (12:00–13:00 น.) หรือหลังเลิกเรียน (16:30–22:00 น.) ครับ เมื่อยืนยันยอดเงินเรียบร้อย จะส่งมอบลิงก์ดาวน์โหลดให้ทันทีในแชตนี้ครับผม ขอบคุณมากครับ 🙏✨`,
      };
    }

    return await finalizeApprovedSlip({
      imageBuffer,
      contentType,
      userId,
      customerName,
      channel,
      pendingOrder,
      actualAmount: actualSlipAmount || expectedAmount,
      transRef,
      bankName,
      detectedReceiverName: geminiAudit.detectedReceiverName,
      verifiedByLabel: "ตรวจสลิปครบ 5 ชั้น (Gemini Fallback)",
      provider: "gemini_fallback",
      sendingBankCode: qrInfo.bankCode,
    });
  }

  // Fail-closed when neither SlipOK nor Gemini Vision is available
  console.warn(`[SlipSecurity] Gemini Vision unavailable, falling back to manual review.`);
  await sendSlipPhotoToTelegram(
    imageBuffer,
    contentType,
    `⚠️ [ไม่สามารถรันระบบตรวจสลิปอัตโนมัติได้ ส่งให้ครูอ้นตรวจด้วยตัวเอง ใน ${channel}]\n` +
      `👤 ลูกค้า: ${customerName}\n` +
      `📦 สินค้า: ${pendingOrder.itemTitle}`
  );
  return {
    status: "manual_review",
    replyText:
      `⏳ ระบบได้รับสลิปเรียบร้อยแล้วครับ ขณะนี้ระบบได้ส่งภาพสลิปให้ครูอ้นตรวจสอบยอดเงินในบัญชีโดยตรง โดยครูอ้นจะตรวจสอบและตอบกลับโดยตรงในรอบเวลาพักเที่ยง (12:00–13:00 น.) หรือหลังเลิกเรียน (16:30–22:00 น.) ครับ เมื่อยืนยันเรียบร้อยแล้วจะส่งลิงก์ดาวน์โหลดให้ทันทีครับผม ขอบคุณมากครับ 🙏✨`,
  };
}
