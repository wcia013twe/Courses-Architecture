-- Migration: Fix get_onboarding_questions RPC function
-- Date: 2026-01-15
-- Description: Fixes field name mismatches and handles empty result set

-- Drop and recreate the function with correct field names
CREATE OR REPLACE FUNCTION public.get_onboarding_questions()
RETURNS JSONB AS $$
DECLARE
  v_result JSONB;
BEGIN
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', id,
        'category', category,
        'current_text', current_text,        -- Fixed: was 'text'
        'current_options', current_options,  -- Fixed: was 'options'
        'weight', weight,
        'active', active                     -- Added: missing field
      ) ORDER BY category, id
    ),
    '[]'::JSONB  -- Return empty array instead of null if no questions
  ) INTO v_result
  FROM public.onboarding_questions
  WHERE active = TRUE;

  RETURN v_result;
END;
$$ LANGUAGE plpgsql STABLE;

-- Grant permissions remain the same
GRANT EXECUTE ON FUNCTION public.get_onboarding_questions() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_onboarding_questions() TO anon;
