-- Migration: Onboarding Scoring System Schema
-- Date: 2026-01-14
-- Description: Creates tables and infrastructure for bulletproof onboarding scoring system

-- 1. Questions Table: Semantic meaning is stable, presentation can evolve
CREATE TABLE IF NOT EXISTS public.onboarding_questions (
  id TEXT PRIMARY KEY,  -- Stable semantic ID: 'vision_clarity', never changes
  category TEXT NOT NULL,  -- 'readiness', 'experience', 'execution', etc.
  current_text TEXT NOT NULL,  -- Can be updated without versioning
  current_options JSONB NOT NULL,  -- [{"key": "not_yet", "label": "Not yet", "value": 0}, ...]
  weight DECIMAL DEFAULT 1.0,
  active BOOLEAN DEFAULT TRUE,  -- Soft delete instead of deprecated_at
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add RLS policies for questions table
ALTER TABLE public.onboarding_questions ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read questions
DROP POLICY IF EXISTS "Allow authenticated users to read onboarding questions" ON public.onboarding_questions;
CREATE POLICY "Allow authenticated users to read onboarding questions"
ON public.onboarding_questions FOR SELECT
USING (auth.role() = 'authenticated');

-- 2. Onboarding Attempts Table: Raw user responses, immutable
CREATE TABLE IF NOT EXISTS public.onboarding_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  responses JSONB NOT NULL,  -- {"vision_clarity": "very_clear", "property_status": "looking"}
  algorithm_version INT NOT NULL,  -- Which scorer evaluated this
  completed_at TIMESTAMPTZ DEFAULT NOW(),

  -- Immutable: Never update, only insert
  CONSTRAINT completed_at_immutable CHECK (completed_at <= NOW())
);

-- Create index for user attempts
CREATE INDEX IF NOT EXISTS idx_user_attempts ON public.onboarding_attempts(user_id, completed_at DESC);

-- Add RLS policies for attempts table
ALTER TABLE public.onboarding_attempts ENABLE ROW LEVEL SECURITY;

-- Users can only read their own attempts
DROP POLICY IF EXISTS "Users can read own attempts" ON public.onboarding_attempts;
CREATE POLICY "Users can read own attempts"
ON public.onboarding_attempts FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own attempts
DROP POLICY IF EXISTS "Users can insert own attempts" ON public.onboarding_attempts;
CREATE POLICY "Users can insert own attempts"
ON public.onboarding_attempts FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 3. User Placements Table: Calculated results, can be recomputed
CREATE TABLE IF NOT EXISTS public.user_placements (
  user_id UUID PRIMARY KEY REFERENCES auth.users,
  attempt_id UUID REFERENCES public.onboarding_attempts NOT NULL,  -- Which attempt produced this
  starting_level INT NOT NULL CHECK (starting_level >= 1 AND starting_level <= 9),
  algorithm_version INT NOT NULL,  -- Version used to calculate
  score_breakdown JSONB,  -- {"total": 8, "categories": {"readiness": 4, "experience": 4}}
  calculated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Placement can be recalculated, so we track the source
  FOREIGN KEY (attempt_id) REFERENCES public.onboarding_attempts(id)
);

-- Add RLS policies for placements table
ALTER TABLE public.user_placements ENABLE ROW LEVEL SECURITY;

-- Users can only read their own placement
DROP POLICY IF EXISTS "Users can read own placement" ON public.user_placements;
CREATE POLICY "Users can read own placement"
ON public.user_placements FOR SELECT
USING (auth.uid() = user_id);

-- 4. Placement History Table: Audit trail when placements change
CREATE TABLE IF NOT EXISTS public.placement_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  attempt_id UUID REFERENCES public.onboarding_attempts NOT NULL,
  starting_level INT NOT NULL,
  algorithm_version INT NOT NULL,
  score_breakdown JSONB,
  calculated_at TIMESTAMPTZ,
  replaced_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for placement history
CREATE INDEX IF NOT EXISTS idx_placement_history ON public.placement_history(user_id, replaced_at DESC);

-- Add RLS policies for history table
ALTER TABLE public.placement_history ENABLE ROW LEVEL SECURITY;

-- Users can only read their own history
DROP POLICY IF EXISTS "Users can read own placement history" ON public.placement_history;
CREATE POLICY "Users can read own placement history"
ON public.placement_history FOR SELECT
USING (auth.uid() = user_id);

-- Trigger: Archive old placement before update
CREATE OR REPLACE FUNCTION public.archive_placement() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.placement_history (
    user_id,
    attempt_id,
    starting_level,
    algorithm_version,
    score_breakdown,
    calculated_at
  )
  VALUES (
    OLD.user_id,
    OLD.attempt_id,
    OLD.starting_level,
    OLD.algorithm_version,
    OLD.score_breakdown,
    OLD.calculated_at
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for archiving placements
DROP TRIGGER IF EXISTS placement_archive ON public.user_placements;
CREATE TRIGGER placement_archive
BEFORE UPDATE ON public.user_placements
FOR EACH ROW EXECUTE FUNCTION public.archive_placement();

-- 5. Scoring Algorithms Table: Immutable versions stored in migrations
CREATE TABLE IF NOT EXISTS public.scoring_algorithms (
  version INT PRIMARY KEY,
  name TEXT NOT NULL,  -- 'simple_sum_v1', 'weighted_categories_v2'
  description TEXT,
  active BOOLEAN DEFAULT TRUE,  -- Only one active at a time
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure only one active algorithm at a time
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_algorithm
ON public.scoring_algorithms (active)
WHERE active = TRUE;

-- Add RLS policies for algorithms table
ALTER TABLE public.scoring_algorithms ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read algorithms
DROP POLICY IF EXISTS "Allow authenticated users to read algorithms" ON public.scoring_algorithms;
CREATE POLICY "Allow authenticated users to read algorithms"
ON public.scoring_algorithms FOR SELECT
USING (auth.role() = 'authenticated');

-- Grant necessary permissions
GRANT SELECT ON public.onboarding_questions TO authenticated;
GRANT SELECT, INSERT ON public.onboarding_attempts TO authenticated;
GRANT SELECT ON public.user_placements TO authenticated;
GRANT SELECT ON public.placement_history TO authenticated;
GRANT SELECT ON public.scoring_algorithms TO authenticated;