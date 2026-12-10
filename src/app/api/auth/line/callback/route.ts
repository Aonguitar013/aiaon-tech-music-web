import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import {
  getLineCookieDomain,
  getPublicOrigin,
  getSafeNext,
  timingSafeEqualStr,
  verifySignedLineState,
} from "@/utils/auth/lineState";

export const runtime = "nodejs";

function deriveLinePassword(channelSecret: string, lineUserId: string): string {
  const digest = crypto
    .createHmac("sha256", channelSecret)
    .update(`aiaon-krurank-line-v1:${lineUserId}`)
    .digest("hex");
  return `Ln!${digest.slice(0, 48)}9a`;
}

function clearLineCookies(res: NextResponse, cookieDomain?: string) {
  res.cookies.delete("krurank_line_state");
  res.cookies.delete("krurank_line_next");
  if (cookieDomain) {
    res.cookies.set("krurank_line_state", "", {
      path: "/",
      domain: cookieDomain,
      maxAge: 0,
    });
    res.cookies.set("krurank_line_next", "", {
      path: "/",
      domain: cookieDomain,
      maxAge: 0,
    });
  }
}

export async function GET(req: NextRequest) {
  const origin = getPublicOrigin(req);
  const cookieDomain = getLineCookieDomain(origin);
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const lineError = url.searchParams.get("error");

  const channelId = (process.env.LINE_LOGIN_CHANNEL_ID || "").trim();
  const channelSecret = (process.env.LINE_LOGIN_CHANNEL_SECRET || "").trim();

  const expectedStateCookie = req.cookies.get("krurank_line_state")?.value;
  const nextCookie = req.cookies.get("krurank_line_next")?.value;

  // Verify self-contained HMAC-signed state first so `nextPath` is preserved
  // even if mobile LINE In-App Browser / App-to-App switch dropped cookies.
  const signedState = channelSecret
    ? verifySignedLineState(channelSecret, state)
    : { valid: false as const };

  const nextPath = getSafeNext(
    signedState.valid ? signedState.nextPath : nextCookie
  );

  const failRedirect = (reason: string) => {
    const res = NextResponse.redirect(
      `${origin}/login?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent(reason)}`,
      302
    );
    res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
    clearLineCookies(res, cookieDomain);
    return res;
  };

  if (lineError) {
    return failRedirect("line_cancelled");
  }

  if (!channelId || !channelSecret) {
    return failRedirect("line_not_configured");
  }

  if (!code || !state) {
    return failRedirect("line_invalid_state");
  }

  // Hybrid state validation:
  // 1) If the handshake cookie is present, it MUST match `state` (blocks CSRF tampering).
  // 2) If the cookie was lost during mobile LINE In-App Browser / App-to-App switch,
  //    accept the request when the HMAC-SHA256 signed state is valid & within 10 minutes.
  if (expectedStateCookie) {
    if (!timingSafeEqualStr(state, expectedStateCookie)) {
      console.warn("[LINE Auth] State cookie mismatch");
      return failRedirect("line_invalid_state");
    }
  } else if (!signedState.valid) {
    console.warn(
      "[LINE Auth] Missing state cookie and invalid signed state:",
      signedState.reason
    );
    return failRedirect("line_invalid_state");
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

    const displayName = (lineProfile.displayName || "ผู้ใช้งาน (LINE)")
      .trim()
      .slice(0, 80);
    const avatarUrl = lineProfile.pictureUrl || null;

    // 3. Bridge into Supabase Auth so all Exam Arena APIs (/sync, /verify-slip, /check-answer) work identically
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
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("[LINE Auth] Missing Supabase env variables");
      return failRedirect("line_session_failed");
    }

    // If Service Role is available, auto-provision confirmed user cleanly on first LINE login
    if (serviceRoleKey) {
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

    // Collect Supabase auth cookies explicitly so they are guaranteed to be attached
    // directly onto the 302 Redirect response across mobile WebViews & browsers.
    const pendingCookies = new Map<
      string,
      { name: string; value: string; options: CookieOptions }
    >();

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            pendingCookies.set(name, { name, value, options });
          });
        },
      },
    });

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

    const okRes = NextResponse.redirect(`${origin}${nextPath}`, 302);
    okRes.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
    clearLineCookies(okRes, cookieDomain);

    pendingCookies.forEach(({ name, value, options }) => {
      okRes.cookies.set(name, value, options);
    });

    return okRes;
  } catch (err) {
    console.error("[LINE Auth] Unexpected callback error:", err);
    return failRedirect("line_unexpected_error");
  }
}
