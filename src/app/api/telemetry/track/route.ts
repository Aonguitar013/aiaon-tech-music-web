import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const ALLOWED_EVENTS = new Set(["page_view", "line_cta", "checkout_click"]);
const BOT_UA_REGEX = /bot|crawler|spider|headless|playwright|lighthouse|uptime|inspector|curl|wget/i;

function sanitizePath(raw: unknown): string {
  const s = String(raw || "/").trim();
  if (!s.startsWith("/")) return "/";
  const clean = s.split("?")[0].split("#")[0].slice(0, 120);
  return clean || "/";
}

function sanitizeHost(raw: unknown): string | null {
  const s = String(raw || "").trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    const host = u.hostname.toLowerCase().slice(0, 80);
    if (!host || host.includes("aiaon.tech") || host === "localhost") return null;
    return host;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (BOT_UA_REGEX.test(ua)) {
      return new NextResponse(null, { status: 204 });
    }

    const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "")
      .trim()
      .replace(/\/+$/, "");
    const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

    if (!supabaseUrl || !serviceKey) {
      return new NextResponse(null, { status: 204 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return new NextResponse(null, { status: 204 });
    }

    const eventType = String((body as Record<string, unknown>).event_type || "").trim();
    if (!ALLOWED_EVENTS.has(eventType)) {
      return new NextResponse(null, { status: 204 });
    }

    const path = sanitizePath((body as Record<string, unknown>).path);
    const referrerHost = sanitizeHost((body as Record<string, unknown>).referrer);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);

    await fetch(`${supabaseUrl}/rest/v1/site_funnel_events`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        event_type: eventType,
        path,
        referrer_host: referrerHost,
      }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
