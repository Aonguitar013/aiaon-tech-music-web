import crypto from "node:crypto";
import type { NextRequest } from "next/server";

const STATE_VERSION_PREFIX = "aiaon-line-state-v2";
const DEFAULT_MAX_AGE_MS = 10 * 60 * 1000; // 10 minutes
const MAX_CLOCK_SKEW_MS = 60 * 1000; // 1 minute tolerance

interface SignedLineStatePayload {
  /** Random nonce to guarantee uniqueness per OAuth request */
  n: string;
  /** Safe relative redirect destination (e.g. /M4Pro, /krurank) */
  x: string;
  /** Issued-at timestamp in milliseconds */
  t: number;
}

export interface VerifyLineStateResult {
  valid: boolean;
  nextPath?: string;
  reason?: "malformed" | "bad_signature" | "expired" | "invalid_payload";
}

export function getPublicOrigin(req: NextRequest): string {
  const url = new URL(req.url);
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
  if (process.env.NODE_ENV !== "development" && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return url.origin;
}

export function getSafeNext(
  raw: string | null | undefined,
  fallback = "/krurank"
): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\")) {
    return raw;
  }
  return fallback;
}

/**
 * Share auth handshake cookies across apex and www subdomains on production
 * (e.g. aiaon.tech <-> www.aiaon.tech), while keeping localhost/preview host-only.
 */
export function getLineCookieDomain(origin: string): string | undefined {
  try {
    const hostname = new URL(origin).hostname.toLowerCase();
    if (hostname === "aiaon.tech" || hostname.endsWith(".aiaon.tech")) {
      return ".aiaon.tech";
    }
  } catch {
    // Ignore malformed origin
  }
  return undefined;
}

function signPayload(secret: string, payloadB64: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${STATE_VERSION_PREFIX}:${payloadB64}`)
    .digest("base64url");
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Creates a self-contained, HMAC-SHA256 signed OAuth `state` parameter.
 *
 * Why this exists:
 * On mobile devices, opening a link inside LINE In-App Browser and tapping
 * "Login with LINE" often hands off authentication to the native LINE app and
 * opens the callback in a different WebView/browser cookie jar (or WKWebView
 * drops Set-Cookie attached to cross-site 302/307 redirects). Embedding the
 * HMAC-signed nonce, timestamp, and `next` path directly in `state` lets the
 * callback safely verify integrity and restore `/M4Pro` even when the browser
 * loses the state cookie during app-to-app handoff.
 */
export function createSignedLineState(secret: string, nextPath: string): string {
  const payload: SignedLineStatePayload = {
    n: crypto.randomBytes(12).toString("base64url"),
    x: getSafeNext(nextPath),
    t: Date.now(),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sigB64 = signPayload(secret, payloadB64);
  return `${payloadB64}.${sigB64}`;
}

export function verifySignedLineState(
  secret: string,
  state: string | null | undefined,
  maxAgeMs = DEFAULT_MAX_AGE_MS
): VerifyLineStateResult {
  if (!secret || !state) {
    return { valid: false, reason: "malformed" };
  }

  const dotIdx = state.indexOf(".");
  if (dotIdx <= 0 || dotIdx === state.length - 1 || state.indexOf(".", dotIdx + 1) !== -1) {
    return { valid: false, reason: "malformed" };
  }

  const payloadB64 = state.slice(0, dotIdx);
  const sigB64 = state.slice(dotIdx + 1);
  const expectedSig = signPayload(secret, payloadB64);

  if (!timingSafeEqualStr(sigB64, expectedSig)) {
    return { valid: false, reason: "bad_signature" };
  }

  try {
    const raw = Buffer.from(payloadB64, "base64url").toString("utf8");
    const parsed = JSON.parse(raw) as Partial<SignedLineStatePayload>;

    if (
      typeof parsed.n !== "string" ||
      parsed.n.length < 8 ||
      typeof parsed.x !== "string" ||
      typeof parsed.t !== "number" ||
      !Number.isFinite(parsed.t)
    ) {
      return { valid: false, reason: "invalid_payload" };
    }

    const age = Date.now() - parsed.t;
    if (age > maxAgeMs || age < -MAX_CLOCK_SKEW_MS) {
      return { valid: false, reason: "expired" };
    }

    return {
      valid: true,
      nextPath: getSafeNext(parsed.x),
    };
  } catch {
    return { valid: false, reason: "invalid_payload" };
  }
}
