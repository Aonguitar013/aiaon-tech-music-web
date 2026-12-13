import { createClient as createSupabaseAdmin, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-authoritative DB writer for `public.directorpro_profiles` & `public.directorpro_battle_rooms`.
 * Uses `SUPABASE_SERVICE_ROLE_KEY` (service_role) so server-verified Next.js API routes
 * can safely persist server-owned columns (`is_pro`, `credits`, `daily_quota_*`) and
 * protected `stats_json` keys under Day-0 RLS Trigger `trg_directorpro_protect_entitlements`.
 * Falls back to the caller's session client only in local dev if service key is absent.
 */
export function getDirectorProAdminWriter(fallbackClient: SupabaseClient): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return fallbackClient;
  return createSupabaseAdmin(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Strict service-role client (returns null if env is not configured — fail-closed).
 * Required for `public.directorpro_battle_rooms` (REVOKE ALL FROM anon, authenticated)
 * and PDPA-safe `/api/directorpro/leaderboard` public projection reads.
 */
export function getDirectorProServiceClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createSupabaseAdmin(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
