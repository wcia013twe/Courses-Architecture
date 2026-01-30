-- =====================================================
-- Avatar Storage Setup
-- Consolidated from:
--   - 01-initial-schema/20260105052037 (create bucket)
--   - 09-avatars-storage/20260124000000 (policies)
-- =====================================================
-- This migration sets up the avatars storage bucket
-- for user profile images.
-- =====================================================
-- IMPORTANT: The avatars bucket must be created manually
-- in Supabase Dashboard → Storage → Create bucket
--
-- Bucket settings:
-- - Name: avatars
-- - Public: Yes
-- - File size limit: 5 MB
-- - Allowed MIME types: image/jpeg, image/png, image/gif, image/webp
-- =====================================================

-- =====================================================
-- 1. CREATE AVATARS BUCKET
-- =====================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 2. RLS POLICIES FOR AVATAR STORAGE
-- =====================================================

-- Allow authenticated users to upload their own avatar
DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to update their own avatar
DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow everyone to view avatars (public bucket)
DROP POLICY IF EXISTS "Anyone can view avatars" ON storage.objects;
CREATE POLICY "Anyone can view avatars"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Allow users to delete their own avatar
DROP POLICY IF EXISTS "Users can delete own avatar" ON storage.objects;
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- =====================================================
-- Migration Complete
-- =====================================================
