-- =====================================================
-- Profile Enhancements Verification Queries
-- =====================================================

-- Check that new columns exist
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'profiles'
  AND column_name IN (
    'bio',
    'linkedin_url',
    'twitter_url',
    'facebook_url',
    'github_url',
    'website_url',
    'email_contact'
  )
ORDER BY column_name;

-- Verify all profiles columns
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'profiles'
ORDER BY ordinal_position;
