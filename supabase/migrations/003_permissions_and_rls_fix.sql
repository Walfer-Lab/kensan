-- Fix PostgreSQL schema/table GRANT permissions, complete RLS policies,
-- column-tampering protection, missing profile columns, and storage policies for Kensan.
-- Run this script once in Supabase Dashboard -> SQL Editor (safe & idempotent).

-- 0. Ensure structured address columns exist on profiles (safe if 002 wasn't applied yet)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS country text DEFAULT 'India',
  ADD COLUMN IF NOT EXISTS address_line text,
  ADD COLUMN IF NOT EXISTS postal_code text;

-- 1. Schema usage grants
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Full service_role access for Next.js server routes & admin helpers
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON FUNCTIONS TO service_role;

-- 3. Scoped grants for anon and authenticated roles
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

GRANT SELECT ON TABLE public.categories TO anon, authenticated;
GRANT SELECT ON TABLE public.tasks TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.task_applications TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.notifications TO authenticated;
GRANT SELECT ON TABLE public.wallet_transactions TO authenticated;
GRANT SELECT ON TABLE public.referrals TO authenticated;

GRANT INSERT ON TABLE public.support_inquiries TO anon, authenticated;
GRANT INSERT ON TABLE public.analytics_events TO anon, authenticated;

-- 4. Ensure RLS is enabled across all public tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- 5. Reset & recreate clean, complete RLS policies

-- categories
DROP POLICY IF EXISTS "Public categories readable" ON public.categories;
CREATE POLICY "Public categories readable"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (true);

-- tasks
DROP POLICY IF EXISTS "Public tasks readable" ON public.tasks;
CREATE POLICY "Public tasks readable"
  ON public.tasks FOR SELECT
  TO anon, authenticated
  USING (true);

-- profiles
DROP POLICY IF EXISTS "Own profile readable" ON public.profiles;
CREATE POLICY "Own profile readable"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Own profile insertable" ON public.profiles;
CREATE POLICY "Own profile insertable"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id
    AND role = 'contributor'
    AND identity_verified = false
    AND wallet_balance_inr = 0
    AND pending_balance_inr = 0
    AND platform_fee_paid = false
  );

DROP POLICY IF EXISTS "Own profile updatable" ON public.profiles;
CREATE POLICY "Own profile updatable"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Prevent authenticated browser/JWT clients from altering sensitive balance, role, or referral fields.
-- Server-side service_role routes bypass this check via auth.role() = 'service_role'.
CREATE OR REPLACE FUNCTION public.protect_profile_sensitive_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' AND current_user = 'authenticated' THEN
    IF NEW.role IS DISTINCT FROM OLD.role
      OR NEW.identity_verified IS DISTINCT FROM OLD.identity_verified
      OR NEW.wallet_balance_inr IS DISTINCT FROM OLD.wallet_balance_inr
      OR NEW.pending_balance_inr IS DISTINCT FROM OLD.pending_balance_inr
      OR NEW.platform_fee_paid IS DISTINCT FROM OLD.platform_fee_paid
      OR NEW.referral_code IS DISTINCT FROM OLD.referral_code
      OR NEW.referred_by IS DISTINCT FROM OLD.referred_by THEN
      RAISE EXCEPTION 'Protected profile fields can only be updated by the server.'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_sensitive_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_sensitive_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_sensitive_columns();

-- task_applications
DROP POLICY IF EXISTS "Own applications readable" ON public.task_applications;
CREATE POLICY "Own applications readable"
  ON public.task_applications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Own applications insertable" ON public.task_applications;
CREATE POLICY "Own applications insertable"
  ON public.task_applications FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status IN ('applied', 'draft')
    AND reviewer_notes IS NULL
    AND reviewed_at IS NULL
  );

DROP POLICY IF EXISTS "Own applications updatable" ON public.task_applications;
CREATE POLICY "Own applications updatable"
  ON public.task_applications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Prevent authenticated JWT clients from self-approving applications or editing review fields.
CREATE OR REPLACE FUNCTION public.protect_task_application_review_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' AND current_user = 'authenticated' THEN
    IF NEW.reviewer_notes IS DISTINCT FROM OLD.reviewer_notes
      OR NEW.reviewed_at IS DISTINCT FROM OLD.reviewed_at
      OR (NEW.status IS DISTINCT FROM OLD.status AND NEW.status NOT IN ('applied', 'draft', 'submitted')) THEN
      RAISE EXCEPTION 'Application review fields can only be updated by reviewers or the server.'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_task_application_review_columns ON public.task_applications;
CREATE TRIGGER trg_protect_task_application_review_columns
  BEFORE UPDATE ON public.task_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_task_application_review_columns();

-- wallet_transactions
DROP POLICY IF EXISTS "Own transactions readable" ON public.wallet_transactions;
CREATE POLICY "Own transactions readable"
  ON public.wallet_transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- referrals
DROP POLICY IF EXISTS "Own referrals readable" ON public.referrals;
CREATE POLICY "Own referrals readable"
  ON public.referrals FOR SELECT
  TO authenticated
  USING (auth.uid() = referrer_id);

-- notifications
DROP POLICY IF EXISTS "Own notifications readable" ON public.notifications;
CREATE POLICY "Own notifications readable"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Own notifications updatable" ON public.notifications;
CREATE POLICY "Own notifications updatable"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- support_inquiries
DROP POLICY IF EXISTS "Public inquiries insertable" ON public.support_inquiries;
CREATE POLICY "Public inquiries insertable"
  ON public.support_inquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- analytics_events
DROP POLICY IF EXISTS "Public analytics insertable" ON public.analytics_events;
CREATE POLICY "Public analytics insertable"
  ON public.analytics_events FOR INSERT
  TO anon, authenticated
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

-- 6. Storage bucket and policies for task submission uploads (mirrors & reinforces 002)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'submissions',
  'submissions',
  false,
  52428800,
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/heic',
    'video/mp4',
    'video/quicktime',
    'video/webm',
    'audio/wav',
    'audio/mpeg',
    'audio/mp4',
    'audio/m4a',
    'audio/ogg',
    'application/pdf',
    'application/zip'
  ]
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Contributors can upload own submission files" ON storage.objects;
DROP POLICY IF EXISTS "Users upload own submission files" ON storage.objects;
CREATE POLICY "Users upload own submission files"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'submissions'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Contributors can read own submission files" ON storage.objects;
DROP POLICY IF EXISTS "Users read own submission files" ON storage.objects;
CREATE POLICY "Users read own submission files"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'submissions'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
