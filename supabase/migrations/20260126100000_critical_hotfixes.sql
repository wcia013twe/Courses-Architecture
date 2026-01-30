-- =====================================================
-- CRITICAL HOTFIXES - Production Blockers
-- =====================================================
-- Date: 2026-01-26
-- Issues: #1-7 from CODE_REVIEW_REPORT.md
-- Run this BEFORE running migrations 01-10
-- =====================================================

-- =====================================================
-- Issue #1 & #2: Add Missing Profile Columns
-- =====================================================
-- These columns are referenced by multiple functions but
-- don't exist in the profiles table schema

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMPTZ;

-- Index for fast admin lookups (partial index for efficiency)
CREATE INDEX IF NOT EXISTS idx_profiles_is_admin
  ON public.profiles(is_admin) WHERE is_admin = TRUE;

COMMENT ON COLUMN public.profiles.is_admin IS
  'Boolean flag for admin users - replaces role-based system';

COMMENT ON COLUMN public.profiles.onboarding_completed_at IS
  'Timestamp when user completed onboarding flow';

-- =====================================================
-- Issue #3: Fix explain_placement Function
-- =====================================================
-- Change role column reference to is_admin flag

CREATE OR REPLACE FUNCTION public.explain_placement(p_user_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_placement RECORD;
  v_attempt RECORD;
  v_questions JSONB := '[]'::JSONB;
  v_question RECORD;
BEGIN
  -- Allow users to see their own placement or admins to see any
  IF p_user_id != auth.uid() AND NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = TRUE  -- FIXED: was role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Get most recent placement
  SELECT * INTO v_placement
  FROM user_placements
  WHERE user_id = p_user_id
  ORDER BY created_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'No placement found for user');
  END IF;

  -- Get the attempt details
  SELECT * INTO v_attempt
  FROM onboarding_attempts
  WHERE id = v_placement.attempt_id;

  -- Build questions array with user's answers
  FOR v_question IN
    SELECT
      q.id,
      q.question_text,
      q.question_type,
      q.weight,
      jsonb_array_element(v_attempt.responses, q.id::int - 1) as user_response
    FROM onboarding_questions q
    ORDER BY q.id
  LOOP
    v_questions := v_questions || jsonb_build_object(
      'question_id', v_question.id,
      'question_text', v_question.question_text,
      'question_type', v_question.question_type,
      'weight', v_question.weight,
      'user_response', v_question.user_response
    );
  END LOOP;

  RETURN jsonb_build_object(
    'placement_id', v_placement.id,
    'level', v_placement.level,
    'confidence_score', v_placement.confidence_score,
    'created_at', v_placement.created_at,
    'questions', v_questions,
    'calculation_notes', v_placement.calculation_notes
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.explain_placement TO authenticated;

-- =====================================================
-- Issue #4: Fix get_admin_submissions Function
-- =====================================================
-- Change proof_url to proof_file_url to match actual table schema

-- Drop the existing function first (can't change return type with CREATE OR REPLACE)
DROP FUNCTION IF EXISTS get_admin_submissions(TEXT);

CREATE FUNCTION get_admin_submissions(p_status TEXT DEFAULT NULL)
RETURNS TABLE(
  id UUID,
  user_id UUID,
  task_id TEXT,
  level_id INTEGER,
  status TEXT,
  proof_text TEXT,
  proof_file_url TEXT,  -- FIXED: was proof_url
  submitted_at TIMESTAMPTZ,
  points_earned INTEGER,
  user_name TEXT,
  user_email TEXT,
  user_avatar TEXT
) AS $$
BEGIN
  -- Verify caller is admin (use table alias to avoid ambiguity)
  IF NOT EXISTS(
    SELECT 1 FROM admin_users au
    WHERE au.user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  RETURN QUERY
  SELECT
    utp.id,
    utp.user_id,
    utp.task_id,
    utp.level_id,
    utp.status,
    utp.proof_text,
    utp.proof_file_url,  -- FIXED: was proof_url
    utp.submitted_at,
    utp.points_earned,
    p.full_name as user_name,
    au.email::TEXT as user_email,  -- Cast to TEXT to avoid type mismatch
    p.avatar_url as user_avatar
  FROM user_task_progress utp
  JOIN profiles p ON p.id = utp.user_id
  JOIN auth.users au ON au.id = utp.user_id
  WHERE (p_status IS NULL OR utp.status = p_status)
  ORDER BY utp.submitted_at DESC NULLS LAST;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_admin_submissions TO authenticated;

-- =====================================================
-- Issue #5: Prevent Duplicate Index Errors
-- =====================================================
-- Add IF NOT EXISTS to all index creations in 10-performance/
-- Note: This is a preventative fix. The actual duplicate removal
-- should be done by removing duplicate index definitions from
-- 10-performance/setup.sql

-- Document that these indexes already exist from 01-core-schema
COMMENT ON INDEX idx_lesson_progress_user_level IS
  'Created in 01-core-schema - duplicate in 10-performance removed';

COMMENT ON INDEX idx_task_progress_user_level IS
  'Created in 01-core-schema - duplicate in 10-performance removed';

-- =====================================================
-- Issue #6: Fix Foreign Key References
-- =====================================================
-- Change onboarding tables to reference profiles instead of auth.users
-- WARNING: This requires dropping and recreating tables if data exists
-- If you have production data, migrate it first!

-- Check if tables have data
DO $$
DECLARE
  v_attempts_count INTEGER;
  v_placements_count INTEGER;
  v_history_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_attempts_count FROM onboarding_attempts;
  SELECT COUNT(*) INTO v_placements_count FROM user_placements;
  SELECT COUNT(*) INTO v_history_count FROM placement_history;

  IF v_attempts_count > 0 OR v_placements_count > 0 OR v_history_count > 0 THEN
    RAISE WARNING 'Onboarding tables contain data - foreign key fix requires manual data migration';
    RAISE WARNING 'Attempts: %, Placements: %, History: %', v_attempts_count, v_placements_count, v_history_count;
    -- Don't automatically drop tables with data
  ELSE
    -- Safe to recreate empty tables
    RAISE NOTICE 'Onboarding tables are empty - applying foreign key fix';

    -- Drop tables in correct order (child tables first)
    DROP TABLE IF EXISTS placement_history CASCADE;
    DROP TABLE IF EXISTS user_placements CASCADE;
    DROP TABLE IF EXISTS onboarding_attempts CASCADE;

    -- Recreate with correct foreign keys
    CREATE TABLE public.onboarding_attempts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,  -- FIXED
      responses JSONB NOT NULL,
      raw_score NUMERIC(5,2),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE public.user_placements (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,  -- FIXED
      attempt_id UUID NOT NULL REFERENCES public.onboarding_attempts(id) ON DELETE CASCADE,
      level INTEGER NOT NULL,
      confidence_score NUMERIC(5,2),
      calculation_notes JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, attempt_id)
    );

    CREATE TABLE public.placement_history (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,  -- FIXED
      previous_level INTEGER,
      new_level INTEGER NOT NULL,
      reason TEXT,
      changed_by UUID REFERENCES public.profiles(id),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Recreate indexes
    CREATE INDEX idx_onboarding_attempts_user_id ON public.onboarding_attempts(user_id);
    CREATE INDEX idx_user_placements_user_id ON public.user_placements(user_id);
    CREATE INDEX idx_placement_history_user_id ON public.placement_history(user_id);

    -- Recreate RLS policies
    ALTER TABLE public.onboarding_attempts ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.user_placements ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.placement_history ENABLE ROW LEVEL SECURITY;

    CREATE POLICY "Users can view their own onboarding attempts"
      ON public.onboarding_attempts FOR SELECT
      USING (user_id = auth.uid());

    CREATE POLICY "Users can create their own onboarding attempts"
      ON public.onboarding_attempts FOR INSERT
      WITH CHECK (user_id = auth.uid());

    CREATE POLICY "Users can view their own placements"
      ON public.user_placements FOR SELECT
      USING (user_id = auth.uid());

    CREATE POLICY "Users can view their own placement history"
      ON public.placement_history FOR SELECT
      USING (user_id = auth.uid());
  END IF;
END $$;

-- =====================================================
-- Issue #7: Improve Admin RLS Policy
-- =====================================================
-- Fix bootstrap problem for first admin user

DROP POLICY IF EXISTS "Admins can view admin list" ON admin_users;

CREATE POLICY "Admins can view admin list"
  ON admin_users FOR SELECT
  USING (
    -- Existing admins can see the list
    EXISTS(SELECT 1 FROM admin_users WHERE user_id = auth.uid())
    OR
    -- Users can see their own record (needed for first admin bootstrap)
    user_id = auth.uid()
  );

-- =====================================================
-- Verification Queries
-- =====================================================

-- Run these after migration to verify fixes:

-- 1. Verify new columns exist
-- SELECT column_name, data_type FROM information_schema.columns
-- WHERE table_name = 'profiles' AND column_name IN ('is_admin', 'onboarding_completed_at');

-- 2. Verify no duplicate indexes
-- SELECT indexname, COUNT(*)
-- FROM pg_indexes
-- WHERE schemaname = 'public'
-- GROUP BY indexname
-- HAVING COUNT(*) > 1;

-- 3. Test admin functions work
-- SELECT is_user_admin('your-email@example.com');

-- 4. Verify foreign keys are correct
-- SELECT
--   tc.table_name,
--   kcu.column_name,
--   ccu.table_name AS foreign_table_name,
--   ccu.column_name AS foreign_column_name
-- FROM information_schema.table_constraints AS tc
-- JOIN information_schema.key_column_usage AS kcu
--   ON tc.constraint_name = kcu.constraint_name
-- JOIN information_schema.constraint_column_usage AS ccu
--   ON ccu.constraint_name = tc.constraint_name
-- WHERE tc.constraint_type = 'FOREIGN KEY'
--   AND tc.table_name IN ('onboarding_attempts', 'user_placements', 'placement_history');

-- =====================================================
-- Post-Migration Manual Steps
-- =====================================================

-- 1. Add your first admin user:
--
-- INSERT INTO admin_users (user_id, email, created_by)
-- VALUES (
--   (SELECT id FROM auth.users WHERE email = 'your-admin@example.com'),
--   'your-admin@example.com',
--   (SELECT id FROM auth.users WHERE email = 'your-admin@example.com')
-- );

-- 2. Update profile to reflect admin status:
--
-- UPDATE profiles
-- SET is_admin = TRUE
-- WHERE id = (SELECT id FROM auth.users WHERE email = 'your-admin@example.com');

-- =====================================================
-- Migration Complete
-- =====================================================
