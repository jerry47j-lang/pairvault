-- ============================================================================
-- PairVault (雙境理財) — Supabase PostgreSQL Schema with Strict RLS Isolation
-- Guarantees: Partner A can NEVER query Partner B's personal transactions/accounts!
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Households (Couple / Family Shared Group)
create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text unique not null,
  primary_currency text not null default 'TWD',
  payday_start int not null default 1,
  default_split_me_ratio numeric not null default 0.5,
  created_at timestamptz not null default now()
);

-- 2. Household Members
create table if not exists public.household_members (
  household_id uuid references public.households(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  display_name text not null,
  avatar text default '🙂',
  monthly_income numeric default 0,
  share_networth_only boolean not null default true,
  primary key (household_id, user_id)
);

-- 3. Accounts (Personal vs Shared)
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  household_id uuid references public.households(id) on delete cascade,
  owner_id uuid references auth.users(id) on delete cascade not null,
  scope text not null check (scope in ('personal', 'shared')),
  type text not null,
  name text not null,
  institution text default '',
  currency text not null default 'TWD',
  balance numeric not null default 0,
  watch_only_address text,
  updated_at timestamptz not null default now()
);

-- 4. Transactions (Personal vs Shared + Split & Settlement)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid references public.households(id) on delete cascade,
  owner_id uuid references auth.users(id) on delete cascade not null,
  paid_by_user_id uuid references auth.users(id),
  account_id uuid references public.accounts(id) on delete set null,
  scope text not null check (scope in ('personal', 'shared')),
  type text not null check (type in ('expense', 'income', 'transfer', 'settlement')),
  amount numeric not null,
  currency text not null default 'TWD',
  exchange_rate_snapshot numeric not null default 1,
  category_id text not null,
  date date not null,
  merchant text not null,
  note text default '',
  split_mode text,
  split_ratio_me numeric,
  is_settled boolean not null default false,
  settlement_batch_id uuid,
  reactions_json jsonb not null default '[]'::jsonb,
  comments_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. Binding-Free Stock Holdings
create table if not exists public.holdings (
  id uuid primary key default gen_random_uuid(),
  household_id uuid references public.households(id) on delete cascade,
  owner_id uuid references auth.users(id) on delete cascade not null,
  scope text not null check (scope in ('personal', 'shared')),
  symbol text not null,
  name text not null,
  market text not null,
  shares numeric not null,
  avg_cost numeric not null,
  current_price numeric not null,
  currency text not null default 'TWD',
  dividend_yield_pct numeric not null default 0,
  payout_months int[] not null default '{3,6,9,12}'
);

-- 6. Shared & Personal Goals
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  household_id uuid references public.households(id) on delete cascade,
  owner_id uuid references auth.users(id) on delete cascade not null,
  scope text not null check (scope in ('personal', 'shared')),
  name text not null,
  emoji text default '🎯',
  target_amount numeric not null,
  current_amount numeric not null default 0,
  contributions_json jsonb not null default '{}'::jsonb,
  target_date text
);

-- ============================================================================
-- STRICT ROW-LEVEL SECURITY (RLS) POLICIES — OsidOri Dual-Space Ironclad Guard
-- ============================================================================
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.accounts enable row level security;
alter table public.transactions enable row level security;
alter table public.holdings enable row level security;
alter table public.goals enable row level security;

create or replace function public.is_household_member(hid uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.household_members
    where household_id = hid and user_id = auth.uid()
  );
$$;

-- Personal rows: ONLY owner_id = auth.uid()
-- Shared rows: ONLY members of household_id
create policy "accounts_rls" on public.accounts
  for all using (
    (scope = 'personal' and owner_id = auth.uid())
    or (scope = 'shared' and public.is_household_member(household_id))
  );

create policy "transactions_rls" on public.transactions
  for all using (
    (scope = 'personal' and owner_id = auth.uid())
    or (scope = 'shared' and public.is_household_member(household_id))
  );

create policy "holdings_rls" on public.holdings
  for all using (
    (scope = 'personal' and owner_id = auth.uid())
    or (scope = 'shared' and public.is_household_member(household_id))
  );

create policy "goals_rls" on public.goals
  for all using (
    (scope = 'personal' and owner_id = auth.uid())
    or (scope = 'shared' and public.is_household_member(household_id))
  );
