-- =====================================================
-- Admin System Verification Queries
-- =====================================================

-- Check tables were created
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('admin_users', 'submission_comments')
ORDER BY table_name;

-- Verify indexes
SELECT indexname, tablename
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('admin_users', 'submission_comments')
ORDER BY tablename, indexname;

-- Verify RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('admin_users', 'submission_comments')
ORDER BY tablename;

-- Check RLS policies
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('admin_users', 'submission_comments')
ORDER BY tablename, policyname;

-- Check functions exist
SELECT routine_name
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'is_user_admin',
    'get_admin_submissions',
    'get_submission_comments',
    'get_submission_comment_count'
  )
ORDER BY routine_name;

-- Check admin users (should be empty initially)
SELECT COUNT(*) AS admin_count FROM admin_users;

-- Verify table structure
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'admin_users'
ORDER BY ordinal_position;

SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'submission_comments'
ORDER BY ordinal_position;
