import { createClient as createSupabaseAdmin, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-authoritative DB writer for `public.gorporpro_profiles`.
 * Uses `SUPABASE_SERVICE_ROLE_KEY` (service_role) so server-verified Next.js API routes
 * can safely persist server-owned fields (`is_pro`, `credits`, `stats_json.battle`,
 * `stats_json.unlocked_majors`, streak/quota state) even under strict RLS hardening.
 * Falls back to the caller's session client only in local dev if service key is absent.
 */
export function getGorPorProAdminWriter(fallbackClient: SupabaseClient): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return fallbackClient;
  return createSupabaseAdmin(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
