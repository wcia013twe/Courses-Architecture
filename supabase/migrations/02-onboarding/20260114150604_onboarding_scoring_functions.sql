-- Migration: Onboarding Scoring Functions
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
GRANT EXECUTE ON FUNCTION public.get_onboarding_questions() TO authenticated;