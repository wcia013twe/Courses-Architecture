# Supabase Migrations

**Last Updated:** 2026-01-26
**Migration Version:** 3.0 (Production Ready + Critical Fixes)
**Status:** Production Ready

This directory contains all database migrations for the THH platform in a clean, consolidated structure.

---

## Quick Start

For a fresh database, run migrations in this order:

```bash
00-critical-hotfixes/20260126_fix_critical_issues.sql  # MUST RUN FIRST
01-core-schema/setup.sql
02-onboarding/*.sql (4 files in sequence)
03-journal-entries/setup.sql
04-submission-attempts/setup.sql
04-terms-acceptance/add_terms_acceptance_fields.sql
05-admin-system/setup.sql
06-avatars-storage/setup.sql
07-activity-calendar/setup.sql
08-profile-enhancements/setup.sql
09-community-features/setup.sql + functions.sql
10-performance/setup.sql
```

**IMPORTANT:** Always run the critical hotfixes migration (00) first. It fixes production blockers including missing columns, function signature issues, and RLS policies.

See detailed execution steps below.

---

## Migration Structure

Each migration folder contains:
- **`setup.sql`** - All DDL/DML operations (CREATE, ALTER, INSERT, etc.)
- **`queries.sql`** - Verification queries to check migration success (SELECT-only)

Some folders may also contain additional files (e.g., `functions.sql` for large RPC function sets).

---

## Migration Overview

| Folder | Purpose | Tables Created | Functions Created |
|--------|---------|----------------|-------------------|
| 00-critical-hotfixes | **MUST RUN FIRST** - Production blockers | Adds columns: profiles.is_admin, profiles.onboarding_completed_at | Fixes: explain_placement, get_admin_submissions |
| 01-core-schema | Core tables, progress tracking, RPC functions | profiles, user_lesson_progress, user_task_progress, user_badges, points_ledger, levels | complete_lesson_with_points, complete_task_with_points, submit_task_for_review, check_and_award_level_completion, get_cohort_leaderboard |
| 02-onboarding | Onboarding assessment and placement | onboarding_questions, onboarding_attempts, user_placements, placement_history, scoring_algorithms | calculate_placement, retake_onboarding, get_user_placement |
| 03-journal-entries | Journal entries for reflections | user_journal_entries | - |
| 04-submission-attempts | Canvas-style submission tracking | (extends user_task_progress) | get_submission_history (updates submit_task_for_review) |
| 04-terms-acceptance | Terms and privacy acceptance tracking | (extends profiles) | - |
| 05-admin-system | Admin authorization and review | admin_users, submission_comments | is_user_admin, get_submission_comments |
| 06-avatars-storage | Avatar file storage | avatars bucket | - |
| 07-activity-calendar | Activity visualization | - | get_user_activity_calendar |
| 08-profile-enhancements | Bio and social links | (extends profiles) | - |
| 09-community-features | Community discussions | community_threads, thread_comments, thread_reactions | get_community_threads, get_announcements, create_thread, etc. |
| 10-performance | Performance optimization | - | get_dashboard_data, get_user_ranking |

---

## Detailed Execution Steps

### Method 1: Supabase CLI (Recommended)

The easiest way to apply all migrations:

```bash
# From the project root
supabase db push
```

This will automatically detect and apply all unapplied migrations in order, including the critical hotfix.

### Method 2: Supabase Dashboard

1. Go to Supabase Dashboard → SQL Editor
2. Run each migration in order:

```sql
-- 0. CRITICAL HOTFIXES - MUST RUN FIRST
-- Copy/paste contents of 00-critical-hotfixes/20260126_fix_critical_issues.sql
-- Run

-- 1. Core Schema
-- Copy/paste contents of 01-core-schema/setup.sql
-- Run
-- Verify with 01-core-schema/queries.sql

-- 2. Onboarding (4 files in sequence)
-- Copy/paste 02-onboarding/20260114150505_onboarding_scoring_schema.sql
-- Run
-- Copy/paste 02-onboarding/20260114150604_onboarding_scoring_functions.sql
-- Run
-- Copy/paste 02-onboarding/20260114150807_onboarding_scoring_seed.sql
-- Run
-- Copy/paste 02-onboarding/20260115_fix_get_onboarding_questions.sql
-- Run

-- 3. Journal Entries
-- Copy/paste 03-journal-entries/setup.sql
-- Run

-- 4. Submission Attempts
-- Copy/paste 04-submission-attempts/setup.sql
-- Run

-- 4b. Terms Acceptance
-- Copy/paste 04-terms-acceptance/add_terms_acceptance_fields.sql
-- Run

-- 5. Admin System
-- Copy/paste 05-admin-system/setup.sql
-- Run

-- 6. Avatars Storage
-- Copy/paste 06-avatars-storage/setup.sql
-- Run

-- 7. Activity Calendar
-- Copy/paste 07-activity-calendar/setup.sql
-- Run

-- 8. Profile Enhancements
-- Copy/paste 08-profile-enhancements/setup.sql
-- Run

-- 9. Community Features (2 files)
-- Copy/paste 09-community-features/setup.sql
-- Run
-- Copy/paste 09-community-features/functions.sql
-- Run

-- 10. Performance
-- Copy/paste 10-performance/setup.sql
-- Run
```

### Method 3: psql CLI

```bash
psql "your-database-url"

-- CRITICAL: Run this first
\i 00-critical-hotfixes/20260126_fix_critical_issues.sql

-- Then continue with the rest
\i 01-core-schema/setup.sql
\i 02-onboarding/20260114150505_onboarding_scoring_schema.sql
\i 02-onboarding/20260114150604_onboarding_scoring_functions.sql
\i 02-onboarding/20260114150807_onboarding_scoring_seed.sql
\i 02-onboarding/20260115_fix_get_onboarding_questions.sql
\i 03-journal-entries/setup.sql
\i 04-submission-attempts/setup.sql
\i 04-terms-acceptance/add_terms_acceptance_fields.sql
\i 05-admin-system/setup.sql
\i 06-avatars-storage/setup.sql
\i 07-activity-calendar/setup.sql
\i 08-profile-enhancements/setup.sql
\i 09-community-features/setup.sql
\i 09-community-features/functions.sql
\i 10-performance/setup.sql
```

---

## Post-Migration Steps

### 1. Add First Admin User

After running `05-admin-system/setup.sql`:

```sql
INSERT INTO admin_users (user_id, email, created_by)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'your-admin@email.com'),
  'your-admin@email.com',
  (SELECT id FROM auth.users WHERE email = 'your-admin@email.com')
);
```

### 2. Verify Avatar Storage Bucket

The `avatars` bucket is created via SQL, but verify in Supabase Dashboard → Storage:
- Bucket should exist and be public
- Optional: Configure file size limit (5 MB) and MIME types (image/jpeg, image/png, image/gif, image/webp)

---

## Dependency Map

```
auth.users (Supabase built-in)
  ↓
01-core-schema (profiles, progress tables, levels, RPC functions)
  ├─→ 02-onboarding (independent - references auth.users)
  ├─→ 03-journal-entries (references profiles)
  ├─→ 04-submission-attempts (extends user_task_progress)
  │   └─→ 05-admin-system (references user_task_progress)
  ├─→ 06-avatars-storage (storage bucket + policies)
  ├─→ 07-activity-calendar (uses points_ledger)
  ├─→ 08-profile-enhancements (extends profiles)
  ├─→ 09-community-features (references profiles)
  └─→ 10-performance (adds indexes to tables from 01)
```

---

## Verification

After running all migrations:

```sql
-- Check table count
SELECT COUNT(*) FROM information_schema.tables
WHERE table_schema = 'public';
-- Expected: 15-20 tables

-- Check function count
SELECT COUNT(*) FROM information_schema.routines
WHERE routine_schema = 'public';
-- Expected: 20-25 functions

-- Check RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
-- All tables should have rowsecurity = true

-- Run verification queries
\i 01-core-schema/queries.sql
\i 03-journal-entries/queries.sql
\i 04-submission-attempts/queries.sql
\i 05-admin-system/queries.sql
\i 06-avatars-storage/queries.sql
\i 07-activity-calendar/queries.sql
\i 08-profile-enhancements/queries.sql
\i 09-community-features/queries.sql
\i 10-performance/queries.sql
```

---

## Key Features

### Idempotent Points System
- Completing a lesson twice does NOT award double points
- Unique constraints prevent duplicate awards
- Safe to retry failed operations

### Server-Side Security
- All points calculations happen in PostgreSQL RPC functions
- Prevents client-side manipulation
- Points ledger provides complete audit trail

### Row Level Security (RLS)
- Users can only access their own data
- Admin functions check authorization via admin_users table
- Public data (threads, levels) accessible to all

### Race Condition Protection
- Unique constraints on (user_id, lesson_id) and (user_id, task_id)
- ON CONFLICT clauses handle concurrent requests
- No duplicate point awards even under load

---

## Points System

| Action | Points | Notes |
|--------|--------|-------|
| Complete Lesson | 50 | Idempotent - only awarded once per lesson |
| Complete Task | 100 | Idempotent - only awarded once per task |
| Level Completion Bonus | 250 | One-time bonus + badge when all lessons/tasks done |
| Badge Earned | 0 | Badge awarded, no additional points |

All points logged in `points_ledger` for audit trail.

---

## Common Issues

### Issue: "relation already exists"
**Cause:** Migration already run or partial run
**Solution:** Use `CREATE TABLE IF NOT EXISTS` (already included in all migrations)

### Issue: "column does not exist"
**Cause:** Migrations run out of order
**Solution:** Check dependency map, run missing migrations in correct order

### Issue: "function signature mismatch"
**Cause:** Function redefined with different parameters
**Solution:** Use `CREATE OR REPLACE FUNCTION` (already included)

### Issue: RLS policy denies access
**Cause:** RLS enabled but policies not matching use case
**Solution:** Verify `auth.uid()` is set correctly, review policies in setup.sql

### Issue: Duplicate key violation on idempotent operation
**Cause:** Normal behavior - operation already completed
**Solution:** This is expected! The operation was successful on first run.

---

## Rollback

⚠️ **Warning:** These migrations do not include automatic rollback scripts.

To rollback:
1. **Backup first** - Always backup before migrations
2. **Manual rollback** - Use `DROP TABLE`, `DROP FUNCTION`, `ALTER TABLE DROP COLUMN` as needed
3. **Test in staging** - Always test migrations in staging environment first

---

## Development Workflow

When adding new migrations:

1. Create new folder: `11-your-feature/`
2. Add `setup.sql` (all DDL/DML)
3. Add `queries.sql` (verification)
4. Update this README with:
   - Migration overview table
   - Dependency map
   - Post-migration steps (if any)
5. Test in local Supabase instance
6. Update `MIGRATION_CHANGELOG.md`

---

## Migration History

See `MIGRATION_CHANGELOG.md` for full consolidation history and changes from previous migration structure.

---

## Resources

- [Supabase Migrations Docs](https://supabase.com/docs/guides/database/migrations)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [RLS Best Practices](https://supabase.com/docs/guides/auth/row-level-security)
- Project root `CLAUDE.md` for development guidance

---

**For questions or issues, consult the development team or check `AUDIT_REPORT.md` for detailed migration analysis.**
