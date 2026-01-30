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
CREATE INDEX idx_user_attempts ON public.onboarding_attempts(user_id, completed_at DESC);

-- Add RLS policies for attempts table
ALTER TABLE public.onboarding_attempts ENABLE ROW LEVEL SECURITY;

-- Users can only read their own attempts
CREATE POLICY "Users can read own attempts"
ON public.onboarding_attempts FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own attempts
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
CREATE INDEX idx_placement_history ON public.placement_history(user_id, replaced_at DESC);

-- Add RLS policies for history table
ALTER TABLE public.placement_history ENABLE ROW LEVEL SECURITY;

-- Users can only read their own history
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
CREATE UNIQUE INDEX idx_one_active_algorithm
ON public.scoring_algorithms (active)
WHERE active = TRUE;

-- Add RLS policies for algorithms table
ALTER TABLE public.scoring_algorithms ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read algorithms
CREATE POLICY "Allow authenticated users to read algorithms"
ON public.scoring_algorithms FOR SELECT
USING (auth.role() = 'authenticated');

-- Grant necessary permissions
GRANT SELECT ON public.onboarding_questions TO authenticated;
GRANT SELECT, INSERT ON public.onboarding_attempts TO authenticated;
GRANT SELECT ON public.user_placements TO authenticated;
GRANT SELECT ON public.placement_history TO authenticated;
GRANT SELECT ON public.scoring_algorithms TO authenticated;-- Migration: Onboarding Scoring Functions
-- Date: 2026-01-14
-- Description: Creates scoring algorithm functions and RPC endpoints

-- Algorithm V1: Simple Sum with Percentage Thresholds
CREATE OR REPLACE FUNCTION public.calculate_placement_v1(p_responses JSONB)
RETURNS JSONB AS $$
DECLARE
  v_total_score NUMERIC := 0;
  v_max_possible NUMERIC := 0;
  v_category_scores JSONB := '{}'::JSONB;
  v_question RECORD;
  v_answer_key TEXT;
  v_answer_value NUMERIC;
  v_level INT;
BEGIN
  -- Iterate active questions
  FOR v_question IN
    SELECT id, category, weight, current_options
    FROM public.onboarding_questions
    WHERE active = TRUE
  LOOP
    -- Get user's answer for this question
    v_answer_key := p_responses->>v_question.id;

    IF v_answer_key IS NULL THEN
      -- Question missing (user didn't answer, or question added later)
      -- Skip it, don't penalize
      CONTINUE;
    END IF;

    -- Find answer value from options
    SELECT (opt->>'value')::NUMERIC INTO v_answer_value
    FROM jsonb_array_elements(v_question.current_options) AS opt
    WHERE opt->>'key' = v_answer_key;

    IF v_answer_value IS NULL THEN
      -- Answer key invalid (deprecated answer)
      -- Skip it, don't penalize
      CONTINUE;
    END IF;

    -- Apply weight and accumulate
    v_total_score := v_total_score + (v_answer_value * v_question.weight);
    v_max_possible := v_max_possible + (2 * v_question.weight);  -- Assume max answer value = 2

    -- Track category scores for breakdown
    v_category_scores := jsonb_set(
      v_category_scores,
      ARRAY[v_question.category],
      to_jsonb(COALESCE((v_category_scores->>v_question.category)::NUMERIC, 0) + v_answer_value)
    );
  END LOOP;

  -- Calculate percentage and map to level
  IF v_max_possible = 0 THEN
    v_level := 1;  -- No questions answered = start at level 1
  ELSE
    DECLARE v_pct NUMERIC := v_total_score / v_max_possible;
    BEGIN
      IF v_pct >= 0.7 THEN v_level := 4;
      ELSIF v_pct >= 0.4 THEN v_level := 2;
      ELSE v_level := 1;
      END IF;
    END;
  END IF;

  RETURN jsonb_build_object(
    'starting_level', v_level,
    'total_score', v_total_score,
    'max_possible', v_max_possible,
    'percentage', ROUND((v_total_score / NULLIF(v_max_possible, 0)) * 100, 2),
    'category_scores', v_category_scores,
    'algorithm_version', 1
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Algorithm Router: Routes to appropriate algorithm version
CREATE OR REPLACE FUNCTION public.calculate_placement(
  p_responses JSONB,
  p_algorithm_version INT DEFAULT NULL  -- NULL = use active version
) RETURNS JSONB AS $$
DECLARE
  v_algo_version INT;
  v_breakdown JSONB;
BEGIN
  -- Determine which algorithm to use
  v_algo_version := COALESCE(
    p_algorithm_version,
    (SELECT version FROM public.scoring_algorithms WHERE active = TRUE)
  );

  -- Route to appropriate scoring logic
  CASE v_algo_version
    WHEN 1 THEN
      SELECT public.calculate_placement_v1(p_responses) INTO v_breakdown;
    -- Add future versions here:
    -- WHEN 2 THEN
    --   SELECT public.calculate_placement_v2(p_responses) INTO v_breakdown;
    ELSE
      RAISE EXCEPTION 'Unknown algorithm version: %', v_algo_version;
  END CASE;

  RETURN v_breakdown;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- RPC Function: User retakes assessment
CREATE OR REPLACE FUNCTION public.retake_onboarding(
  p_user_id UUID,
  p_responses JSONB
) RETURNS JSONB AS $$
DECLARE
  v_attempt_id UUID;
  v_placement JSONB;
  v_algo_version INT;
BEGIN
  -- Verify user is updating their own data
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized: can only update own onboarding';
  END IF;

  -- Get current active algorithm
  SELECT version INTO v_algo_version
  FROM public.scoring_algorithms
  WHERE active = TRUE;

  IF v_algo_version IS NULL THEN
    RAISE EXCEPTION 'No active scoring algorithm found';
  END IF;

  -- Step 1: Store new attempt (immutable)
  INSERT INTO public.onboarding_attempts (user_id, responses, algorithm_version)
  VALUES (p_user_id, p_responses, v_algo_version)
  RETURNING id INTO v_attempt_id;

  -- Step 2: Calculate placement
  SELECT public.calculate_placement(p_responses, v_algo_version) INTO v_placement;

  -- Step 3: Upsert placement (triggers archive of old placement)
  INSERT INTO public.user_placements (
    user_id,
    attempt_id,
    starting_level,
    algorithm_version,
    score_breakdown
  )
  VALUES (
    p_user_id,
    v_attempt_id,
    (v_placement->>'starting_level')::INT,
    v_algo_version,
    v_placement
  )
  ON CONFLICT (user_id) DO UPDATE SET
    attempt_id = EXCLUDED.attempt_id,
    starting_level = EXCLUDED.starting_level,
    algorithm_version = EXCLUDED.algorithm_version,
    score_breakdown = EXCLUDED.score_breakdown,
    calculated_at = NOW();

  -- Step 4: Update profile.starting_level (for getComputedLevels)
  UPDATE public.profiles
  SET
    starting_level = (v_placement->>'starting_level')::INT,
    updated_at = NOW()
  WHERE id = p_user_id;

  -- Return the placement result
  RETURN v_placement;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC Function: Explain a user's placement (for auditability)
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
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Get current placement
  SELECT * INTO v_placement
  FROM public.user_placements
  WHERE user_id = p_user_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'No placement found for this user');
  END IF;

  -- Get the attempt that produced this placement
  SELECT * INTO v_attempt
  FROM public.onboarding_attempts
  WHERE id = v_placement.attempt_id;

  -- Build question-by-question breakdown
  FOR v_question IN
    SELECT id, current_text, category, weight
    FROM public.onboarding_questions
    WHERE id = ANY(SELECT jsonb_object_keys(v_attempt.responses)::TEXT)
    ORDER BY category, id
  LOOP
    v_questions := v_questions || jsonb_build_object(
      'question_id', v_question.id,
      'question_text', v_question.current_text,
      'category', v_question.category,
      'weight', v_question.weight,
      'user_answer', v_attempt.responses->>v_question.id,
      'answer_label', (
        SELECT opt->>'label'
        FROM jsonb_array_elements(
          (SELECT current_options FROM public.onboarding_questions WHERE id = v_question.id)
        ) AS opt
        WHERE opt->>'key' = v_attempt.responses->>v_question.id
      ),
      'answer_value', (
        SELECT (opt->>'value')::NUMERIC
        FROM jsonb_array_elements(
          (SELECT current_options FROM public.onboarding_questions WHERE id = v_question.id)
        ) AS opt
        WHERE opt->>'key' = v_attempt.responses->>v_question.id
      )
    );
  END LOOP;

  RETURN jsonb_build_object(
    'user_id', p_user_id,
    'starting_level', v_placement.starting_level,
    'algorithm_version', v_placement.algorithm_version,
    'calculated_at', v_placement.calculated_at,
    'score_breakdown', v_placement.score_breakdown,
    'questions', v_questions
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- RPC Function: Get active onboarding questions (for frontend)
CREATE OR REPLACE FUNCTION public.get_onboarding_questions()
RETURNS JSONB AS $$
BEGIN
  RETURN jsonb_agg(
    jsonb_build_object(
      'id', id,
      'category', category,
      'text', current_text,
      'options', current_options,
      'weight', weight
    ) ORDER BY category, id
  )
  FROM public.onboarding_questions
  WHERE active = TRUE;
END;
$$ LANGUAGE plpgsql STABLE;

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION public.retake_onboarding(UUID, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.explain_placement(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_onboarding_questions() TO authenticated;-- Migration: Seed Initial Onboarding Questions and Algorithm
-- Date: 2026-01-14
-- Description: Seeds the current onboarding questions and activates algorithm v1

-- Insert initial algorithm version
INSERT INTO public.scoring_algorithms (version, name, description, active)
VALUES (
  1,
  'simple_sum_v1',
  'Sum of answer values with thresholds at 40% and 70%',
  TRUE
)
ON CONFLICT (version) DO NOTHING;

-- Insert current onboarding questions
INSERT INTO public.onboarding_questions (id, category, current_text, current_options, weight, active)
VALUES
  (
    'vision_clarity',
    'readiness',
    'Do you have a clear vision for the people your housing program will serve?',
    '[
      {"key": "not_yet", "label": "Not yet", "value": 0},
      {"key": "somewhat_clear", "label": "Somewhat clear", "value": 1},
      {"key": "very_clear", "label": "Very clear", "value": 2}
    ]'::JSONB,
    1.0,
    TRUE
  ),
  (
    'property_status',
    'readiness',
    'Have you identified a property or location for your program?',
    '[
      {"key": "no", "label": "No", "value": 0},
      {"key": "looking", "label": "Looking at options", "value": 1},
      {"key": "secured", "label": "Yes, secured", "value": 2}
    ]'::JSONB,
    1.0,
    TRUE
  ),
  (
    'compliance_understanding',
    'readiness',
    'Do you understand the licensing or compliance requirements in your area?',
    '[
      {"key": "not_at_all", "label": "Not at all", "value": 0},
      {"key": "basic", "label": "Basic understanding", "value": 1},
      {"key": "fully", "label": "Fully understand", "value": 2}
    ]'::JSONB,
    1.0,
    TRUE
  ),
  (
    'operational_docs',
    'execution',
    'Have you created intake, house rules, or operational documents?',
    '[
      {"key": "no", "label": "No", "value": 0},
      {"key": "drafting", "label": "Started drafting", "value": 1},
      {"key": "completed", "label": "Completed", "value": 2}
    ]'::JSONB,
    1.0,
    TRUE
  ),
  (
    'management_experience',
    'experience',
    'Do you have experience managing residents or staff?',
    '[
      {"key": "none", "label": "No experience", "value": 0},
      {"key": "some", "label": "Some experience", "value": 1},
      {"key": "significant", "label": "Significant experience", "value": 2}
    ]'::JSONB,
    1.0,
    TRUE
  )
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  current_text = EXCLUDED.current_text,
  current_options = EXCLUDED.current_options,
  weight = EXCLUDED.weight,
  active = EXCLUDED.active,
  updated_at = NOW();

-- Optional: Backfill existing users who have completed onboarding
-- This preserves their current starting_level without responses
DO $$
DECLARE
  v_user RECORD;
  v_attempt_id UUID;
BEGIN
  -- Only backfill users who have completed onboarding and have a starting_level
  FOR v_user IN
    SELECT id, starting_level, onboarding_completed_at
    FROM public.profiles
    WHERE onboarding_completed = TRUE
      AND starting_level IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM public.onboarding_attempts WHERE user_id = profiles.id
      )
  LOOP
    -- Create a placeholder attempt with no responses
    INSERT INTO public.onboarding_attempts (
      user_id,
      responses,
      algorithm_version,
      completed_at
    )
    VALUES (
      v_user.id,
      '{}'::JSONB,  -- No historical responses available
      1,  -- Algorithm v1
      COALESCE(v_user.onboarding_completed_at, NOW())
    )
    RETURNING id INTO v_attempt_id;

    -- Create placement record preserving their existing starting_level
    INSERT INTO public.user_placements (
      user_id,
      attempt_id,
      starting_level,
      algorithm_version,
      score_breakdown,
      calculated_at
    )
    VALUES (
      v_user.id,
      v_attempt_id,
      v_user.starting_level,
      1,
      jsonb_build_object(
        'note', 'Backfilled from legacy system',
        'starting_level', v_user.starting_level,
        'legacy', true
      ),
      COALESCE(v_user.onboarding_completed_at, NOW())
    )
    ON CONFLICT (user_id) DO NOTHING;
  END LOOP;
END $$;