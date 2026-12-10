-- =============================================================================
-- 🛡️ Universal Anti-Duplicate Bank Slip Registry (public.used_slip_refs)
-- ป้องกันการใช้สลิปซ้ำแบบ Atomic (UNIQUE Primary Key บน trans_ref)
-- ครอบคลุมทุกสนามสอบ (M4Pro / M1Pro / PolicePro / GorPorPro / KruRank) + Checkout + LINE OA
-- =============================================================================

create table if not exists public.used_slip_refs (
  trans_ref text primary key,
  provider text not null default 'slipok',
  user_id text not null,
  channel text not null,
  product_title text not null,
  amount numeric(12, 2) not null,
  sending_bank text,
  receiving_bank text,
  receiver_name text,
  trans_timestamp text,
  created_at timestamptz not null default now()
);

create index if not exists idx_used_slip_refs_created_at
  on public.used_slip_refs (created_at desc);

create index if not exists idx_used_slip_refs_user_id
  on public.used_slip_refs (user_id);

-- Fail-Closed RLS: ห้าม anon / authenticated อ่านหรือเขียนตารางนี้เด็ดขาด
-- อนุญาตเฉพาะ Next.js API Server ที่ใช้ SUPABASE_SERVICE_ROLE_KEY (service_role) เท่านั้น
alter table public.used_slip_refs enable row level security;

revoke all on table public.used_slip_refs from anon, authenticated;
grant all on table public.used_slip_refs to service_role;
