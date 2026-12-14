'use server'

import { revalidatePath } from 'next/cache'
import { createClient as createSupabaseAdmin } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/server'
import { extractUnlockedMajors, getMajorSpecByKey, type MajorAddonKey } from '@/data/krurank/majors'
import { getAdminArenaBySlug, type AdminArenaSlug } from '@/data/adminArenas'
import { computeStackedProExpiry, getProDaysLeft } from '@/utils/krurank/quotaCookie'

async function verifyAdminAndGetClient() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthenticated' as const }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin' || user.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL
  if (!isAdmin) return { error: 'Unauthorized' as const }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const db = url && serviceKey
    ? createSupabaseAdmin(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
    : supabase

  return { db, supabase }
}

export type ArenaProMode = '30d' | '90d' | '365d' | 'lifetime' | 'revoke'

export async function setArenaProAccess(
  arenaSlug: AdminArenaSlug,
  targetUserId: string,
  mode: ArenaProMode
) {
  const arena = getAdminArenaBySlug(arenaSlug)
  if (!arena || !targetUserId) return { error: 'Invalid arena or userId' }

  const auth = await verifyAdminAndGetClient()
  if ('error' in auth) return { error: auth.error }

  const { data: existing, error: fetchErr } = await auth.db
    .from(arena.table)
    .select('is_pro, stats_json')
    .eq('user_id', targetUserId)
    .maybeSingle<{ is_pro?: boolean | null; stats_json?: Record<string, unknown> | null }>()

  if (fetchErr || !existing) {
    return { error: fetchErr?.message || 'ไม่พบโปรไฟล์ผู้ใช้งานในสนามนี้' }
  }

  const baseStats: Record<string, unknown> =
    existing.stats_json && typeof existing.stats_json === 'object'
      ? { ...existing.stats_json }
      : { answered: 0, correct: 0, streak: 1 }

  const nextIsPro = mode !== 'revoke'
  let nextProExpiresAt: string | null = null

  if (mode === 'revoke' || mode === 'lifetime') {
    delete baseStats.proExpiresAt
    if (mode === 'lifetime') {
      baseStats.lastProPlan = 'admin_lifetime'
      baseStats.lastProPaidAt = new Date().toISOString()
    }
  } else {
    const days = mode === '30d' ? 30 : mode === '90d' ? 90 : 365
    nextProExpiresAt = computeStackedProExpiry(existing, days)
    baseStats.proExpiresAt = nextProExpiresAt
    baseStats.lastProPlan = `admin_${mode}`
    baseStats.lastProPaidAt = new Date().toISOString()
  }

  const { error } = await auth.db
    .from(arena.table)
    .update({
      is_pro: nextIsPro,
      stats_json: baseStats,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', targetUserId)

  if (error) return { error: error.message }

  const proDaysLeft = nextIsPro
    ? getProDaysLeft({ is_pro: true, stats_json: baseStats })
    : null

  revalidatePath('/dashboard/admin')
  return {
    success: true,
    is_pro: nextIsPro,
    pro_expires_at: nextProExpiresAt,
    pro_days_left: proDaysLeft,
  }
}

export async function addArenaCredits(
  arenaSlug: AdminArenaSlug,
  targetUserId: string,
  deltaCredits: number
) {
  const arena = getAdminArenaBySlug(arenaSlug)
  if (!arena || !targetUserId || !Number.isFinite(deltaCredits)) {
    return { error: 'Invalid input' }
  }

  const auth = await verifyAdminAndGetClient()
  if ('error' in auth) return { error: auth.error }

  const { data: existing, error: fetchErr } = await auth.db
    .from(arena.table)
    .select('credits')
    .eq('user_id', targetUserId)
    .maybeSingle<{ credits?: number | null }>()

  if (fetchErr || !existing) {
    return { error: fetchErr?.message || 'ไม่พบโปรไฟล์ผู้ใช้งานในสนามนี้' }
  }

  const nextCredits = Math.max(0, (existing.credits || 0) + Math.floor(deltaCredits))
  const { error } = await auth.db
    .from(arena.table)
    .update({
      credits: nextCredits,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', targetUserId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/admin')
  return { success: true, credits: nextCredits }
}

export async function toggleArenaEbook(
  arenaSlug: AdminArenaSlug,
  targetUserId: string,
  nextUnlocked: boolean
) {
  const arena = getAdminArenaBySlug(arenaSlug)
  if (!arena || !targetUserId) return { error: 'Invalid arena or userId' }

  const auth = await verifyAdminAndGetClient()
  if ('error' in auth) return { error: auth.error }

  const { data: existing, error: fetchErr } = await auth.db
    .from(arena.table)
    .select('stats_json')
    .eq('user_id', targetUserId)
    .maybeSingle<{ stats_json?: Record<string, unknown> | null }>()

  if (fetchErr || !existing) {
    return { error: fetchErr?.message || 'ไม่พบโปรไฟล์ผู้ใช้งานในสนามนี้' }
  }

  const baseStats: Record<string, unknown> =
    existing.stats_json && typeof existing.stats_json === 'object'
      ? { ...existing.stats_json }
      : { answered: 0, correct: 0, streak: 1 }

  baseStats.unlocked_ebook = Boolean(nextUnlocked)
  if (nextUnlocked) {
    baseStats.ebookPlan = 'admin_grant'
    baseStats.ebookPaidAt = new Date().toISOString()
  }

  const { error } = await auth.db
    .from(arena.table)
    .update({
      stats_json: baseStats,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', targetUserId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/admin')
  return { success: true, unlocked_ebook: Boolean(nextUnlocked) }
}

export async function toggleKruRankPro(targetUserId: string, nextIsPro: boolean) {
  if (!targetUserId) return { error: 'Missing userId' }
  const auth = await verifyAdminAndGetClient()
  if ('error' in auth) return { error: auth.error }

  const { error } = await auth.db
    .from('krurank_profiles')
    .update({
      is_pro: Boolean(nextIsPro),
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', targetUserId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/admin')
  return { success: true, is_pro: Boolean(nextIsPro) }
}

export async function addKruRankCredits(targetUserId: string, deltaCredits: number) {
  if (!targetUserId || !Number.isFinite(deltaCredits)) return { error: 'Invalid input' }
  const auth = await verifyAdminAndGetClient()
  if ('error' in auth) return { error: auth.error }

  const { data: existing, error: fetchErr } = await auth.db
    .from('krurank_profiles')
    .select('credits')
    .eq('user_id', targetUserId)
    .maybeSingle<{ credits: number }>()

  if (fetchErr || !existing) return { error: fetchErr?.message || 'Profile not found' }

  const nextCredits = Math.max(0, (existing.credits || 0) + Math.floor(deltaCredits))
  const { error } = await auth.db
    .from('krurank_profiles')
    .update({
      credits: nextCredits,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', targetUserId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/admin')
  return { success: true, credits: nextCredits }
}

export async function toggleKruRankMajor(targetUserId: string, majorKey: string) {
  const spec = getMajorSpecByKey(majorKey)
  if (!targetUserId || !spec) return { error: 'Invalid major key' }
  const auth = await verifyAdminAndGetClient()
  if ('error' in auth) return { error: auth.error }

  const { data: existing, error: fetchErr } = await auth.db
    .from('krurank_profiles')
    .select('stats_json')
    .eq('user_id', targetUserId)
    .maybeSingle<{ stats_json?: Record<string, unknown> | null }>()

  if (fetchErr || !existing) return { error: fetchErr?.message || 'Profile not found' }

  const currentMajors = extractUnlockedMajors(existing.stats_json)
  const hasMajor = currentMajors.includes(spec.key)
  const nextMajors: MajorAddonKey[] = hasMajor
    ? currentMajors.filter((k) => k !== spec.key)
    : [...currentMajors, spec.key]

  const nextStatsJson = {
    ...(existing.stats_json && typeof existing.stats_json === 'object'
      ? existing.stats_json
      : { answered: 0, correct: 0, streak: 1 }),
    unlocked_majors: nextMajors,
  }

  const { error } = await auth.db
    .from('krurank_profiles')
    .update({
      stats_json: nextStatsJson,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', targetUserId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/admin')
  return { success: true, unlocked_majors: nextMajors, unlocked: !hasMajor }
}

export async function approveOrder(orderId: string) {
  const supabase = await createClient()

  // RBAC: Verify the caller is an admin before mutating
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthenticated' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin' || user.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL
  if (!isAdmin) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('orders')
    .update({ status: 'completed' })
    .eq('id', orderId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/admin')
  return { success: true }
}

export async function rejectOrder(orderId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthenticated' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin' || user.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL
  if (!isAdmin) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('orders')
    .update({ status: 'rejected' })
    .eq('id', orderId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/admin')
  return { success: true }
}
