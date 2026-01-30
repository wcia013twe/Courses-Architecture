# CRITICAL FIXES REQUIRED - Production Blocker

**Status:** ❌ **DO NOT DEPLOY TO PRODUCTION**

**Date:** 2026-01-26
**Estimated Fix Time:** 4-6 hours

---

## Critical Issues Summary

7 CRITICAL issues found that will cause runtime failures in production.

---

## Issue #1: Missing `profiles.is_admin` Column

**Files Affected:**
- `09-community-features/functions.sql` (5 locations)
- `02-onboarding/20260114150604_onboarding_scoring_functions.sql` (1 location)

**Error:**
```
ERROR: column "is_admin" does not exist
```

**Fix:**
```sql
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_profiles_is_admin
  ON public.profiles(is_admin) WHERE is_admin = TRUE;
```

---

## Issue #2: Missing `profiles.onboarding_completed_at` Column

**Files Affected:**
- `02-onboarding/20260114150807_onboarding_scoring_seed.sql`

**Error:**
```
ERROR: column "onboarding_completed_at" does not exist
```

**Fix:**
```sql
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMPTZ;
```

---

## Issue #3: Missing `profiles.role` Column

**Files Affected:**
- `02-onboarding/20260114150604_onboarding_scoring_functions.sql:186`

**Error:**
```
ERROR: column "role" does not exist
```

**Fix (Option 1 - Recommended):**
```sql
-- Change line 186 in function explain_placement():
-- FROM: SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
-- TO:
SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = TRUE
```

**Fix (Option 2):**
```sql
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'member'
  CHECK (role IN ('member', 'admin', 'moderator'));
```

---

## Issue #4: Invalid Column `user_task_progress.proof_url`

**Files Affected:**
- `05-admin-system/setup.sql:106`

**Error:**
```
ERROR: column "proof_url" does not exist
```

**Table has:** `proof_file_url`
**Function selects:** `proof_url`

**Fix (Recommended):**
```sql
-- In get_admin_submissions() function, change:
-- FROM:
  proof_url TEXT,
  ...
  utp.proof_url,

-- TO:
  proof_file_url TEXT,
  ...
  utp.proof_file_url,
```

---

## Issue #5: Duplicate Index Definitions

**Files Affected:**
- `01-core-schema/setup.sql`
- `10-performance/setup.sql`

**Error:**
```
ERROR: relation "idx_lesson_progress_user_level" already exists
```

**Duplicate Indexes:**
- `idx_lesson_progress_user_level`
- `idx_task_progress_user_level`
- `idx_badges_user` / `idx_user_badges_user_id`
- `idx_points_ledger_user` / `idx_points_ledger_user_id`

**Fix:**
```sql
-- Ensure ALL index creations in 10-performance/setup.sql use IF NOT EXISTS
-- OR remove duplicate definitions entirely
```

---

## Issue #6: Wrong Foreign Key Reference

**Files Affected:**
- `02-onboarding/20260114150505_onboarding_scoring_schema.sql:28, 54, 77`

**Current:**
```sql
user_id UUID REFERENCES auth.users NOT NULL,
```

**Should Be:**
```sql
user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
```

**Tables Affected:**
- `onboarding_attempts`
- `user_placements`
- `placement_history`

**Fix:**
```sql
-- In 02-onboarding/20260114150505_onboarding_scoring_schema.sql
-- Change all three references from auth.users to public.profiles(id)
```

---

## Issue #7: Fragile Admin RLS Policy

**Files Affected:**
- `05-admin-system/setup.sql:49-56`

**Current:**
```sql
CREATE POLICY "Admins can view admin list"
  ON admin_users FOR SELECT
  USING (user_id = auth.uid());
```

**Problem:**
Policy can't bootstrap first admin user if user_id is NULL.

**Fix:**
```sql
-- The function is_user_admin() already exists (line 87)
-- Update policy to use it:

DROP POLICY IF EXISTS "Admins can view admin list" ON admin_users;
CREATE POLICY "Admins can view admin list"
  ON admin_users FOR SELECT
  USING (
    EXISTS(SELECT 1 FROM admin_users WHERE user_id = auth.uid())
    OR
    -- Allow viewing own record during creation
    user_id = auth.uid()
  );
```

---

## Quick Fix Migration

Create file: `supabase/migrations/00-critical-hotfixes/20260126_fix_critical_issues.sql`

```sql
-- =====================================================
-- CRITICAL HOTFIXES - Production Blockers
-- =====================================================
-- Date: 2026-01-26
-- Issues: #1-7 from CODE_REVIEW_REPORT.md
-- =====================================================

-- Issue #1 & #2: Add missing profile columns
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_profiles_is_admin
  ON public.profiles(is_admin) WHERE is_admin = TRUE;

-- Issue #3: Fix explain_placement function
CREATE OR REPLACE FUNCTION public.explain_placement(p_user_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_placement RECORD;
  v_attempt RECORD;
  v_questions JSONB := '[]'::JSONB;
  v_question RECORD;
BEGIN
  -- Allow users to see their own placement or admins to see any
  IF p_user_id != auth.uid() AND NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = TRUE  -- FIXED
  ) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- ... rest of function unchanged ...
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Issue #4: Fix get_admin_submissions function
-- (Full function recreated with proof_url -> proof_file_url)
-- See full fix in CODE_REVIEW_REPORT.md

-- Issue #6: Fix foreign keys in onboarding tables
-- WARNING: This requires recreating tables if data exists
-- Test in staging first!

-- Issue #7: Improve admin RLS policy
DROP POLICY IF EXISTS "Admins can view admin list" ON admin_users;
CREATE POLICY "Admins can view admin list"
  ON admin_users FOR SELECT
  USING (
    EXISTS(SELECT 1 FROM admin_users WHERE user_id = auth.uid())
  );
```

---

## Testing Checklist

After applying fixes:

- [ ] Create test user account
- [ ] Test onboarding flow with placement
- [ ] Test lesson completion with points
- [ ] Test task submission
- [ ] Create admin user and test admin panel
- [ ] Test community thread creation
- [ ] Test comment creation
- [ ] Verify all RPC functions execute without errors
- [ ] Check for duplicate indexes: `SELECT * FROM pg_indexes WHERE schemaname = 'public' ORDER BY tablename, indexname;`
- [ ] Verify RLS policies: Run queries as different user types

---

## Deployment Order

1. **Stop accepting new users** (maintenance mode)
2. Apply hotfix migration in staging
3. Run integration tests
4. Apply to production during off-hours
5. Verify all functions work
6. Resume normal operations

---

**DO NOT PROCEED TO PRODUCTION UNTIL ALL 7 ISSUES ARE RESOLVED**
