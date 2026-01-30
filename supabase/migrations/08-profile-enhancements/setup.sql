-- =====================================================
-- Profile Enhancements
-- Consolidated from:
--   - 11-profile-bio/20260124000002 (bio field)
--   - 11-profile-bio/20260124000003 (social links)
-- =====================================================
-- This migration adds bio and social link fields
-- to the profiles table for enhanced user profiles.
-- =====================================================
-- NOTE: These columns are already defined in
-- 01-core-schema/setup.sql if you're running a fresh
-- install. This migration ensures they exist if you're
-- upgrading from an older schema.
-- =====================================================

-- =====================================================
-- 1. ADD BIO FIELD
-- =====================================================

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS bio TEXT;

COMMENT ON COLUMN public.profiles.bio IS
  'User biography/about me section';

-- =====================================================
-- 2. ADD SOCIAL LINK FIELDS
-- =====================================================

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
ADD COLUMN IF NOT EXISTS twitter_url TEXT,
ADD COLUMN IF NOT EXISTS facebook_url TEXT,
ADD COLUMN IF NOT EXISTS github_url TEXT,
ADD COLUMN IF NOT EXISTS website_url TEXT,
ADD COLUMN IF NOT EXISTS email_contact TEXT;

-- Add comments
COMMENT ON COLUMN public.profiles.linkedin_url IS 'LinkedIn profile URL';
COMMENT ON COLUMN public.profiles.twitter_url IS 'Twitter/X profile URL';
COMMENT ON COLUMN public.profiles.facebook_url IS 'Facebook profile URL';
COMMENT ON COLUMN public.profiles.github_url IS 'GitHub profile URL';
COMMENT ON COLUMN public.profiles.website_url IS 'Personal website URL';
COMMENT ON COLUMN public.profiles.email_contact IS 'Contact email address';

-- =====================================================
-- Migration Complete
-- =====================================================
