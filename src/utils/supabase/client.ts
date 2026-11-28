import { createBrowserClient } from "@supabase/ssr";

let consoleGuardInstalled = false;

/**
 * Purges stale/expired `sb-*` cookies and localStorage entries when Supabase
 * reports `refresh_token_not_found` so public visitors are treated cleanly as guests.
 */
export function clearStaleSupabaseBrowserCookies() {
  if (typeof document === "undefined") return;
  const cookies = document.cookie.split(";");
  for (const rawCookie of cookies) {
    const eqPos = rawCookie.indexOf("=");
    const name = (eqPos > -1 ? rawCookie.slice(0, eqPos) : rawCookie).trim();
    if (name.startsWith("sb-")) {
      document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
    }
  }
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("sb-")) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // ignore storage access errors in private browsing
  }
}

function isExpiredRefreshTokenError(arg: unknown): boolean {
  if (!arg || typeof arg !== "object") return false;
  const err = arg as { code?: string; message?: string };
  return (
    err.code === "refresh_token_not_found" ||
    err.code === "invalid_refresh_token" ||
    (typeof err.message === "string" &&
      (err.message.includes("Invalid Refresh Token") ||
        err.message.includes("Refresh Token Not Found")))
  );
}

function installBenignAuthConsoleGuard() {
  if (consoleGuardInstalled || typeof window === "undefined") return;
  consoleGuardInstalled = true;
  const originalConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    if (args.some(isExpiredRefreshTokenError)) {
      clearStaleSupabaseBrowserCookies();
      console.info("[Supabase Auth] Cleared expired local refresh token session.");
      return;
    }
    originalConsoleError(...args);
  };
}

export function createClient() {
  installBenignAuthConsoleGuard();
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
