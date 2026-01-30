-- =====================================================
-- Core Schema Verification Queries
-- Run these after setup.sql to verify the migration
-- =====================================================

-- Check that all tables were created
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'profiles',
    'user_lesson_progress',
    'user_task_progress',
    'user_badges',
    'points_ledger',
    'levels'
  )
ORDER BY table_name;

-- Verify levels data was inserted
SELECT id, name, total_lessons, total_tasks, sequence_order
FROM public.levels
ORDER BY sequence_order;

-- Check indexes exist
SELECT indexname, tablename
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN (
    'profiles',
    'user_lesson_progress',
    'user_task_progress',
    'user_badges',
    'points_ledger',
    'levels'
  )
ORDER BY tablename, indexname;

-- Verify RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'profiles',
    'user_lesson_progress',
    'user_task_progress',
    'user_badges',
    'points_ledger',
    'levels'
  )
ORDER BY tablename;

-- Check RPC functions exist
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'complete_lesson_with_points',
    'complete_task_with_points',
    'submit_task_for_review',
    'check_and_award_level_completion',
    'get_cohort_leaderboard',
    'handle_new_user',
    'update_updated_at_column'
  )
ORDER BY routine_name;

-- Verify constraints
SELECT
  conname AS constraint_name,
  conrelid::regclass AS table_name,
  pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conrelid IN (
  'public.profiles'::regclass,
  'public.user_lesson_progress'::regclass,
  'public.user_task_progress'::regclass,
  'public.user_badges'::regclass,
  'public.points_ledger'::regclass,
  'public.levels'::regclass
)
ORDER BY table_name, constraint_name;

-- Count total objects created
SELECT
  'Tables' AS object_type,
  COUNT(*) AS count
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'profiles', 'user_lesson_progress', 'user_task_progress',
    'user_badges', 'points_ledger', 'levels'
  )
UNION ALL
SELECT
  'Functions' AS object_type,
  COUNT(*) AS count
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'complete_lesson_with_points',
    'complete_task_with_points',
    'submit_task_for_review',
    'check_and_award_level_completion',
    'get_cohort_leaderboard',
    'handle_new_user',
    'update_updated_at_column'
  )
UNION ALL
SELECT
  'Indexes' AS object_type,
  COUNT(*) AS count
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN (
    'profiles', 'user_lesson_progress', 'user_task_progress',
    'user_badges', 'points_ledger', 'levels'
  );
