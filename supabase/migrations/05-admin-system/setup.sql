-- =====================================================
-- Admin System
-- Consolidated from:
--   - 20260126000000_admin_system.sql
--   - 20260126000001_fix_admin_submissions_email_type.sql
-- =====================================================
-- This migration creates the admin authorization system
-- with submission review and comment functionality.
-- =====================================================

-- =====================================================
-- 1. CREATE ADMIN_USERS TABLE (authorization allowlist)
-- =====================================================

CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);

CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON admin_users(user_id);

-- =====================================================
-- 2. CREATE SUBMISSION_COMMENTS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS submission_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES user_task_progress(id) ON DELETE CASCADE,
  admin_user_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submission_comments_submission ON submission_comments(submission_id);
CREATE INDEX IF NOT EXISTS idx_submission_comments_created ON submission_comments(created_at DESC);

-- =====================================================
-- 3. ROW LEVEL SECURITY POLICIES
-- =====================================================

-- Admin Users Table RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view admin list" ON admin_users;
CREATE POLICY "Admins can view admin list"
  ON admin_users FOR SELECT
  USING (
    -- Check if current user's ID is in admin_users
    -- This avoids infinite recursion by checking user_id directly
    user_id = auth.uid()
  );

-- Submission Comments Table RLS
ALTER TABLE submission_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "View comments if owner or admin" ON submission_comments;
CREATE POLICY "View comments if owner or admin"
  ON submission_comments FOR SELECT
  USING (
    EXISTS(
      SELECT 1 FROM user_task_progress utp
      WHERE utp.id = submission_id
      AND (utp.user_id = auth.uid() OR EXISTS(SELECT 1 FROM admin_users WHERE email = auth.jwt()->>'email'))
    )
  );

DROP POLICY IF EXISTS "Admins can create comments" ON submission_comments;
CREATE POLICY "Admins can create comments"
  ON submission_comments FOR INSERT
  WITH CHECK (EXISTS(SELECT 1 FROM admin_users WHERE email = auth.jwt()->>'email'));

DROP POLICY IF EXISTS "Authors can update own comments" ON submission_comments;
CREATE POLICY "Authors can update own comments"
  ON submission_comments FOR UPDATE
  USING (admin_user_id = (SELECT id FROM admin_users WHERE email = auth.jwt()->>'email'));

-- =====================================================
-- 4. RPC FUNCTIONS
-- =====================================================

-- Check if user is admin
CREATE OR REPLACE FUNCTION is_user_admin(p_email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS(SELECT 1 FROM admin_users WHERE email = p_email);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION is_user_admin TO authenticated;

-- Get submissions with user info (for admin review queue)
-- NOTE: This function was already fixed in 00-critical-hotfixes migration
-- Skipping redefinition to avoid conflicts

-- Get submission comments with admin info
CREATE OR REPLACE FUNCTION get_submission_comments(p_submission_id UUID)
RETURNS TABLE(
  id UUID,
  comment_text TEXT,
  admin_name TEXT,
  admin_email TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    sc.id,
    sc.comment_text,
    p.full_name as admin_name,
    au.email as admin_email,
    sc.created_at,
    sc.updated_at
  FROM submission_comments sc
  JOIN admin_users au ON au.id = sc.admin_user_id
  LEFT JOIN profiles p ON p.id = au.user_id
  WHERE sc.submission_id = p_submission_id
  ORDER BY sc.created_at ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_submission_comments TO authenticated;

-- Helper function for comment counting
CREATE OR REPLACE FUNCTION get_submission_comment_count(p_submission_id UUID)
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM submission_comments
  WHERE submission_id = p_submission_id;

  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_submission_comment_count TO authenticated;

-- =====================================================
-- 5. TRIGGERS
-- =====================================================

CREATE OR REPLACE FUNCTION update_submission_comment_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_submission_comment_updated_at ON submission_comments;
CREATE TRIGGER trigger_update_submission_comment_updated_at
  BEFORE UPDATE ON submission_comments
  FOR EACH ROW
  EXECUTE FUNCTION update_submission_comment_updated_at();

-- =====================================================
-- 6. COMMENTS
-- =====================================================

COMMENT ON TABLE admin_users IS
  'Authorization allowlist for admin users - contains user IDs and emails of users with admin privileges';

COMMENT ON TABLE submission_comments IS
  'Comments and feedback from admins on task submissions';

-- =====================================================
-- Migration Complete
-- =====================================================
-- Manual step required after running this migration:
-- Add your first admin user with:
--
-- INSERT INTO admin_users (user_id, email, created_by)
-- VALUES (
--   (SELECT id FROM auth.users WHERE email = 'your-admin@email.com'),
--   'your-admin@email.com',
--   (SELECT id FROM auth.users WHERE email = 'your-admin@email.com')
-- );
-- =====================================================

-- users: wcia013twe@gmail.com, toni.t.wade@gmail.com sales@eandlneccessities.com