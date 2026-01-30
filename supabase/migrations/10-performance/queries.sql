-- =====================================================
-- Performance Optimizations Verification Queries
-- =====================================================

-- Check all performance indexes were created
SELECT tablename, indexname
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN (
    'user_lesson_progress',
    'user_task_progress',
    'user_badges',
    'profiles',
    'points_ledger'
  )
ORDER BY tablename, indexname;

-- Count indexes per table
SELECT
  tablename,
  COUNT(*) AS index_count
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN (
    'user_lesson_progress',
    'user_task_progress',
    'user_badges',
    'profiles',
    'points_ledger'
  )
GROUP BY tablename
ORDER BY tablename;

-- Check dashboard functions exist
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND (routine_name LIKE '%dashboard%' OR routine_name LIKE '%ranking%')
ORDER BY routine_name;

-- Verify get_dashboard_data function signature
SELECT
  p.proname AS function_name,
  pg_get_function_arguments(p.oid) AS arguments,
  pg_get_function_result(p.oid) AS return_type
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
  AND p.proname IN ('get_dashboard_data', 'get_user_ranking');
