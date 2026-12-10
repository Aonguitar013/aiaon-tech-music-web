import { NextRequest, NextResponse } from "next/server";
import {
  createSignedLineState,
  getLineCookieDomain,
  getPublicOrigin,
  getSafeNext,
} from "@/utils/auth/lineState";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const origin = getPublicOrigin(req);
  const nextPath = getSafeNext(new URL(req.url).searchParams.get("next"));

  const channelId = (process.env.LINE_LOGIN_CHANNEL_ID || "").trim();
  const channelSecret = (process.env.LINE_LOGIN_CHANNEL_SECRET || "").trim();
  if (!channelId || !channelSecret) {
    return NextResponse.redirect(
      `${origin}/login?next=${encodeURIComponent(nextPath)}&error=line_not_configured`
    );
  }

  // Self-contained HMAC-signed state embeds nonce, timestamp, and `nextPath`
  // so mobile LINE In-App Browser / App-to-App handoff survives cookie-jar switches.
  const state = createSignedLineState(channelSecret, nextPath);
  const redirectUri = `${origin}/api/auth/line/callback`;

  const lineAuthUrl = new URL("https://access.line.me/oauth2/v2.1/authorize");
  lineAuthUrl.searchParams.set("response_type", "code");
  lineAuthUrl.searchParams.set("client_id", channelId);
  lineAuthUrl.searchParams.set("redirect_uri", redirectUri);
  lineAuthUrl.searchParams.set("state", state);
  lineAuthUrl.searchParams.set("scope", "profile openid email");
  // Prompt user to add linked LINE OA (@deu6776s) smoothly during login
  lineAuthUrl.searchParams.set("bot_prompt", "normal");

  const res = NextResponse.redirect(lineAuthUrl.toString(), 302);
  res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");

  const isSecure = origin.startsWith("https://");
  const cookieDomain = getLineCookieDomain(origin);
  const cookieBase = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecure,
    path: "/",
    maxAge: 600,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  };

  // Still set cookies as first-line defense for standard desktop/mobile browsers
  res.cookies.set("krurank_line_state", state, cookieBase);
  res.cookies.set("krurank_line_next", nextPath, cookieBase);

  return res;
}
