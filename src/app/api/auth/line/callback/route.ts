import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";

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

function getSafeNext(raw: string | undefined): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return "/krurank";
}

function deriveLinePassword(channelSecret: string, lineUserId: string): string {
  const digest = crypto
    .createHmac("sha256", channelSecret)
    .update(`aiaon-krurank-line-v1:${lineUserId}`)
    .digest("hex");
  return `Ln!${digest.slice(0, 48)}9a`;
}

function clearLineCookies(res: NextResponse) {
  res.cookies.delete("krurank_line_state");
  res.cookies.delete("krurank_line_next");
}

export async function GET(req: NextRequest) {
  const origin = getPublicOrigin(req);
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const lineError = url.searchParams.get("error");

  const expectedState = req.cookies.get("krurank_line_state")?.value;
  const nextPath = getSafeNext(req.cookies.get("krurank_line_next")?.value);

  const failRedirect = (reason: string) => {
    const res = NextResponse.redirect(
      `${origin}/login?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent(reason)}`
    );
    clearLineCookies(res);
    return res;
  };

  if (lineError) {
    return failRedirect("line_cancelled");
  }

  if (!code || !state || !expectedState || state !== expectedState) {
    return failRedirect("line_invalid_state");
  }

  const channelId = (process.env.LINE_LOGIN_CHANNEL_ID || "").trim();
  const channelSecret = (process.env.LINE_LOGIN_CHANNEL_SECRET || "").trim();
  if (!channelId || !channelSecret) {
    return failRedirect("line_not_configured");
  }

  const redirectUri = `${origin}/api/auth/line/callback`;

  try {
    // 1. Exchange authorization code for LINE access token
    const tokenBody = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: channelId,
      client_secret: channelSecret,
    });

    const tokenRes = await fetch("https://api.line.me/oauth2/v2.1/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: tokenBody.toString(),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text().catch(() => "");
      console.error("[LINE Auth] Token exchange failed:", tokenRes.status, errText);
      return failRedirect("line_token_failed");
    }

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      id_token?: string;
    };

    if (!tokenData.access_token) {
      return failRedirect("line_token_missing");
    }

    // 2. Fetch verified LINE user profile
    const profileRes = await fetch("https://api.line.me/v2/profile", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
      cache: "no-store",
    });

    if (!profileRes.ok) {
      console.error("[LINE Auth] Profile fetch failed:", profileRes.status);
      return failRedirect("line_profile_failed");
    }

    const lineProfile = (await profileRes.json()) as {
      userId?: string;
      displayName?: string;
      pictureUrl?: string;
    };

    const lineUserId = (lineProfile.userId || "").trim();
    if (!lineUserId) {
      return failRedirect("line_profile_invalid");
    }

    const displayName = (lineProfile.displayName || "คุณครู (LINE)")
      .trim()
      .slice(0, 80);
    const avatarUrl = lineProfile.pictureUrl || null;

    // 3. Bridge into Supabase Auth so all KruRank APIs (/sync, /verify-slip, /check-answer) work identically
    const safeUidSlug = lineUserId.toLowerCase().replace(/[^a-z0-9]/g, "");
    const syntheticEmail = `line_${safeUidSlug}@line.aiaon.tech`;
    const derivedPassword = deriveLinePassword(channelSecret, lineUserId);

    const userMetadata = {
      full_name: displayName,
      name: displayName,
      avatar_url: avatarUrl,
      picture: avatarUrl,
      line_user_id: lineUserId,
      auth_provider: "line",
    };

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // If Service Role is available, auto-provision confirmed user cleanly on first LINE login
    if (supabaseUrl && serviceRoleKey) {
      const admin = createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { error: createErr } = await admin.auth.admin.createUser({
        email: syntheticEmail,
        password: derivedPassword,
        email_confirm: true,
        user_metadata: userMetadata,
      });

      if (
        createErr &&
        !String(createErr.message || "")
          .toLowerCase()
          .includes("already")
      ) {
        console.warn("[LINE Auth] Admin createUser note:", createErr.message);
      }
    }

    // Sign in with SSR client to set standard Supabase auth cookies
    const supabase = await createClient();
    let { error: signInErr } = await supabase.auth.signInWithPassword({
      email: syntheticEmail,
      password: derivedPassword,
    });

    if (signInErr) {
      // Fallback for environments without SUPABASE_SERVICE_ROLE_KEY (works if Confirm Email is off)
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email: syntheticEmail,
        password: derivedPassword,
        options: { data: userMetadata },
      });

      if (signUpErr) {
        console.error("[LINE Auth] Supabase signUp fallback failed:", signUpErr.message);
        return failRedirect("line_session_failed");
      }

      if (!signUpData.session) {
        // Retry sign-in once in case user already existed or auto-confirmed
        const retry = await supabase.auth.signInWithPassword({
          email: syntheticEmail,
          password: derivedPassword,
        });
        signInErr = retry.error;
        if (signInErr) {
          console.error(
            "[LINE Auth] Session not established (add SUPABASE_SERVICE_ROLE_KEY in env):",
            signInErr.message
          );
          return failRedirect("line_confirm_required");
        }
      }
    } else {
      // Refresh display name / avatar metadata silently on subsequent logins
      await supabase.auth
        .updateUser({ data: userMetadata })
        .catch(() => null);
    }

    const okRes = NextResponse.redirect(`${origin}${nextPath}`);
    clearLineCookies(okRes);
    return okRes;
  } catch (err) {
    console.error("[LINE Auth] Unexpected callback error:", err);
    return failRedirect("line_unexpected_error");
  }
}
