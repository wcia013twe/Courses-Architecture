-- =====================================================
-- Add Terms Acceptance Fields to Profiles
-- =====================================================
-- Purpose: Track user consent and SSO auto-creation for compliance
-- Date: 2026-01-26
-- =====================================================

-- Add new columns to profiles table
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS auto_created_via_sso BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS privacy_accepted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS email TEXT;

-- Add index for email lookups (used by Cloudflare auth edge function)
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- Update existing profiles to have non-SSO creation status
UPDATE public.profiles
SET auto_created_via_sso = false
WHERE auto_created_via_sso IS NULL;

-- Make auto_created_via_sso non-null
ALTER TABLE public.profiles
  ALTER COLUMN auto_created_via_sso SET DEFAULT false,
  ALTER COLUMN auto_created_via_sso SET NOT NULL;

-- Add comment for documentation
COMMENT ON COLUMN public.profiles.auto_created_via_sso IS 'True if profile was auto-created via Cloudflare SSO authentication';
COMMENT ON COLUMN public.profiles.terms_accepted_at IS 'Timestamp when user accepted Terms of Service';
COMMENT ON COLUMN public.profiles.privacy_accepted_at IS 'Timestamp when user accepted Privacy Policy';
COMMENT ON COLUMN public.profiles.email IS 'User email address (for SSO users who dont have auth.users entry)';
