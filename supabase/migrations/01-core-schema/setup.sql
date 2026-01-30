-- =====================================================
-- Core Schema Setup
-- Consolidated from:
--   - 00_ALL_IN_ONE_SETUP.sql
--   - 01-initial-schema/20260105052037 (profiles + avatars)
--   - 01-initial-schema/20260105065713 (progress tracking)
--   - 01-initial-schema/20260105072051 (badges + points)
--   - 00-core-setup/01_levels_table.sql
--   - 00-core-setup/02_constraints.sql
-- =====================================================
-- This migration creates all core tables for the platform:
-- - profiles (user accounts)
-- - user_lesson_progress (lesson completion tracking)
-- - user_task_progress (task completion tracking)
-- - user_badges (achievements)
-- - points_ledger (points audit trail)
-- - levels (course levels metadata)
-- =====================================================

-- =====================================================
-- 1. CREATE PROFILES TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  location TEXT,
  operator_status TEXT CHECK (operator_status IN ('preparing', 'operating')),
  experience_level TEXT CHECK (experience_level IN ('beginner', 'some', 'experienced')),
  pace_commitment TEXT CHECK (pace_commitment IN ('casual', 'regular', 'intensive')),
  motivation TEXT,
  notifications_enabled BOOLEAN DEFAULT true,
  starting_level INTEGER DEFAULT 1,
  onboarding_completed BOOLEAN DEFAULT false,

  -- Progress tracking fields
  current_level INTEGER DEFAULT 1,
  total_points INTEGER DEFAULT 0,
  weekly_points INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 0,
  last_activity_date DATE,
  execution_tasks_completed INTEGER DEFAULT 0,
  community_contributions INTEGER DEFAULT 0,
  cohort_id TEXT,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Constraints
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS non_negative_total_points,
  ADD CONSTRAINT non_negative_total_points CHECK (total_points >= 0);

-- Trigger functions
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id) VALUES (new.id) ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- 2. CREATE PROGRESS TABLES
-- =====================================================

-- User Lesson Progress
CREATE TABLE IF NOT EXISTS public.user_lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  level_id INTEGER NOT NULL,
  lesson_id TEXT NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  watch_progress INTEGER DEFAULT 0,

  -- Additional lesson tracking fields
  videos_watched JSONB DEFAULT '[]'::jsonb,
  apply_response TEXT,
  apply_completed BOOLEAN DEFAULT false,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id, lesson_id)
);

ALTER TABLE public.user_lesson_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own lesson progress" ON public.user_lesson_progress;
CREATE POLICY "Users can view own lesson progress"
  ON public.user_lesson_progress FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own lesson progress" ON public.user_lesson_progress;
CREATE POLICY "Users can insert own lesson progress"
  ON public.user_lesson_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own lesson progress" ON public.user_lesson_progress;
CREATE POLICY "Users can update own lesson progress"
  ON public.user_lesson_progress FOR UPDATE
  USING (auth.uid() = user_id);

-- User Task Progress
CREATE TABLE IF NOT EXISTS public.user_task_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  level_id INTEGER NOT NULL,
  task_id TEXT NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  proof_text TEXT,
  proof_file_url TEXT,
  points_earned INTEGER DEFAULT 0,
  status TEXT DEFAULT 'not_started',
  submitted_at TIMESTAMPTZ,
  admin_feedback TEXT,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id, task_id)
);

ALTER TABLE public.user_task_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own task progress" ON public.user_task_progress;
CREATE POLICY "Users can view own task progress"
  ON public.user_task_progress FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own task progress" ON public.user_task_progress;
CREATE POLICY "Users can insert own task progress"
  ON public.user_task_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own task progress" ON public.user_task_progress;
CREATE POLICY "Users can update own task progress"
  ON public.user_task_progress FOR UPDATE
  USING (auth.uid() = user_id);

-- Enforce valid task status enum
ALTER TABLE public.user_task_progress
  DROP CONSTRAINT IF EXISTS valid_task_status,
  ADD CONSTRAINT valid_task_status
  CHECK (status IN ('not_started', 'submitted', 'approved', 'needs_revision'));

-- User Badges
CREATE TABLE IF NOT EXISTS public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  badge_id TEXT NOT NULL,
  level_id INTEGER NOT NULL,
  badge_name TEXT NOT NULL,
  badge_description TEXT,
  badge_icon TEXT,
  earned_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id, badge_id)
);

ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own badges" ON public.user_badges;
CREATE POLICY "Users can view own badges"
  ON public.user_badges FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own badges" ON public.user_badges;
CREATE POLICY "Users can insert own badges"
  ON public.user_badges FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Points Ledger
DO $$ BEGIN
  CREATE TYPE public.points_source AS ENUM (
    'lesson_complete',
    'task_complete',
    'badge_earned',
    'community_contribution',
    'streak_bonus',
    'level_complete'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.points_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  points INTEGER NOT NULL,
  source points_source NOT NULL,
  reference_id TEXT,
  reference_level INTEGER,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.points_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own points history" ON public.points_ledger;
CREATE POLICY "Users can view own points history"
  ON public.points_ledger FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own points" ON public.points_ledger;
CREATE POLICY "Users can insert own points"
  ON public.points_ledger FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Constraint
ALTER TABLE public.points_ledger
  DROP CONSTRAINT IF EXISTS non_negative_points,
  ADD CONSTRAINT non_negative_points CHECK (points >= 0);

-- Triggers
DROP TRIGGER IF EXISTS update_user_lesson_progress_updated_at ON public.user_lesson_progress;
CREATE TRIGGER update_user_lesson_progress_updated_at
  BEFORE UPDATE ON public.user_lesson_progress
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_task_progress_updated_at ON public.user_task_progress;
CREATE TRIGGER update_user_task_progress_updated_at
  BEFORE UPDATE ON public.user_task_progress
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- 3. CREATE LEVELS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.levels (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  total_lessons INTEGER NOT NULL DEFAULT 0,
  total_tasks INTEGER NOT NULL DEFAULT 0,
  sequence_order INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.levels ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Levels are viewable by everyone" ON public.levels;
CREATE POLICY "Levels are viewable by everyone" ON public.levels
  FOR SELECT USING (true);

-- Insert levels data
INSERT INTO public.levels (id, name, description, total_lessons, total_tasks, sequence_order) VALUES
  (1, 'Foundation', 'Establish Your Foundation — Understanding what transitional housing truly is, why most models fail, and the common mistakes that cause programs to collapse before they begin.', 5, 4, 1),
  (2, 'Define Your Mission', 'Define and document your organization''s mission, vision, and values.', 5, 5, 2),
  (3, 'Program Design & Fundability', 'Design your program structure and funding strategy.', 0, 0, 3),
  (4, 'Legal & Business Structure', 'Establish legal entity and business operations.', 0, 0, 4),
  (5, 'Program–Property Fit', 'Match your program design with appropriate property.', 0, 0, 5),
  (6, 'Systems & Daily Operations', 'Build operational systems and daily workflows.', 0, 0, 6),
  (7, 'Team & Leadership Development', 'Build and develop your leadership team.', 0, 0, 7),
  (8, 'Launch & Outcomes', 'Launch your program and track outcomes.', 0, 0, 8),
  (9, 'Scale & Legacy Building', 'Scale your impact and build lasting legacy.', 0, 0, 9)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 4. CREATE INDEXES
-- =====================================================

-- Levels indexes
CREATE INDEX IF NOT EXISTS idx_levels_active ON public.levels(is_active, sequence_order);

-- Lesson progress indexes
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_level
  ON public.user_lesson_progress(user_id, level_id);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_completed
  ON public.user_lesson_progress(user_id, is_completed)
  WHERE is_completed = true;

CREATE INDEX IF NOT EXISTS idx_user_lesson_progress_apply
  ON public.user_lesson_progress(apply_completed);

-- Task progress indexes
CREATE INDEX IF NOT EXISTS idx_task_progress_user_level
  ON public.user_task_progress(user_id, level_id);

CREATE INDEX IF NOT EXISTS idx_task_progress_status
  ON public.user_task_progress(user_id, status)
  WHERE status = 'approved';

-- Badges indexes
CREATE INDEX IF NOT EXISTS idx_badges_user
  ON public.user_badges(user_id, earned_at DESC);

-- Points ledger indexes
CREATE INDEX IF NOT EXISTS idx_points_ledger_user
  ON public.points_ledger(user_id, created_at DESC);

-- =====================================================
-- 5. CREATE RPC FUNCTIONS
-- =====================================================

-- Complete Lesson with Points
CREATE OR REPLACE FUNCTION complete_lesson_with_points(
  p_user_id UUID,
  p_lesson_id TEXT,
  p_level_id INTEGER
) RETURNS jsonb AS $$
DECLARE
  v_points INTEGER := 50;
  v_inserted_count INTEGER;
BEGIN
  INSERT INTO public.user_lesson_progress (
    user_id, lesson_id, level_id,
    is_completed, completed_at, watch_progress
  )
  VALUES (
    p_user_id, p_lesson_id, p_level_id,
    true, NOW(), 100
  )
  ON CONFLICT (user_id, lesson_id)
  DO UPDATE SET
    is_completed = CASE
      WHEN user_lesson_progress.is_completed = false THEN true
      ELSE user_lesson_progress.is_completed
    END,
    completed_at = CASE
      WHEN user_lesson_progress.is_completed = false THEN NOW()
      ELSE user_lesson_progress.completed_at
    END,
    watch_progress = 100
  WHERE user_lesson_progress.is_completed = false;

  GET DIAGNOSTICS v_inserted_count = ROW_COUNT;

  IF v_inserted_count = 0 THEN
    RETURN jsonb_build_object(
      'success', true,
      'already_completed', true,
      'points_awarded', 0
    );
  END IF;

  INSERT INTO public.points_ledger (user_id, points, source, reference_id, reference_level)
  VALUES (p_user_id, v_points, 'lesson_complete', p_lesson_id, p_level_id);

  UPDATE public.profiles
  SET
    total_points = total_points + v_points,
    weekly_points = weekly_points + v_points,
    last_activity_date = CURRENT_DATE
  WHERE id = p_user_id;

  RETURN jsonb_build_object(
    'success', true,
    'already_completed', false,
    'points_awarded', v_points
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION complete_lesson_with_points TO authenticated;

-- Complete Task with Points
CREATE OR REPLACE FUNCTION complete_task_with_points(
  p_user_id UUID,
  p_task_id TEXT,
  p_level_id INTEGER,
  p_proof_text TEXT DEFAULT NULL,
  p_proof_file_url TEXT DEFAULT NULL
) RETURNS jsonb AS $$
DECLARE
  v_points INTEGER := 100;
  v_inserted_count INTEGER;
BEGIN
  INSERT INTO public.user_task_progress (
    user_id, task_id, level_id,
    is_completed, completed_at,
    proof_text, proof_file_url,
    status, points_earned
  )
  VALUES (
    p_user_id, p_task_id, p_level_id,
    true, NOW(),
    p_proof_text, p_proof_file_url,
    'approved', v_points
  )
  ON CONFLICT (user_id, task_id)
  DO UPDATE SET
    is_completed = CASE
      WHEN user_task_progress.status != 'approved' THEN true
      ELSE user_task_progress.is_completed
    END,
    completed_at = CASE
      WHEN user_task_progress.status != 'approved' THEN NOW()
      ELSE user_task_progress.completed_at
    END,
    status = CASE
      WHEN user_task_progress.status != 'approved' THEN 'approved'::text
      ELSE user_task_progress.status
    END,
    points_earned = CASE
      WHEN user_task_progress.status != 'approved' THEN v_points
      ELSE user_task_progress.points_earned
    END
  WHERE user_task_progress.status != 'approved';

  GET DIAGNOSTICS v_inserted_count = ROW_COUNT;

  IF v_inserted_count = 0 THEN
    RETURN jsonb_build_object(
      'success', true,
      'already_completed', true,
      'points_awarded', 0
    );
  END IF;

  INSERT INTO public.points_ledger (user_id, points, source, reference_id, reference_level)
  VALUES (p_user_id, v_points, 'task_complete', p_task_id, p_level_id);

  UPDATE public.profiles
  SET
    total_points = total_points + v_points,
    weekly_points = weekly_points + v_points,
    execution_tasks_completed = execution_tasks_completed + 1,
    last_activity_date = CURRENT_DATE
  WHERE id = p_user_id;

  RETURN jsonb_build_object(
    'success', true,
    'already_completed', false,
    'points_awarded', v_points
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION complete_task_with_points TO authenticated;

-- Submit Task for Review
CREATE OR REPLACE FUNCTION submit_task_for_review(
  p_user_id UUID,
  p_task_id TEXT,
  p_level_id INTEGER,
  p_proof_text TEXT DEFAULT NULL,
  p_proof_file_url TEXT DEFAULT NULL
) RETURNS jsonb AS $$
BEGIN
  INSERT INTO public.user_task_progress (
    user_id, task_id, level_id, is_completed,
    proof_text, proof_file_url, status, submitted_at, points_earned
  )
  VALUES (
    p_user_id, p_task_id, p_level_id, false,
    p_proof_text, p_proof_file_url, 'submitted', NOW(), 0
  )
  ON CONFLICT (user_id, task_id)
  DO UPDATE SET
    proof_text = p_proof_text,
    proof_file_url = p_proof_file_url,
    status = 'submitted',
    submitted_at = NOW();

  RETURN jsonb_build_object('success', true, 'status', 'submitted');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION submit_task_for_review TO authenticated;

-- Check and Award Level Completion
CREATE OR REPLACE FUNCTION check_and_award_level_completion(
  p_user_id UUID,
  p_level_id INTEGER
) RETURNS jsonb AS $$
DECLARE
  v_level_record RECORD;
  v_completed_lessons INTEGER;
  v_approved_tasks INTEGER;
  v_badge_id TEXT;
  v_badge_inserted INTEGER;
  v_bonus_points INTEGER := 250;
BEGIN
  v_badge_id := 'level-' || p_level_id || '-complete';

  SELECT * INTO v_level_record FROM public.levels WHERE id = p_level_id AND is_active = true;

  IF v_level_record IS NULL THEN
    RAISE EXCEPTION 'Level % not found', p_level_id;
  END IF;

  IF EXISTS(SELECT 1 FROM public.user_badges WHERE user_id = p_user_id AND badge_id = v_badge_id) THEN
    RETURN jsonb_build_object(
      'success', true,
      'level_completed', true,
      'already_awarded', true,
      'points_awarded', 0
    );
  END IF;

  SELECT COUNT(*) INTO v_completed_lessons
  FROM public.user_lesson_progress
  WHERE user_id = p_user_id
    AND level_id = p_level_id
    AND is_completed = true;

  SELECT COUNT(*) INTO v_approved_tasks
  FROM public.user_task_progress
  WHERE user_id = p_user_id
    AND level_id = p_level_id
    AND status = 'approved';

  IF v_completed_lessons < v_level_record.total_lessons OR v_approved_tasks < v_level_record.total_tasks THEN
    RETURN jsonb_build_object(
      'success', true,
      'level_completed', false,
      'completed_lessons', v_completed_lessons,
      'total_lessons', v_level_record.total_lessons,
      'approved_tasks', v_approved_tasks,
      'total_tasks', v_level_record.total_tasks
    );
  END IF;

  INSERT INTO public.user_badges (
    user_id, badge_id, level_id,
    badge_name, badge_description, badge_icon
  )
  VALUES (
    p_user_id, v_badge_id, p_level_id,
    v_level_record.name || ' Complete',
    'Completed all lessons and tasks in ' || v_level_record.name,
    '🏆'
  )
  ON CONFLICT (user_id, badge_id) DO NOTHING;

  GET DIAGNOSTICS v_badge_inserted = ROW_COUNT;

  IF v_badge_inserted = 0 THEN
    RETURN jsonb_build_object(
      'success', true,
      'level_completed', true,
      'already_awarded', true,
      'points_awarded', 0
    );
  END IF;

  INSERT INTO public.points_ledger (user_id, points, source, reference_level)
  VALUES (p_user_id, v_bonus_points, 'level_complete', p_level_id);

  UPDATE public.profiles
  SET
    total_points = total_points + v_bonus_points,
    weekly_points = weekly_points + v_bonus_points,
    current_level = CASE
      WHEN current_level = p_level_id THEN p_level_id + 1
      ELSE current_level
    END
  WHERE id = p_user_id;

  RETURN jsonb_build_object(
    'success', true,
    'level_completed', true,
    'already_awarded', false,
    'points_awarded', v_bonus_points,
    'level_name', v_level_record.name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION check_and_award_level_completion TO authenticated;

-- Cohort Leaderboard Function
CREATE OR REPLACE FUNCTION public.get_cohort_leaderboard(cohort_param TEXT)
RETURNS TABLE (
  user_id UUID,
  full_name TEXT,
  avatar_url TEXT,
  current_level INTEGER,
  total_points INTEGER,
  weekly_points INTEGER,
  streak_days INTEGER
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    id, full_name, avatar_url, current_level,
    total_points, weekly_points, streak_days
  FROM public.profiles
  WHERE cohort_id = cohort_param
  ORDER BY total_points DESC
  LIMIT 50;
$$;

-- =====================================================
-- Migration Complete
-- =====================================================

COMMENT ON TABLE public.profiles IS 'User profiles with onboarding data and progress tracking';
COMMENT ON TABLE public.user_lesson_progress IS 'Tracks lesson completion and watch progress';
COMMENT ON TABLE public.user_task_progress IS 'Tracks task submissions and approval status';
COMMENT ON TABLE public.user_badges IS 'User-earned badges and achievements';
COMMENT ON TABLE public.points_ledger IS 'Audit trail of all points awarded';
COMMENT ON TABLE public.levels IS 'Course levels metadata';
