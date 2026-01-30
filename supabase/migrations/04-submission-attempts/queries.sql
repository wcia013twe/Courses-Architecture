-- =====================================================
-- Submission Attempts Verification Queries
-- =====================================================

-- Check that columns were added
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'user_task_progress'
  AND column_name IN ('attempt_number', 'allowed_attempts', 'submission_history')
ORDER BY column_name;

-- Verify indexes
SELECT indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'user_task_progress'
  AND indexname LIKE '%attempt%'
ORDER BY indexname;

-- Check functions exist
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'submit_task_for_review',
    'get_submission_history'
  )
ORDER BY routine_name;

-- Verify prerequisites (should all return true)
SELECT
  EXISTS(
    SELECT FROM pg_tables
    WHERE schemaname = 'public' AND tablename = 'user_task_progress'
  ) AS "user_task_progress exists",
  EXISTS(
    SELECT FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'user_task_progress'
      AND column_name = 'status'
  ) AS "status column exists",
  EXISTS(
    SELECT FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'user_task_progress'
      AND column_name = 'attempt_number'
  ) AS "attempt_number column exists";
