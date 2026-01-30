# Supabase Migrations

Database migrations for the Execute Shine Grow platform.

## Applying Migrations

### Option 1: Supabase Dashboard

1. Go to Supabase SQL Editor
2. Run migrations in chronological order (check timestamps)
3. Verify each migration succeeds (green checkmark)

### Option 2: Supabase CLI

```bash
# Login to Supabase
supabase login

# Link your project
supabase link --project-ref YOUR_PROJECT_REF

# Push all migrations
supabase db push
```

## Verifying Migrations

After applying migrations, verify in SQL Editor:

```sql
-- Check core tables exist
SELECT * FROM levels ORDER BY sequence_order;
SELECT COUNT(*) FROM user_lesson_progress;
SELECT COUNT(*) FROM user_task_progress;

-- Test RPC functions (replace with your user ID)
SELECT complete_lesson_with_points(
  'YOUR_USER_ID'::uuid,
  'lesson-1-1',
  1
);
```

## Key Database Objects

**Tables:**
- `levels` - Level metadata and completion requirements
- `user_lesson_progress` - Lesson completion tracking
- `user_task_progress` - Task completion tracking
- `user_badges` - Badge awards
- `points_ledger` - Audit trail for all points

**RPC Functions:**
- `complete_lesson_with_points` - Award lesson completion points
- `complete_task_with_points` - Award task completion points
- `submit_task_for_review` - Submit task for admin review
- `check_and_award_level_completion` - Check and award level completion bonus

## Troubleshooting

**Migration fails with "relation already exists":**
- Migrations use `IF NOT EXISTS` - safe to re-run
- If issues persist, check for schema drift

**RPC function not found:**
```sql
\df complete_lesson_with_points
```
If missing, re-run the specific migration file.

**Permission denied:**
- Ensure you're connected as database owner
- Check RLS policies are correctly configured

For more details, see `CLAUDE.md` documentation.
