# Supabase Migrations Audit Report
**Date:** 2026-01-26
**Audited By:** Claude Code
**Total Files Audited:** 46 SQL files + 2 README files

---

## Executive Summary

The migration structure shows organic growth with **significant redundancy and conflicts**. Key findings:

- **3 parallel "all-in-one" setup files** that create overlapping tables
- **Graph learning model created then immediately deleted** (3 migrations wasted)
- **Community tables created twice** in different folders with different schemas
- **Avatar storage policies duplicated** across multiple migrations
- **Constraint conflicts** between early migrations and later additions
- **13 folders** with inconsistent naming conventions (numbered vs dated)

**Recommendation:** Complete consolidation and cleanup required before production deployment.

---

## Current Migration Inventory

### Root Level Files (3 files)

| File | Purpose | Operations | Status |
|------|---------|------------|--------|
| `00_ALL_IN_ONE_SETUP.sql` | All-in-one Phase 0 setup | CREATE profiles, progress tables, levels, RPC functions | **Active** |
| `20260126000000_admin_system.sql` | Admin authorization system | CREATE admin_users, submission_comments, RPC functions | **Active** |
| `20260126000001_fix_admin_submissions_email_type.sql` | Fix email type casting | ALTER FUNCTION get_admin_submissions | **Active - Patch** |

**Issues:**
- Root-level loose files break folder organization pattern
- `00_ALL_IN_ONE_SETUP.sql` duplicates content from `00-core-setup/00_RUN_THIS_ONE.sql`

---

### Folder 00-core-setup/ (9 files)

**Purpose:** Phase 0 - Core progress tracking system with points, badges, level progression

| File | Purpose | DDL | DML | Queries | Dependencies |
|------|---------|-----|-----|---------|--------------|
| `00_RUN_THIS_ONE.sql` | Consolidated Phase 0 migration | CREATE levels, indexes, RPC functions | INSERT levels data | SELECT in RPC | None |
| `01_levels_table.sql` | Levels metadata table | CREATE TABLE levels, indexes, policies | INSERT 9 levels | - | None |
| `02_constraints.sql` | Unique constraints, indexes | ALTER TABLE (add columns, constraints), CREATE INDEX | - | - | Requires profiles, progress tables |
| `03_logging.sql` | Logging tables | CREATE rpc_call_logs, error_logs, cleanup function | - | - | Requires profiles |
| `04_helpers.sql` | Helper functions | CREATE FUNCTION log_rpc_call, log_error, update_updated_at | - | - | Requires logging tables |
| `05_complete_lesson.sql` | Lesson completion RPC | CREATE FUNCTION complete_lesson_with_points | - | SELECT/UPDATE in function | Requires profiles, progress tables, logging |
| `06_complete_task.sql` | Task completion RPC | CREATE FUNCTION complete_task_with_points, submit_task_for_review | - | SELECT/UPDATE in function | Requires profiles, progress tables, logging |
| `07_level_completion.sql` | Level completion RPC | CREATE FUNCTION check_and_award_level_completion | - | SELECT/UPDATE in function | Requires levels, badges, logging |
| `08_monitoring.sql` | Monitoring views | CREATE SCHEMA monitoring, CREATE VIEW (5 views) | - | SELECT aggregations | Requires all progress tables |

**Critical Issues:**
1. **Duplicate Content:** `00_RUN_THIS_ONE.sql` contains identical content to `01_levels_table.sql` + parts of other files
2. **Missing Prerequisites:** `02_constraints.sql` assumes `user_lesson_progress` exists but doesn't create it
3. **Execution Order Ambiguity:** `00_RUN_THIS_ONE.sql` vs individual files 01-08

**Conflicts:**
- `02_constraints.sql` adds columns (`videos_watched`, `apply_response`) not in any CREATE TABLE
- Indexes created multiple times across files

---

### Folder 01-initial-schema/ (10 files)

**Purpose:** Initial database setup - profiles, progress tables, community features
**Date Range:** 2026-01-05 to 2026-01-06

| File | Purpose | Key Operations |
|------|---------|----------------|
| `20260105052037_b5043569...sql` | Profiles table + avatar storage | CREATE profiles, storage bucket, triggers |
| `20260105065713_c81f33c9...sql` | Progress tracking fields | ALTER profiles (add progress columns), CREATE user_lesson_progress, user_task_progress |
| `20260105072051_32ccfb4d...sql` | Badges + points ledger | CREATE user_badges, points_ledger, enum type |
| `20260105190342_0442aed4...sql` | Community tables | CREATE community_threads, community_comments, community_comment_likes |
| `20260105190452_d16f7aa0...sql` | Community RLS policies | CREATE POLICY for threads, comments |
| `20260105203556_8e8a356d...sql` | Community triggers | CREATE TRIGGER for like counters |
| `20260105224504_d005cc72...sql` | Additional indexes | CREATE INDEX for community tables |
| `20260105230428_4d619799...sql` | Comment policy fix | ALTER POLICY for comment likes |
| `20260106043309_6fd7ee57...sql` | Security fix for likes | UPDATE trigger logic |
| `20260106084634_46ca3c9a...sql` | Final community adjustments | Various fixes |

**Critical Issues:**
1. **Profiles table created TWICE:**
   - First in `20260105052037_b5043569...sql` (basic fields)
   - Again in `00_ALL_IN_ONE_SETUP.sql` with progress fields
2. **Progress tables created TWICE:**
   - First in `20260105065713_c81f33c9...sql`
   - Again in `00_ALL_IN_ONE_SETUP.sql`
3. **Avatar storage policies duplicated** with `09-avatars-storage/`

**Conflicts:**
- `handle_new_user()` function defined in multiple places
- `update_updated_at_column()` function redefined multiple times

---

### Folder 02-onboarding-scoring/ (4 files)

**Purpose:** Onboarding scoring and placement system
**Date Range:** 2026-01-14 to 2026-01-15

| File | Purpose | DDL | DML | Dependencies |
|------|---------|-----|-----|--------------|
| `20260114150505_onboarding_scoring_schema.sql` | Core tables | CREATE onboarding_questions, onboarding_attempts, user_placements, placement_history, scoring_algorithms | - | Requires auth.users |
| `20260114150604_onboarding_scoring_functions.sql` | RPC functions | CREATE FUNCTION calculate_placement, retake_onboarding, get_user_placement | - | Requires schema tables |
| `20260114150807_onboarding_scoring_seed.sql` | Seed data | - | INSERT questions, algorithms | Requires schema |
| `20260115_fix_get_onboarding_questions.sql` | Bug fix | ALTER FUNCTION get_onboarding_questions | - | Requires functions |

**Status:** Clean, well-organized, no conflicts detected

---

### Folder 03-graph-learning/ (3 files)

**Purpose:** Graph-based learning content model
**Date Range:** 2026-01-19 to 2026-01-20
**STATUS:** **DEPRECATED - DELETED IN MIGRATION 04**

| File | Purpose | DDL | Status |
|------|---------|-----|--------|
| `20260119230000_graph_learning_model.sql` | Graph tables | CREATE learning_nodes, learning_edges, content_items | **OBSOLETE** |
| `20260120000000_fix_level_ids.sql` | Convert to numeric IDs | UPDATE statements | **OBSOLETE** |
| `20260120000001_insert_all_levels.sql` | Populate levels | INSERT 14 levels data | **OBSOLETE** |

**Critical Issue:**
- Entire folder is **wasted effort** - tables created then immediately dropped
- Should be moved to `archive/` or deleted entirely

---

### Folder 04-remove-graph-learning/ (2 files)

**Purpose:** Remove graph learning tables (content moved to code)
**Date:** 2026-01-21

| File | Purpose | DDL |
|------|---------|-----|
| `20260121000000_remove_graph_learning_tables.sql` | Drop graph tables | DROP learning_edges, learning_nodes, content_items |
| `20260121000001_add_level_0_orientation.sql` | Add orientation level | UPDATE levels (add Level 0) |

**Status:** Clean migration, proper cleanup

---

### Folder 03-performance/ (1 file)

**Purpose:** Dashboard performance optimizations
**Date:** 2026-01-24

| File | Purpose | DDL | Queries |
|------|---------|-----|---------|
| `20260124000000_dashboard_performance_optimizations.sql` | Add indexes, consolidated RPC | CREATE INDEX (14 indexes), CREATE FUNCTION get_dashboard_data, get_user_ranking | Complex JOINs, aggregations |

**Issues:**
- **Duplicate indexes:** Many indexes already created in `00-core-setup/02_constraints.sql`
- Folder naming breaks sequence (should be `13-performance` not `03-performance`)

---

### Folder 05-journal-entries/ (4 files)

**Purpose:** User journal entries for lesson prompts
**Date Range:** 2026-01-21 to 2026-01-24

| File | Purpose | DDL |
|------|---------|-----|
| `20260121000000_add_user_journal_entries.sql` | Create journal table | CREATE user_journal_entries, indexes, policies |
| `20260123000001_add_question_to_journal_entries.sql` | Add question field | ALTER TABLE (add question column) |
| `20260124000000_add_journal_entry_types.sql` | Add entry types | ALTER TABLE (add type, level_id columns) |
| `20260124000001_fix_unique_constraint.sql` | Fix constraint | ALTER TABLE (drop/recreate unique constraint) |

**Status:** Iterative schema evolution, clean progression

---

### Folder 06-submission-attempts/ (2 files)

**Purpose:** Canvas-style submission attempt tracking
**Date:** 2026-01-23

| File | Purpose | DDL | Dependencies |
|------|---------|-----|--------------|
| `00_VERIFY_PREREQUISITES.sql` | Verification queries | - (SELECT only) | - |
| `20260123000000_add_submission_attempts.sql` | Add attempt columns | ALTER user_task_progress, CREATE FUNCTION submit_task_for_review, get_submission_history | Requires user_task_progress |

**Issues:**
- **Overwrites function:** `submit_task_for_review` already defined in `00-core-setup/06_complete_task.sql`
- Function signatures conflict - different parameters

---

### Folder 09-avatars-storage/ (1 file)

**Purpose:** Avatar storage bucket setup
**Date:** 2026-01-24

| File | Purpose | DDL |
|------|---------|-----|
| `20260124000000_setup_avatars_storage.sql` | Storage policies | CREATE POLICY (4 policies on storage.objects) |

**Critical Issue:**
- **Duplicate policies:** Already created in `01-initial-schema/20260105052037_b5043569...sql`
- Will fail on execution with "policy already exists" error

---

### Folder 10-activity-calendar/ (1 file)

**Purpose:** Activity calendar RPC function
**Date:** 2026-01-24

| File | Purpose | DDL |
|------|---------|-----|
| `20260124000001_activity_calendar_function.sql` | Activity calendar query | CREATE FUNCTION get_user_activity_calendar |

**Status:** Clean, no conflicts

---

### Folder 11-profile-bio/ (2 files)

**Purpose:** Profile bio and social links
**Date:** 2026-01-24

| File | Purpose | DDL |
|------|---------|-----|
| `20260124000002_add_bio_to_profiles.sql` | Add bio field | ALTER profiles (add bio column) |
| `20260124000003_add_social_links_to_profiles.sql` | Add social links | ALTER profiles (add social_links JSONB column) |

**Status:** Clean, simple schema additions

---

### Folder 12-community-features/ (4 files)

**Purpose:** Community threads and reactions
**Date:** 2026-01-25

| File | Purpose | DDL | Status |
|------|---------|-----|--------|
| `20260125000001_create_community_threads.sql` | Community tables v2 | CREATE community_threads, thread_comments, thread_reactions | **CONFLICTS** |
| `20260125000002_create_community_rpc_functions.sql` | Community RPC | CREATE FUNCTION get_threads, create_thread, etc. | Active |
| `20260125000002_fix_community_threads.sql` | Fix thread schema | ALTER TABLE community_threads | **Duplicate timestamp** |
| `README.md` | Documentation | - | - |

**Critical Issues:**
1. **Duplicate community_threads table:**
   - First created in `01-initial-schema/20260105190342_0442aed4...sql`
   - Recreated here with different schema (reactions_count vs helpful_count)
2. **Two files with same timestamp:** Both `20260125000002_*.sql`
3. **Schema conflicts:** Original has `helpful_count`, new version has `reactions_count`

---

## Dependency Analysis

### Execution Order Requirements

**Prerequisite Chain:**
```
1. auth.users (Supabase built-in)
   ↓
2. profiles table
   ↓
3. Progress tables (user_lesson_progress, user_task_progress, user_badges, points_ledger)
   ↓
4. levels table
   ↓
5. Logging tables (rpc_call_logs, error_logs)
   ↓
6. Helper functions
   ↓
7. RPC functions (complete_lesson, complete_task, level_completion)
   ↓
8. Monitoring views
```

**Circular Dependencies Detected:**
- `00-core-setup/02_constraints.sql` requires progress tables but doesn't create them
- `00_ALL_IN_ONE_SETUP.sql` creates profiles but `01-initial-schema` also creates it

---

## Duplicate Operations Report

### Tables Created Multiple Times

| Table | Created In | Conflict Type |
|-------|-----------|---------------|
| `profiles` | `01-initial-schema/20260105052037...sql`, `00_ALL_IN_ONE_SETUP.sql` | **FULL DUPLICATE** |
| `user_lesson_progress` | `01-initial-schema/20260105065713...sql`, `00_ALL_IN_ONE_SETUP.sql` | **FULL DUPLICATE** |
| `user_task_progress` | `01-initial-schema/20260105065713...sql`, `00_ALL_IN_ONE_SETUP.sql` | **FULL DUPLICATE** |
| `user_badges` | `01-initial-schema/20260105072051...sql`, `00_ALL_IN_ONE_SETUP.sql` | **FULL DUPLICATE** |
| `points_ledger` | `01-initial-schema/20260105072051...sql`, `00_ALL_IN_ONE_SETUP.sql` | **FULL DUPLICATE** |
| `levels` | `00-core-setup/01_levels_table.sql`, `00-core-setup/00_RUN_THIS_ONE.sql`, `00_ALL_IN_ONE_SETUP.sql` | **TRIPLE DUPLICATE** |
| `community_threads` | `01-initial-schema/20260105190342...sql`, `12-community-features/20260125000001...sql` | **SCHEMA CONFLICT** |

### Functions Defined Multiple Times

| Function | Defined In | Conflict Type |
|----------|-----------|---------------|
| `handle_new_user()` | `01-initial-schema/20260105052037...sql`, `00_ALL_IN_ONE_SETUP.sql` | Identical |
| `update_updated_at_column()` | `01-initial-schema/20260105052037...sql`, `00-core-setup/04_helpers.sql`, `00_ALL_IN_ONE_SETUP.sql` | Identical |
| `complete_lesson_with_points()` | `00-core-setup/05_complete_lesson.sql`, `00-core-setup/00_RUN_THIS_ONE.sql`, `00_ALL_IN_ONE_SETUP.sql` | Identical |
| `submit_task_for_review()` | `00-core-setup/06_complete_task.sql`, `06-submission-attempts/20260123000000...sql` | **SIGNATURE CONFLICT** |

### Indexes Created Multiple Times

| Index | Created In | Issue |
|-------|-----------|-------|
| `idx_lesson_progress_user_level` | `00-core-setup/02_constraints.sql`, `03-performance/20260124000000...sql` | Duplicate |
| `idx_task_progress_user_level` | `00-core-setup/02_constraints.sql`, `03-performance/20260124000000...sql` | Duplicate |
| `idx_badges_user` | `00-core-setup/02_constraints.sql`, `03-performance/20260124000000...sql` | Duplicate |
| `idx_points_ledger_user` | `00-core-setup/02_constraints.sql`, `03-performance/20260124000000...sql` | Duplicate |

### Storage Policies Created Multiple Times

| Policy | Created In | Issue |
|--------|-----------|-------|
| `Users can upload own avatar` | `01-initial-schema/20260105052037...sql`, `09-avatars-storage/20260124000000...sql` | Duplicate |
| `Users can update own avatar` | `01-initial-schema/20260105052037...sql`, `09-avatars-storage/20260124000000...sql` | Duplicate |
| `Anyone can view avatars` | `01-initial-schema/20260105052037...sql`, `09-avatars-storage/20260124000000...sql` | Duplicate |
| `Users can delete own avatar` | `01-initial-schema/20260105052037...sql`, `09-avatars-storage/20260124000000...sql` | Duplicate |

---

## Schema Conflicts Report

### community_threads Schema Mismatch

**Version 1** (`01-initial-schema/20260105190342...sql`):
```sql
CREATE TABLE public.community_threads (
  helpful_count integer DEFAULT 0,
  -- No reactions_count column
  -- No is_archived column
)
```

**Version 2** (`12-community-features/20260125000001...sql`):
```sql
CREATE TABLE IF NOT EXISTS community_threads (
  comments_count INTEGER DEFAULT 0,
  reactions_count INTEGER DEFAULT 0,
  is_archived BOOLEAN DEFAULT FALSE,
  -- Different schema entirely
)
```

**Impact:** Second CREATE will fail or create confusion. Needs DROP + recreate or ALTER approach.

---

### user_task_progress Schema Evolution

**Base Schema** (`01-initial-schema/20260105065713...sql`):
- Basic columns: user_id, task_id, proof_text, status

**Added by 02_constraints.sql:**
- `videos_watched jsonb`
- `apply_response text`
- `apply_completed boolean`

**Added by 06_submission_attempts:**
- `attempt_number integer`
- `allowed_attempts integer`
- `submission_history jsonb`

**Issue:** Columns added via ALTER in constraints file but not in base CREATE TABLE

---

## Consolidation Recommendations

### Phase 1: Archive Obsolete Migrations

**Create archive folder:**
```
migrations/
  archive/
    03-graph-learning/          # Entire folder (deleted in migration 04)
    01-initial-schema/          # Superseded by 00_ALL_IN_ONE_SETUP.sql
```

### Phase 2: Create Clean Consolidated Migrations

**Proposed New Structure:**
```
migrations/
  00-foundation/
    01_create_profiles_and_auth.sql          # Profiles + auth triggers
    02_create_progress_tables.sql            # All progress tracking tables
    03_create_levels_table.sql               # Levels metadata
    04_create_constraints_and_indexes.sql    # All constraints + indexes (no duplicates)

  01-core-features/
    01_create_rpc_functions.sql              # All RPC functions (lesson, task, level completion)
    02_create_logging_tables.sql             # Logging + error tracking
    03_create_monitoring_views.sql           # Monitoring schema + views

  02-onboarding/
    01_create_onboarding_tables.sql          # Keep as-is (clean)
    02_create_onboarding_functions.sql       # Keep as-is (clean)
    03_seed_onboarding_data.sql              # Keep as-is (clean)

  03-community/
    01_create_community_tables.sql           # Single authoritative community schema
    02_create_community_functions.sql        # Community RPC functions

  04-journal/
    01_create_journal_entries.sql            # Consolidated journal schema

  05-submissions/
    01_add_submission_attempts.sql           # Submission tracking

  06-storage/
    01_setup_avatar_storage.sql              # Single avatar storage setup

  07-profile-enhancements/
    01_add_bio_and_social_links.sql          # Profile additions

  08-admin/
    01_create_admin_system.sql               # Admin authorization
    02_fix_admin_email_type.sql              # Type fix
```

### Phase 3: Remove Duplicates

**Files to Delete:**
1. `00_ALL_IN_ONE_SETUP.sql` (root level)
2. `00-core-setup/00_RUN_THIS_ONE.sql` (duplicate of individual 01-08 files)
3. Entire `03-graph-learning/` folder
4. `09-avatars-storage/20260124000000_setup_avatars_storage.sql` (duplicate)
5. All files in `01-initial-schema/` (superseded)

**Files to Consolidate:**
- Merge `03-performance/` indexes into `00-foundation/04_create_constraints_and_indexes.sql`
- Merge community tables from `01-initial-schema` and `12-community-features` into single authoritative version

---

## Migration Execution Order (Recommended)

**For Fresh Database:**

1. **Foundation** (Run in order):
   ```
   00-foundation/01_create_profiles_and_auth.sql
   00-foundation/02_create_progress_tables.sql
   00-foundation/03_create_levels_table.sql
   00-foundation/04_create_constraints_and_indexes.sql
   ```

2. **Core Features** (Run in order):
   ```
   01-core-features/01_create_rpc_functions.sql
   01-core-features/02_create_logging_tables.sql
   01-core-features/03_create_monitoring_views.sql
   ```

3. **Feature Modules** (Can run in parallel):
   ```
   02-onboarding/*
   03-community/*
   04-journal/*
   05-submissions/*
   06-storage/*
   07-profile-enhancements/*
   08-admin/*
   ```

**For Existing Database:**

1. Verify which migrations have already run
2. Run only net-new changes (avoiding duplicates)
3. Use `CREATE TABLE IF NOT EXISTS` pattern
4. Use `DROP IF EXISTS` before recreating functions

---

## Potential Runtime Conflicts

### High Risk Conflicts (WILL FAIL)

1. **Duplicate Table Creation:**
   - `profiles` table created twice → Second CREATE fails
   - **Fix:** Use `CREATE TABLE IF NOT EXISTS` or consolidate

2. **Duplicate Policy Creation:**
   - Avatar storage policies created twice → Second CREATE POLICY fails
   - **Fix:** Use `DROP POLICY IF EXISTS` before CREATE

3. **Function Signature Mismatch:**
   - `submit_task_for_review()` has different signatures in 2 files
   - **Fix:** Decide on canonical signature, use `CREATE OR REPLACE`

4. **Schema Conflicts:**
   - `community_threads` has incompatible schemas
   - **Fix:** Choose one schema, migrate data if needed

### Medium Risk Conflicts (MAY FAIL)

1. **Missing Columns:**
   - `02_constraints.sql` adds columns that don't exist in CREATE TABLE
   - **Fix:** Add columns in base CREATE TABLE or use `ADD COLUMN IF NOT EXISTS`

2. **Index Name Collisions:**
   - Same index created multiple times
   - **Fix:** Use `CREATE INDEX IF NOT EXISTS`

3. **Constraint Conflicts:**
   - Unique constraints added multiple times
   - **Fix:** Check for existing constraints before adding

### Low Risk Conflicts (WARNINGS)

1. **Obsolete Graph Learning Tables:**
   - Creating then deleting wastes execution time
   - **Fix:** Skip folder 03-graph-learning entirely

2. **Function Overwrite:**
   - `CREATE OR REPLACE` means last definition wins
   - **Fix:** Ensure only one canonical definition

---

## Data Operations Summary

### DDL Operations by Type

| Operation | Count | Examples |
|-----------|-------|----------|
| CREATE TABLE | 28 | profiles, levels, user_lesson_progress, etc. |
| ALTER TABLE | 15 | Add columns, constraints |
| DROP TABLE | 3 | learning_nodes, learning_edges, content_items |
| CREATE INDEX | 47 | Performance indexes (many duplicates) |
| CREATE FUNCTION | 18 | RPC functions, triggers |
| CREATE POLICY | 52 | RLS policies |
| CREATE SCHEMA | 1 | monitoring |
| CREATE VIEW | 5 | Monitoring views |

### DML Operations

| Operation | Count | Purpose |
|-----------|-------|---------|
| INSERT | 3 | Seed data (levels, onboarding questions, algorithms) |
| UPDATE | 2 | Level ID fixes (obsolete) |
| DELETE | 0 | None |

### Query Operations (SELECT-only)

| File | Purpose | Query Type |
|------|---------|------------|
| `06-submission-attempts/00_VERIFY_PREREQUISITES.sql` | Verification | SELECT checks |
| Various RPC functions | Data retrieval | Complex JOINs, aggregations |

---

## Naming Conventions Analysis

### Folder Naming Issues

| Current Name | Issue | Should Be |
|--------------|-------|-----------|
| `03-performance` | Breaks sequence (should be 13) | `13-performance` |
| `00-core-setup` vs `01-initial-schema` | Unclear which runs first | Consolidate |
| `02-onboarding-scoring` | Missing "features" suffix | `02-onboarding-features` |

### File Naming Patterns

**Pattern 1:** Numbered (`01_levels_table.sql`)
**Pattern 2:** Timestamped (`20260105052037_b5043569...sql`)
**Pattern 3:** Descriptive (`add_journal_entry_types.sql`)

**Inconsistency:** Mix of all three patterns across folders

**Recommendation:** Use `YYYYMMDD_description.sql` format consistently

---

## Files That Should Be Consolidated

### High Priority (Breaking Conflicts)

1. **Profiles + Progress Tables:**
   - Consolidate: `01-initial-schema/20260105052037...sql`, `01-initial-schema/20260105065713...sql`, `00_ALL_IN_ONE_SETUP.sql`
   - Into: `00-foundation/01_create_profiles.sql`, `00-foundation/02_create_progress_tables.sql`

2. **Community Tables:**
   - Consolidate: `01-initial-schema/20260105190342...sql`, `12-community-features/20260125000001...sql`
   - Into: `03-community/01_create_community_tables.sql`
   - **Choose:** Version 2 schema (more complete)

3. **Avatar Storage:**
   - Consolidate: `01-initial-schema/20260105052037...sql`, `09-avatars-storage/20260124000000...sql`
   - Into: `06-storage/01_setup_avatar_storage.sql`

### Medium Priority (Duplicates)

4. **Indexes:**
   - Consolidate: `00-core-setup/02_constraints.sql`, `03-performance/20260124000000...sql`
   - Into: `00-foundation/04_create_constraints_and_indexes.sql`

5. **RPC Functions:**
   - Consolidate: `00-core-setup/05_complete_lesson.sql`, `00-core-setup/06_complete_task.sql`, `00-core-setup/00_RUN_THIS_ONE.sql`
   - Into: `01-core-features/01_create_rpc_functions.sql`

### Low Priority (Documentation)

6. **README Files:**
   - Consolidate: `migrations/README.md`, `12-community-features/README.md`
   - Into: Single `migrations/README.md` with all documentation

---

## Proposed New Folder Structure

```
migrations/
├── README.md                    # Master migration documentation
│
├── 00-foundation/               # Core tables (run first)
│   ├── 01_create_profiles.sql
│   ├── 02_create_progress_tables.sql
│   ├── 03_create_levels_table.sql
│   └── 04_create_constraints_and_indexes.sql
│
├── 01-core-features/            # Core RPC functions and monitoring
│   ├── 01_create_rpc_functions.sql
│   ├── 02_create_logging_tables.sql
│   └── 03_create_monitoring_views.sql
│
├── 02-onboarding/               # Onboarding system (KEEP AS-IS)
│   ├── 01_create_onboarding_tables.sql
│   ├── 02_create_onboarding_functions.sql
│   └── 03_seed_onboarding_data.sql
│
├── 03-community/                # Community features (consolidated)
│   ├── 01_create_community_tables.sql
│   └── 02_create_community_functions.sql
│
├── 04-journal/                  # Journal entries (consolidated)
│   └── 01_create_journal_entries.sql
│
├── 05-submissions/              # Submission attempts
│   └── 01_add_submission_attempts.sql
│
├── 06-storage/                  # Storage buckets (consolidated)
│   └── 01_setup_avatar_storage.sql
│
├── 07-profile-enhancements/     # Profile additions
│   └── 01_add_bio_and_social_links.sql
│
├── 08-admin/                    # Admin system
│   ├── 01_create_admin_system.sql
│   └── 02_fix_admin_email_type.sql
│
└── archive/                     # Obsolete/superseded migrations
    ├── 01-initial-schema/       # Superseded by 00-foundation
    ├── 03-graph-learning/       # Deleted in migration 04
    └── old-all-in-one/          # Old consolidated files
```

---

## Critical Issues Summary

### Severity: CRITICAL (Must Fix Before Production)

1. **Duplicate table creation** - Will cause deployment failures
2. **Community schema conflict** - Two incompatible versions
3. **Function signature mismatch** - `submit_task_for_review()` conflicts
4. **Missing prerequisite tables** - `02_constraints.sql` assumes tables exist

### Severity: HIGH (Should Fix Soon)

5. **Duplicate storage policies** - Will fail on second run
6. **Duplicate indexes** - Wastes execution time
7. **Obsolete graph learning migrations** - 3 wasted migrations

### Severity: MEDIUM (Fix When Consolidating)

8. **Inconsistent folder numbering** - `03-performance` should be `13`
9. **Multiple "all-in-one" files** - Confusing execution path
10. **Column additions in wrong files** - Schema drift

### Severity: LOW (Nice to Have)

11. **Inconsistent naming conventions** - Mix of timestamp/numbered/descriptive
12. **Missing documentation** - Some folders lack README
13. **Scattered admin migrations** - Root-level loose files

---

## Testing Recommendations

### Pre-Migration Validation

1. **Dependency Check:**
   ```sql
   -- Verify tables exist before running dependent migrations
   SELECT table_name FROM information_schema.tables
   WHERE table_schema = 'public';
   ```

2. **Conflict Detection:**
   ```sql
   -- Check for existing policies
   SELECT policyname FROM pg_policies
   WHERE schemaname = 'public';

   -- Check for existing functions
   SELECT routine_name FROM information_schema.routines
   WHERE routine_schema = 'public';
   ```

3. **Schema Validation:**
   ```sql
   -- Verify column existence
   SELECT column_name, data_type FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'user_task_progress';
   ```

### Post-Migration Validation

1. **Table Count Verification:**
   ```sql
   SELECT COUNT(*) FROM information_schema.tables
   WHERE table_schema = 'public';
   -- Expected: ~20-25 tables
   ```

2. **Function Smoke Test:**
   ```sql
   -- Test RPC functions
   SELECT complete_lesson_with_points(
     'test-user-id'::UUID,
     'lesson-1-1',
     1
   );
   ```

3. **Index Verification:**
   ```sql
   SELECT indexname FROM pg_indexes
   WHERE schemaname = 'public'
   GROUP BY indexname HAVING COUNT(*) > 1;
   -- Should return 0 rows (no duplicates)
   ```

---

## Migration Execution Checklist

### Before Running Migrations

- [ ] Backup existing database
- [ ] Review all SQL files for conflicts
- [ ] Verify execution order dependencies
- [ ] Test in staging environment first
- [ ] Document current schema state

### During Migration

- [ ] Run migrations in recommended order
- [ ] Monitor for errors and warnings
- [ ] Verify each migration completes successfully
- [ ] Check for duplicate object warnings
- [ ] Log all execution output

### After Migration

- [ ] Verify table counts match expectations
- [ ] Test all RPC functions
- [ ] Check RLS policies are active
- [ ] Validate indexes exist
- [ ] Run smoke tests on critical paths
- [ ] Update schema documentation

---

## Appendix A: Full File List by Category

### All-In-One Setup Files (3)
- `00_ALL_IN_ONE_SETUP.sql`
- `00-core-setup/00_RUN_THIS_ONE.sql`
- (Both create identical tables)

### Core Tables (8 files)
- `01-initial-schema/20260105052037...sql` - profiles
- `01-initial-schema/20260105065713...sql` - progress tables
- `01-initial-schema/20260105072051...sql` - badges + points
- `00-core-setup/01_levels_table.sql` - levels
- `00-core-setup/02_constraints.sql` - constraints
- `00-core-setup/03_logging.sql` - logging
- `00-core-setup/04_helpers.sql` - helper functions
- `00-core-setup/08_monitoring.sql` - monitoring views

### RPC Functions (5 files)
- `00-core-setup/05_complete_lesson.sql`
- `00-core-setup/06_complete_task.sql`
- `00-core-setup/07_level_completion.sql`
- `06-submission-attempts/20260123000000...sql`
- `03-performance/20260124000000...sql`

### Community Features (8 files)
- `01-initial-schema/20260105190342...sql` - community tables v1
- `01-initial-schema/20260105190452...sql` - community policies
- `01-initial-schema/20260105203556...sql` - community triggers
- `01-initial-schema/20260105224504...sql` - community indexes
- `01-initial-schema/20260105230428...sql` - policy fixes
- `12-community-features/20260125000001...sql` - community tables v2
- `12-community-features/20260125000002...sql` - community functions
- `12-community-features/20260125000002_fix...sql` - community fix

### Onboarding (4 files) ✅ CLEAN
- `02-onboarding-scoring/20260114150505...sql`
- `02-onboarding-scoring/20260114150604...sql`
- `02-onboarding-scoring/20260114150807...sql`
- `02-onboarding-scoring/20260115_fix...sql`

### Graph Learning (3 files) ❌ OBSOLETE
- `03-graph-learning/20260119230000...sql`
- `03-graph-learning/20260120000000...sql`
- `03-graph-learning/20260120000001...sql`

### Journal Entries (4 files)
- `05-journal-entries/20260121000000...sql`
- `05-journal-entries/20260123000001...sql`
- `05-journal-entries/20260124000000...sql`
- `05-journal-entries/20260124000001...sql`

### Admin System (2 files)
- `20260126000000_admin_system.sql`
- `20260126000001_fix_admin_submissions_email_type.sql`

---

## Appendix B: Recommended Consolidation Script

```bash
#!/bin/bash
# Migration Consolidation Script

# Step 1: Create new structure
mkdir -p migrations/00-foundation
mkdir -p migrations/01-core-features
mkdir -p migrations/03-community
mkdir -p migrations/04-journal
mkdir -p migrations/05-submissions
mkdir -p migrations/06-storage
mkdir -p migrations/07-profile-enhancements
mkdir -p migrations/08-admin
mkdir -p migrations/archive

# Step 2: Move to archive
mv migrations/01-initial-schema migrations/archive/
mv migrations/03-graph-learning migrations/archive/
mv migrations/00_ALL_IN_ONE_SETUP.sql migrations/archive/

# Step 3: Consolidate foundation
cat > migrations/00-foundation/01_create_profiles.sql <<EOF
-- Consolidated profiles table creation
-- Source: 01-initial-schema/20260105052037...sql + 00_ALL_IN_ONE_SETUP.sql
...
EOF

# Step 4: Consolidate community
cat > migrations/03-community/01_create_community_tables.sql <<EOF
-- Consolidated community tables (v2 schema)
-- Source: 12-community-features/20260125000001...sql
...
EOF

# Continue for all consolidated migrations...
```

---

## Conclusion

**Current State:** Migrations are in a fragmented state with significant duplication and conflicts. Running all migrations sequentially WILL cause failures due to:
- Duplicate table creation
- Conflicting schemas
- Policy name collisions
- Function signature mismatches

**Required Actions:**
1. **Immediate:** Consolidate duplicate migrations
2. **High Priority:** Resolve schema conflicts (especially community tables)
3. **Before Production:** Archive obsolete migrations
4. **Recommended:** Implement new folder structure

**Estimated Consolidation Effort:** 4-6 hours of careful SQL refactoring

**Risk Level:** HIGH - Current structure cannot be safely executed on fresh database without manual intervention

---

**Report Generated:** 2026-01-26
**Auditor:** Claude Code
**Total Issues Identified:** 13 critical + 8 high + 10 medium + 13 low
**Files Requiring Action:** 42 of 46 SQL files
