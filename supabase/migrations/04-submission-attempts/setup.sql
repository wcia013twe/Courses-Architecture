-- =====================================================
-- Submission Attempts System (Canvas-style)
-- Consolidated from:
--   - 06-submission-attempts/20260123000000
-- =====================================================
-- This migration adds Canvas-style submission attempt
-- tracking to user_task_progress, allowing users to
-- resubmit tasks and see their submission history.
-- =====================================================
-- IMPORTANT: This migration extends user_task_progress
-- table created in 01-core-schema/setup.sql
-- =====================================================

-- =====================================================
-- 1. ADD ATTEMPT TRACKING COLUMNS
-- =====================================================

ALTER TABLE public.user_task_progress
  ADD COLUMN IF NOT EXISTS attempt_number INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS allowed_attempts INTEGER DEFAULT -1, -- -1 = unlimited
  ADD COLUMN IF NOT EXISTS submission_history JSONB DEFAULT '[]'::jsonb;

-- =====================================================
-- 2. CREATE INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_task_progress_attempts
  ON public.user_task_progress(user_id, task_id, attempt_number);

-- =====================================================
-- 3. UPDATE SUBMIT_TASK_FOR_REVIEW FUNCTION
-- =====================================================
-- This function replaces the basic version from 01-core-schema
-- with attempt tracking logic

CREATE OR REPLACE FUNCTION submit_task_for_review(
  p_user_id UUID,
  p_task_id TEXT,
  p_level_id INTEGER,
  p_proof_text TEXT DEFAULT NULL,
  p_proof_file_url TEXT DEFAULT NULL
) RETURNS jsonb AS $$
DECLARE
  v_current_attempt INTEGER;
  v_allowed_attempts INTEGER;
  v_new_attempt JSONB;
BEGIN
  -- Get current attempt info
  SELECT attempt_number, allowed_attempts
  INTO v_current_attempt, v_allowed_attempts
  FROM public.user_task_progress
  WHERE user_id = p_user_id AND task_id = p_task_id;

  -- If no record exists, this is attempt #1
  IF v_current_attempt IS NULL THEN
    v_current_attempt := 1;
    v_allowed_attempts := -1; -- unlimited by default
  ELSE
    -- Check if more attempts allowed
    IF v_allowed_attempts > 0 AND v_current_attempt >= v_allowed_attempts THEN
      RETURN jsonb_build_object(
        'success', false,
        'error', 'max_attempts_reached',
        'message', 'You have reached the maximum number of attempts for this task'
      );
    END IF;

    -- Increment attempt for resubmission
    v_current_attempt := v_current_attempt + 1;
  END IF;

  -- Build submission record
  v_new_attempt := jsonb_build_object(
    'attempt', v_current_attempt,
    'submitted_at', NOW(),
    'proof_text', p_proof_text,
    'proof_file_url', p_proof_file_url,
    'status', 'submitted'
  );

  -- Insert or update task progress
  INSERT INTO public.user_task_progress (
    user_id, task_id, level_id,
    status, submitted_at,
    proof_text, proof_file_url,
    attempt_number, allowed_attempts,
    submission_history
  )
  VALUES (
    p_user_id, p_task_id, p_level_id,
    'submitted', NOW(),
    p_proof_text, p_proof_file_url,
    v_current_attempt, v_allowed_attempts,
    jsonb_build_array(v_new_attempt)
  )
  ON CONFLICT (user_id, task_id)
  DO UPDATE SET
    status = 'submitted',
    submitted_at = NOW(),
    proof_text = p_proof_text,
    proof_file_url = p_proof_file_url,
    attempt_number = v_current_attempt,
    submission_history = public.user_task_progress.submission_history || v_new_attempt,
    updated_at = NOW();

  RETURN jsonb_build_object(
    'success', true,
    'status', 'submitted',
    'attempt_number', v_current_attempt
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION submit_task_for_review TO authenticated;

-- =====================================================
-- 4. ADD GET_SUBMISSION_HISTORY FUNCTION
-- =====================================================

CREATE OR REPLACE FUNCTION get_submission_history(
  p_user_id UUID,
  p_task_id TEXT
) RETURNS jsonb AS $$
DECLARE
  v_history JSONB;
  v_attempt_number INTEGER;
  v_allowed_attempts INTEGER;
  v_status TEXT;
BEGIN
  SELECT
    submission_history,
    attempt_number,
    allowed_attempts,
    status
  INTO v_history, v_attempt_number, v_allowed_attempts, v_status
  FROM public.user_task_progress
  WHERE user_id = p_user_id AND task_id = p_task_id;

  -- No submissions yet
  IF v_history IS NULL THEN
    RETURN jsonb_build_object(
      'success', true,
      'has_submissions', false,
      'attempts', '[]'::jsonb,
      'current_attempt', 0,
      'allowed_attempts', -1,
      'can_resubmit', true
    );
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'has_submissions', true,
    'attempts', v_history,
    'current_attempt', v_attempt_number,
    'allowed_attempts', v_allowed_attempts,
    'current_status', v_status,
    'can_resubmit', (
      v_allowed_attempts = -1 OR
      v_attempt_number < v_allowed_attempts
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_submission_history TO authenticated;

-- =====================================================
-- 5. COMMENTS
-- =====================================================

COMMENT ON COLUMN public.user_task_progress.attempt_number IS
  'Current attempt number (1-indexed)';

COMMENT ON COLUMN public.user_task_progress.allowed_attempts IS
  'Maximum attempts allowed (-1 = unlimited)';

COMMENT ON COLUMN public.user_task_progress.submission_history IS
  'Array of all submission attempts with timestamps and proof';

-- =====================================================
-- Migration Complete
-- =====================================================
