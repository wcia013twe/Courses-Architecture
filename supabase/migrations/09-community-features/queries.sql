-- =====================================================
-- Community Features Verification Queries
-- =====================================================

-- Check tables were created
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('community_threads', 'thread_comments', 'thread_reactions')
ORDER BY table_name;

-- Verify indexes
SELECT indexname, tablename
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('community_threads', 'thread_comments', 'thread_reactions')
ORDER BY tablename, indexname;

-- Verify RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('community_threads', 'thread_comments', 'thread_reactions')
ORDER BY tablename;

-- Check RLS policies
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('community_threads', 'thread_comments', 'thread_reactions')
ORDER BY tablename, policyname;

-- Check functions exist
SELECT routine_name
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name LIKE '%community%' OR routine_name LIKE '%thread%' OR routine_name LIKE '%announcement%'
ORDER BY routine_name;

-- Check triggers
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers
WHERE event_object_schema = 'public'
  AND event_object_table IN ('community_threads', 'thread_comments', 'thread_reactions')
ORDER BY event_object_table, trigger_name;
