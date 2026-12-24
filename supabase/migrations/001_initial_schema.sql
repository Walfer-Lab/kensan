-- Kensan Platform Database Schema
-- Enables contributor auth profiles, task catalog, submissions, wallet ledger, referrals, and verification payments.

create extension if not exists "pgcrypto";

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  city text,
  state text,
  role text not null default 'contributor' check (role in ('contributor', 'reviewer', 'admin')),
  referral_code text unique not null,
  referred_by text,
  onboarding_completed boolean not null default false,
  identity_verified boolean not null default false,
  bank_account_encrypted text,
  bank_account_last4 text,
  bank_ifsc text,
  bank_holder_name text,
  upi_id text,
  first_task_submitted_at timestamptz,
  platform_fee_paid boolean not null default false,
  wallet_balance_inr numeric(12, 2) not null default 0,
  pending_balance_inr numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  short_description text not null,
  description text not null,
  instructions text not null,
  category_id uuid references public.categories(id) on delete set null,
  difficulty text not null default 'standard' check (difficulty in ('starter', 'standard', 'specialist')),
  reward_amount numeric(12, 2) not null,
  reward_currency text not null default 'INR' check (reward_currency in ('INR', 'USD')),
  reward_inr_snapshot numeric(12, 2) not null,
  usd_inr_rate numeric(8, 2),
  estimated_time_minutes integer not null default 20,
  total_slots integer not null default 50,
  available_slots integer not null default 50,
  deadline timestamptz,
  status text not null default 'open' check (status in ('open', 'paused', 'closed')),
  is_starter_task boolean not null default false,
  requires_platform_fee boolean not null default false,
  required_equipment jsonb not null default '[]'::jsonb,
  expected_deliverables jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  submission_schema jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.task_applications (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'applied' check (status in ('applied', 'draft', 'submitted', 'under_review', 'approved', 'rejected')),
  submission_payload jsonb,
  reviewer_notes text,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (task_id, user_id)
);

create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('task_reward', 'referral_commission', 'withdrawal', 'platform_fee')),
  amount_inr numeric(12, 2) not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'paid', 'failed')),
  reference_id text,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.profiles(id) on delete cascade,
  referred_user_id uuid unique not null references public.profiles(id) on delete cascade,
  referred_email_masked text not null,
  status text not null default 'active',
  commission_earned_inr numeric(12, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.support_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  event_name text not null,
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.task_applications enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.referrals enable row level security;
alter table public.notifications enable row level security;
alter table public.support_inquiries enable row level security;
alter table public.analytics_events enable row level security;

drop policy if exists "Public can view categories" on public.categories;
create policy "Public can view categories" on public.categories for select using (true);

drop policy if exists "Public can view open tasks" on public.tasks;
create policy "Public can view open tasks" on public.tasks for select using (status = 'open');

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);

drop policy if exists "Users read own applications" on public.task_applications;
create policy "Users read own applications" on public.task_applications for select using (auth.uid() = user_id);

drop policy if exists "Users read own wallet transactions" on public.wallet_transactions;
create policy "Users read own wallet transactions" on public.wallet_transactions for select using (auth.uid() = user_id);

drop policy if exists "Users read own referrals" on public.referrals;
create policy "Users read own referrals" on public.referrals for select using (auth.uid() = referrer_id);

drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications" on public.notifications for select using (auth.uid() = user_id);
