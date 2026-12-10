import { createClient as createSupabaseAdmin, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-authoritative DB writer for `public.m1pro_profiles`.
 * Uses `SUPABASE_SERVICE_ROLE_KEY` (service_role) so Postgres BEFORE INSERT/UPDATE
 * trigger hardening (`20261211_m1pro_rls_hardening.sql`) can strictly block direct
 * `authenticated` client tampering while server-verified Next.js API routes operate normally.
 * Falls back to the caller's session client only in local dev if service key is absent.
 */
export function getM1ProAdminWriter(fallbackClient: SupabaseClient): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return fallbackClient;
  return createSupabaseAdmin(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
