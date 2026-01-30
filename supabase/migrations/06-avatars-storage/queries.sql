-- =====================================================
-- Avatar Storage Verification Queries
-- =====================================================

-- Check bucket exists
SELECT id, name, public
FROM storage.buckets
WHERE id = 'avatars';

-- Check storage policies
SELECT policyname, roles, cmd
FROM pg_policies
WHERE schemaname = 'storage' AND tablename = 'objects'
  AND policyname LIKE '%avatar%'
ORDER BY policyname;

-- Alternative: Check policies via storage schema
SELECT
  polname AS policy_name,
  polcmd AS command,
  polroles::regrole[] AS roles
FROM pg_policy
WHERE polrelid = 'storage.objects'::regclass
  AND polname LIKE '%avatar%'
ORDER BY polname;
