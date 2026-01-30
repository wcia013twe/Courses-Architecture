-- Migration: Seed Initial Onboarding Questions and Algorithm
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