import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";

export const runtime = "nodejs";

function getPublicOrigin(req: NextRequest): string {
  const url = new URL(req.url);
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
  if (process.env.NODE_ENV !== "development" && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return url.origin;
}

function getSafeNext(raw: string | null): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return "/krurank";
}

export async function GET(req: NextRequest) {
  const origin = getPublicOrigin(req);
  const nextPath = getSafeNext(new URL(req.url).searchParams.get("next"));

  const channelId = (process.env.LINE_LOGIN_CHANNEL_ID || "").trim();
  if (!channelId) {
    return NextResponse.redirect(
      `${origin}/login?next=${encodeURIComponent(nextPath)}&error=line_not_configured`
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const redirectUri = `${origin}/api/auth/line/callback`;

  const lineAuthUrl = new URL("https://access.line.me/oauth2/v2.1/authorize");
  lineAuthUrl.searchParams.set("response_type", "code");
  lineAuthUrl.searchParams.set("client_id", channelId);
  lineAuthUrl.searchParams.set("redirect_uri", redirectUri);
  lineAuthUrl.searchParams.set("state", state);
  lineAuthUrl.searchParams.set("scope", "profile openid email");
  // Prompt user to add linked LINE OA (@deu6776s) smoothly during login
  lineAuthUrl.searchParams.set("bot_prompt", "normal");

  const res = NextResponse.redirect(lineAuthUrl.toString());
  const isSecure = origin.startsWith("https://");

  res.cookies.set("krurank_line_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: 600,
  });
  res.cookies.set("krurank_line_next", nextPath, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: 600,
  });

  return res;
}
