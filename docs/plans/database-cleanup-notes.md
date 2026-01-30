# Database Cleanup Notes

## Onboarding Questions Migration

As of 2026-01-20, onboarding questions are now stored as static data in the codebase.

### What can be cleaned up (optional):

1. **RPC Function: `get_onboarding_questions`**
   - Location: `supabase/migrations/20260114150604_onboarding_scoring_functions.sql`
   - Status: No longer called by frontend
   - Keep for now: May be useful for admin tools or future features

2. **Table: `onboarding_questions`**
   - Status: No longer read by frontend
   - Keep for now: Historical data, may be useful for A/B testing future

3. **Migration: `20260115_fix_get_onboarding_questions.sql`**
   - Status: Obsolete (function no longer called)
   - Keep for now: No harm in keeping

### What must be kept:

- ✅ `onboarding_attempts` table (stores user responses)
- ✅ `user_placements` table (stores placement results)
- ✅ `retake_onboarding` RPC (calculates placement)
- ✅ `calculate_placement` RPC (scoring algorithm)
- ✅ `explain_placement` RPC (shows placement breakdown)

### Recommendation:

**DO NOT DELETE** database objects yet. Keep them for:
- Backward compatibility
- Future admin tools that may want to manage questions via UI
- A/B testing different question sets
- Historical data analysis

If you want to clean up in the future, ensure no other services/admin tools depend on these.
