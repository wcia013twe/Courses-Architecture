# Database Documentation

**Version:** 1.0
**Last Updated:** 2026-01-26

---

## Tables Overview

| Table | Purpose |
|-------|---------|
| `profiles` | User account details, onboarding preferences, progress metrics |
| `levels` | 9 core education levels (Foundation through Scale & Legacy) |
| `user_lesson_progress` | Track lesson completion status and watch progress per user |
| `user_task_progress` | Track execution task submissions, status, and approval workflow |
| `user_badges` | Earned badges upon level completion |
| `points_ledger` | Audit trail of all points awarded (immutable) |
| `admin_users` | Admin authorization allowlist |
| `community_threads` | Forum/discussion threads (not fully implemented) |
| `community_comments` | Comments on threads (not fully implemented) |
| `community_comment_likes` | Likes on comments (not fully implemented) |

---

## Table Schemas

### profiles
Extends `auth.users` with user metadata and progress tracking.

```sql
id                        UUID (PRIMARY KEY, references auth.users)
full_name                 TEXT
avatar_url                TEXT
location                  TEXT
operator_status           TEXT (CHECK: 'preparing' | 'operating')
experience_level          TEXT (CHECK: 'beginner' | 'some' | 'experienced')
pace_commitment           TEXT (CHECK: 'casual' | 'regular' | 'intensive')
motivation                TEXT
notifications_enabled     BOOLEAN (DEFAULT: true)
starting_level            INTEGER (DEFAULT: 1)
current_level             INTEGER (DEFAULT: 1)
total_points              INTEGER (DEFAULT: 0, CHECK: >= 0)
weekly_points             INTEGER (DEFAULT: 0)
streak_days               INTEGER (DEFAULT: 0)
last_activity_date        DATE
execution_tasks_completed INTEGER (DEFAULT: 0)
community_contributions   INTEGER (DEFAULT: 0)
cohort_id                 TEXT
created_at                TIMESTAMPTZ
updated_at                TIMESTAMPTZ
```

**Unique Constraints:** id is PRIMARY KEY (auto-created on auth signup)
**Indexes:** id (primary key)

---

### levels
Static platform content (9 levels of transitional housing education).

```sql
id                INTEGER (PRIMARY KEY)
name              TEXT NOT NULL
description       TEXT
total_lessons     INTEGER NOT NULL (DEFAULT: 0)
total_tasks       INTEGER NOT NULL (DEFAULT: 0)
sequence_order    INTEGER NOT NULL
is_active         BOOLEAN (DEFAULT: true)
created_at        TIMESTAMPTZ (DEFAULT: now())
updated_at        TIMESTAMPTZ (DEFAULT: now())
```

**Indexes:** idx_levels_active (is_active, sequence_order)
**Data:** Hard-coded 9 levels in migration (see 00_ALL_IN_ONE_SETUP.sql lines 245-254)

---

### user_lesson_progress
Per-user lesson completion tracking.

```sql
id                UUID (PRIMARY KEY, DEFAULT: gen_random_uuid())
user_id           UUID (REFERENCES profiles.id ON DELETE CASCADE) NOT NULL
level_id          INTEGER NOT NULL
lesson_id         TEXT NOT NULL
is_completed      BOOLEAN (DEFAULT: false)
completed_at      TIMESTAMPTZ
watch_progress    INTEGER (DEFAULT: 0) -- percentage 0-100
videos_watched    JSON (nullable, format TBD)
apply_completed   BOOLEAN (nullable)
apply_response    TEXT (nullable)
created_at        TIMESTAMPTZ (DEFAULT: now())
updated_at        TIMESTAMPTZ (DEFAULT: now())
```

**Unique Constraints:** (user_id, lesson_id)
**Indexes:**
- idx_lesson_progress_user_level (user_id, level_id)
- idx_lesson_progress_completed (user_id, is_completed) filtered WHERE is_completed = true

**Idempotent:** Calling `complete_lesson_with_points()` twice awards points only once

---

### user_task_progress
Per-user execution task submission tracking and approval workflow.

```sql
id                UUID (PRIMARY KEY, DEFAULT: gen_random_uuid())
user_id           UUID (REFERENCES profiles.id ON DELETE CASCADE) NOT NULL
level_id          INTEGER NOT NULL
task_id           TEXT NOT NULL
is_completed      BOOLEAN (DEFAULT: false)
completed_at      TIMESTAMPTZ
proof_text        TEXT (nullable) -- user-submitted text proof
proof_file_url    TEXT (nullable) -- user-uploaded file URL
proof_url         TEXT (nullable) -- TODO: unclear purpose, may be legacy
status            TEXT (values: 'submitted' | 'approved' | 'needs_revision')
submitted_at      TIMESTAMPTZ
points_earned     INTEGER (DEFAULT: 0)
admin_feedback    TEXT (nullable) -- admin comments on rejection
created_at        TIMESTAMPTZ (DEFAULT: now())
updated_at        TIMESTAMPTZ (DEFAULT: now())
```

**Unique Constraints:** (user_id, task_id)
**Indexes:**
- idx_task_progress_user_level (user_id, level_id)

**Status Flow:**
- Checkbox tasks: auto-submit → auto-approved (status = 'approved', points awarded immediately)
- Text/file tasks: submit → 'submitted' (awaiting admin review) → 'approved' or 'needs_revision'

**Idempotent:** Calling `complete_task_with_points()` twice awards points only once

---

### user_badges
Level completion badges (one per level per user).

```sql
id                UUID (PRIMARY KEY, DEFAULT: gen_random_uuid())
user_id           UUID (REFERENCES profiles.id ON DELETE CASCADE) NOT NULL
badge_id          TEXT NOT NULL -- format: 'level-{id}-complete'
level_id          INTEGER NOT NULL
badge_name        TEXT NOT NULL -- e.g., 'Foundation Complete'
badge_description TEXT (nullable)
badge_icon        TEXT (nullable) -- emoji or icon reference
earned_at         TIMESTAMPTZ (DEFAULT: now())
```

**Unique Constraints:** (user_id, badge_id)
**Indexes:** idx_badges_user (user_id, earned_at DESC)

**Earning:** Awarded by `check_and_award_level_completion()` when user completes all lessons AND all approved tasks in a level

---

### points_ledger
Immutable audit trail of all points transactions.

```sql
id                UUID (PRIMARY KEY, DEFAULT: gen_random_uuid())
user_id           UUID (REFERENCES profiles.id ON DELETE CASCADE) NOT NULL
points            INTEGER NOT NULL (CHECK: >= 0)
source            points_source ENUM (see below)
reference_id      TEXT (nullable) -- lesson_id or task_id
reference_level   INTEGER (nullable)
description       TEXT (nullable)
created_at        TIMESTAMPTZ (DEFAULT: now())
```

**Enum: points_source**
- `lesson_complete` — Lesson completion (50 points)
- `task_complete` — Task approval (100 points)
- `badge_earned` — Level badge (currently unused)
- `community_contribution` — Community activity (currently unused)
- `streak_bonus` — Daily streak bonus (currently unused)
- `level_complete` — Level completion bonus (250 points)

**Indexes:** idx_points_ledger_user (user_id, created_at DESC)

**Important:** Never update/delete rows. Only insert via RPC functions (`complete_lesson_with_points()`, `complete_task_with_points()`, `check_and_award_level_completion()`). This maintains audit trail integrity.

---

### admin_users
Admin authorization allowlist. Users must be explicitly added by an existing admin.

```sql
id                UUID (PRIMARY KEY, DEFAULT: gen_random_uuid())
user_id           UUID (REFERENCES auth.users.id ON DELETE CASCADE)
email             TEXT UNIQUE NOT NULL
created_at        TIMESTAMPTZ (DEFAULT: now())
created_by        UUID (REFERENCES auth.users.id)
```

**Indexes:** idx_admin_users_email (email)

**Setup:** New admins must be manually inserted:
```sql
INSERT INTO admin_users (user_id, email, created_by)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'admin@example.com'),
  'admin@example.com',
  (SELECT id FROM auth.users WHERE email = 'existing-admin@example.com')
);
```

---

### submission_comments
Admin comments on task submissions during review workflow.

```sql
id                UUID (PRIMARY KEY, DEFAULT: gen_random_uuid())
submission_id     UUID (REFERENCES user_task_progress.id ON DELETE CASCADE)
admin_user_id     UUID (REFERENCES admin_users.id ON DELETE SET NULL)
comment_text      TEXT NOT NULL
created_at        TIMESTAMPTZ (DEFAULT: now())
updated_at        TIMESTAMPTZ (DEFAULT: now())
```

**Indexes:**
- idx_submission_comments_submission (submission_id)
- idx_submission_comments_created (created_at DESC)

**Use Case:** Admins add feedback comments to rejected submissions (status = 'needs_revision')

---

### community_threads
Forum discussion threads (foundation for community features, not fully implemented).

```sql
id                UUID (PRIMARY KEY)
author_id         UUID (REFERENCES profiles.id) NOT NULL
title             TEXT (nullable)
content           TEXT NOT NULL
type              TEXT NOT NULL
lesson_id         TEXT (nullable)
lesson_title      TEXT (nullable)
level_id          INTEGER (nullable)
task_context      TEXT (nullable)
is_pinned         BOOLEAN (nullable)
helpful_count     INTEGER (nullable)
created_at        TIMESTAMPTZ
updated_at        TIMESTAMPTZ
```

**Status:** Schema exists but limited integration in frontend

---

### community_comments
Comments on community threads (not fully implemented).

```sql
id                UUID (PRIMARY KEY)
thread_id         UUID (REFERENCES community_threads.id) NOT NULL
author_id         UUID (REFERENCES profiles.id) NOT NULL
parent_comment_id UUID (REFERENCES community_comments.id, nullable)
content           TEXT NOT NULL
is_top_comment    BOOLEAN (nullable)
likes_count       INTEGER (nullable)
created_at        TIMESTAMPTZ
updated_at        TIMESTAMPTZ
```

**Status:** Schema exists but limited integration in frontend

---

### community_comment_likes
Likes on community comments (not fully implemented).

```sql
id                UUID (PRIMARY KEY)
comment_id        UUID (REFERENCES community_comments.id) NOT NULL
user_id           UUID (REFERENCES profiles.id) NOT NULL
created_at        TIMESTAMPTZ
```

**Unique Constraints:** (comment_id, user_id) — implied
**Status:** Schema exists but limited integration in frontend

---

## Relationships

```
auth.users
  ↓
  profiles (1:1 via user_id)
    ↓
    ├→ user_lesson_progress (1:many)
    ├→ user_task_progress (1:many)
    ├→ user_badges (1:many)
    ├→ points_ledger (1:many)
    ├→ admin_users (0:1, if admin)
    ├→ community_threads (1:many, if author)
    ├→ community_comments (1:many, if author)
    └→ community_comment_likes (1:many)

admin_users
  ↓
  submission_comments (1:many)

user_task_progress
  ↓
  submission_comments (1:many)

community_threads
  ↓
  community_comments (1:many)

community_comments
  ↓
  ├→ community_comments (0:many, self-ref via parent_comment_id)
  └→ community_comment_likes (1:many)
```

---

## RLS Rules (Summary)

All tables have Row Level Security enabled. Key policies:

### profiles
- **SELECT:** Users can view own profile (`auth.uid() = id`)
- **INSERT:** Users can insert own profile (`auth.uid() = id`)
- **UPDATE:** Users can update own profile (`auth.uid() = id`)

### user_lesson_progress
- **SELECT:** Users can view own lessons (`auth.uid() = user_id`)
- **INSERT:** Users can insert own lessons (`auth.uid() = user_id`)
- **UPDATE:** Users can update own lessons (`auth.uid() = user_id`)

### user_task_progress
- **SELECT:** Users can view own tasks (`auth.uid() = user_id`)
- **INSERT:** Users can insert own tasks (`auth.uid() = user_id`)
- **UPDATE:** Users can update own tasks (`auth.uid() = user_id`)

### user_badges
- **SELECT:** Users can view own badges (`auth.uid() = user_id`)
- **INSERT:** Users can insert own badges (`auth.uid() = user_id`)

### points_ledger
- **SELECT:** Users can view own points (`auth.uid() = user_id`)
- **INSERT:** Service role only (via RPC functions)

### admin_users
- **SELECT:** Users in admin list can view admin list (check `user_id = auth.uid()`)

### submission_comments
- **SELECT:** Admin or submission owner can view (`EXISTS(SELECT 1 FROM user_task_progress WHERE ... AND (user_id = auth.uid() OR user is admin))`)
- **INSERT:** Admins only (`EXISTS(SELECT 1 FROM admin_users WHERE email = auth.jwt()->>'email')`)
- **UPDATE:** Comment author only (same admin user)

### levels
- **SELECT:** Everyone can view (`true`)

### Community tables
- View: depends on author_id or admin status
- Insert/Update: author only

---

## Quick SQL Commands

### Get user progress overview
```sql
-- All lesson completions for user
SELECT * FROM user_lesson_progress WHERE user_id = '...' ORDER BY level_id, lesson_id;

-- All task submissions for user
SELECT * FROM user_task_progress WHERE user_id = '...' ORDER BY level_id, task_id;

-- User's total points (cached in profiles)
SELECT total_points FROM profiles WHERE id = '...';

-- Points audit trail
SELECT * FROM points_ledger WHERE user_id = '...' ORDER BY created_at DESC;
```

### Admin submission review
```sql
-- Get all pending submissions (requires admin_users auth)
SELECT * FROM user_task_progress
WHERE status = 'submitted'
ORDER BY submitted_at ASC;

-- Get user's submission attempt
SELECT * FROM user_task_progress
WHERE user_id = '...' AND task_id = '...'
ORDER BY submitted_at DESC;

-- Get comments on submission
SELECT * FROM submission_comments
WHERE submission_id = '...'
ORDER BY created_at ASC;
```

### Approve/reject submissions
```sql
-- Approve submission (set status + award points)
UPDATE user_task_progress
SET status = 'approved', points_earned = 100, completed_at = NOW()
WHERE id = '...';

-- Then award points via: INSERT INTO points_ledger (user_id, points, source, reference_id)

-- Reject with feedback
UPDATE user_task_progress
SET status = 'needs_revision', admin_feedback = 'Please...'
WHERE id = '...';
```

### Level completion check
```sql
-- Check if user completed all lessons in level
SELECT COUNT(*) as completed_lessons FROM user_lesson_progress
WHERE user_id = '...' AND level_id = 1 AND is_completed = true;

-- Check if user completed all approved tasks in level
SELECT COUNT(*) as approved_tasks FROM user_task_progress
WHERE user_id = '...' AND level_id = 1 AND status = 'approved';

-- Award badge + points (via RPC)
SELECT check_and_award_level_completion('...user_id...', 1);
```

### Leaderboard queries
```sql
-- Top users by total points (all time)
SELECT id, full_name, total_points, avatar_url
FROM profiles
ORDER BY total_points DESC
LIMIT 10;

-- Top users by weekly points (this week)
SELECT id, full_name, weekly_points, avatar_url
FROM profiles
WHERE last_activity_date >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY weekly_points DESC
LIMIT 10;
```

---

## RPC Functions

All core progress tracking and admin operations use PostgreSQL RPC functions to ensure server-side security and idempotency.

### Progress Tracking Functions

#### complete_lesson_with_points(p_user_id UUID, p_lesson_id TEXT, p_level_id INT)
**Purpose:** Mark lesson complete and award points (idempotent)

**Parameters:**
- `p_user_id` - User UUID
- `p_lesson_id` - Lesson identifier
- `p_level_id` - Level number

**Returns:** JSON `{ success: true, points_awarded: 50 }`

**What it does:**
1. Checks if lesson already completed
2. If not, inserts/updates `user_lesson_progress` with `is_completed = true`, `completed_at = NOW()`
3. Inserts 50 points into `points_ledger` with `source = 'lesson_complete'`
4. Updates `profiles.total_points` by adding 50
5. Returns result

**Idempotent:** Calling twice only awards points once

---

#### complete_task_with_points(p_user_id UUID, p_task_id TEXT, p_level_id INT)
**Purpose:** Mark task complete, set status to 'approved', and award points (idempotent)

**Parameters:**
- `p_user_id` - User UUID
- `p_task_id` - Task identifier
- `p_level_id` - Level number

**Returns:** JSON `{ success: true, points_awarded: 100 }`

**What it does:**
1. Checks if task already completed/approved
2. If not, inserts/updates `user_task_progress` with:
   - `is_completed = true`
   - `status = 'approved'`
   - `completed_at = NOW()`
3. Inserts 100 points into `points_ledger` with `source = 'task_complete'`
4. Updates `profiles.total_points` by adding 100
5. Returns result

**Idempotent:** Calling twice only awards points once

---

#### check_and_award_level_completion(p_user_id UUID, p_level_id INT)
**Purpose:** Check if user completed entire level, award badge + bonus points if so

**Parameters:**
- `p_user_id` - User UUID
- `p_level_id` - Level number

**Returns:** JSON `{ completed: true, badge_awarded: true, points_awarded: 250 }` or `{ completed: false }`

**What it does:**
1. Counts completed lessons in level
2. Counts approved tasks in level
3. Compares with `levels` table `total_lessons` and `total_tasks`
4. If all complete:
   - Inserts badge into `user_badges` (if not exists)
   - Inserts 250 points into `points_ledger` with `source = 'level_complete'`
   - Updates `profiles.total_points` by adding 250
5. Returns result

**Idempotent:** Only awards badge + points once per level

---

### Submission Functions

#### submit_task_for_review(p_user_id UUID, p_task_id TEXT, p_level_id INT, p_proof_text TEXT, p_proof_url TEXT, p_proof_file_url TEXT)
**Purpose:** Submit task for admin review with attempt tracking

**Parameters:**
- `p_user_id` - User UUID
- `p_task_id` - Task identifier
- `p_level_id` - Level number
- `p_proof_text` - Optional text submission
- `p_proof_url` - Optional URL submission
- `p_proof_file_url` - Optional file URL submission

**Returns:** JSON `{ success: true, attempt_number: 1, submission_id: 'uuid' }`

**What it does:**
1. Checks for existing submission record
2. If exists, increments `attempt_number` and appends to `submission_history` JSONB array
3. If new, creates record with `attempt_number = 1`
4. Sets `status = 'submitted'`, `submitted_at = NOW()`
5. Returns submission details

**Submission History Format:**
```json
[
  {
    "attempt": 1,
    "proof_text": "First submission...",
    "submitted_at": "2026-01-23T10:00:00Z",
    "status": "needs_revision"
  },
  {
    "attempt": 2,
    "proof_text": "Revised submission...",
    "submitted_at": "2026-01-24T10:00:00Z",
    "status": "approved"
  }
]
```

---

#### get_submission_history(p_user_id UUID, p_task_id TEXT)
**Purpose:** Retrieve full submission attempt history for a task

**Parameters:**
- `p_user_id` - User UUID
- `p_task_id` - Task identifier

**Returns:** JSONB array of all submission attempts

**What it does:**
1. Fetches `submission_history` from `user_task_progress`
2. Returns array ordered by attempt number
3. Returns empty array `[]` if no submissions exist

---

### Admin Functions

#### is_user_admin(p_email TEXT)
**Purpose:** Check if email is in admin allowlist

**Parameters:**
- `p_email` - Email address to check

**Returns:** BOOLEAN (true if admin, false otherwise)

**What it does:**
1. Checks if `p_email` exists in `admin_users` table
2. Returns true/false

**Security:** SECURITY DEFINER (runs with elevated privileges)

---

#### get_admin_submissions(p_status TEXT)
**Purpose:** Fetch submission queue with user details (admin-only)

**Parameters:**
- `p_status` - Optional filter: 'submitted', 'needs_revision', or NULL for all

**Returns:** TABLE with columns:
- `id`, `user_id`, `task_id`, `level_id`, `status`
- `proof_text`, `proof_url`, `proof_file_url`
- `submitted_at`, `points_earned`
- `user_name`, `user_email`, `user_avatar`

**What it does:**
1. Validates caller is admin via `EXISTS(SELECT 1 FROM admin_users WHERE user_id = auth.uid())`
2. Raises exception if unauthorized
3. Joins `user_task_progress` with `profiles` and `auth.users`
4. Filters by status if provided
5. Returns submissions with user info

**Security:** SECURITY DEFINER, validates admin before returning data

---

#### get_submission_comments(p_submission_id UUID)
**Purpose:** Fetch comment thread for a submission

**Parameters:**
- `p_submission_id` - Submission UUID

**Returns:** TABLE with columns:
- `id`, `comment_text`
- `admin_name`, `admin_email`
- `created_at`, `updated_at`

**What it does:**
1. Joins `submission_comments` with `admin_users` and `profiles`
2. Returns all comments for the submission
3. Ordered by `created_at ASC`

**Security:** SECURITY DEFINER

---

#### get_submission_comment_count(p_submission_id UUID)
**Purpose:** Get total comment count for a submission

**Parameters:**
- `p_submission_id` - Submission UUID

**Returns:** INTEGER (comment count)

**What it does:**
1. Counts rows in `submission_comments` for the submission
2. Returns count

**Security:** SECURITY DEFINER

---

### Onboarding Functions

#### retake_onboarding(p_user_id UUID, p_responses JSONB)
**Purpose:** Calculate placement level based on onboarding quiz responses

**Parameters:**
- `p_user_id` - User UUID
- `p_responses` - JSONB array of question responses with scores

**Returns:** JSON `{ starting_level: 2, total_score: 85 }`

**What it does:**
1. Calculates total score from responses
2. Determines starting level based on score thresholds
3. Inserts record into `onboarding_attempts` table
4. Updates `user_placements` table
5. Updates `profiles.starting_level`
6. Returns placement result

**Score Thresholds:**
- 0-40: Level 1
- 41-60: Level 2
- 61-80: Level 3
- 81-100: Level 4

---

## TODOs & Unknowns

### Missing RPC Functions
- ✅ RESOLVED: `get_submission_history()` documented above
- ✅ RESOLVED: Admin RPC functions documented above

### Unclear Schema Fields
- TODO: `user_task_progress.proof_url` — Exists in RPC returns but unclear if distinct from `proof_file_url`. Possibly legacy. Confirm usage or deprecate.
- TODO: `user_lesson_progress.videos_watched` — JSON field, format undefined. Current code uses `watch_progress` (0-100 percentage). Clarify if `videos_watched` tracks individual video completion.
- TODO: `user_lesson_progress.apply_completed` & `apply_response` — Not used in visible code. Related to lesson "apply" sections. Verify if still active or legacy.
- TODO: `community_*` tables — Schema exists but minimal frontend integration. Status of community features unclear.

### Performance Considerations
- TODO: Denormalized counters in `profiles` (weekly_points, streak_days, etc.) may drift from reality. No visible reconciliation job. Consider periodic sync or event-driven updates.
- TODO: Large `points_ledger` table may grow unbounded. No archival/retention policy defined. May need cleanup strategy.

### Admin System
- TODO: No UI yet for managing admin_users list. Manual SQL insertion required. Build admin onboarding UI?
- TODO: `submission_comments` has no edit permissions for admins (only original author can update). May need comment editing capability.

### Testing & Migration
- TODO: Confirm all migrations applied in target Supabase. Run: `SELECT name FROM schema_migrations WHERE name LIKE '%.sql' ORDER BY name;`
- TODO: Verify RLS policies don't block legitimate queries. Review logs if permission errors occur.

### Schema Versioning
- TODO: No version column in schema itself. Migrations numbered by date. Consider adding schema_version table if frequent rollbacks/compatibility checks needed.

---

## Notes

1. **Server-Side Points Validation:** All points calculations happen in PostgreSQL RPC functions (`complete_lesson_with_points`, `complete_task_with_points`, `check_and_award_level_completion`). Client cannot manipulate points directly.

2. **Idempotency:** Core RPC functions are idempotent—calling twice doesn't award duplicate points. Enforced via:
   - Unique constraints on (user_id, lesson_id) and (user_id, task_id)
   - Conditional logic checking existing status before inserting points

3. **Audit Trail:** `points_ledger` is immutable. Every point transaction is logged with source, reference_id, and timestamp for accountability.

4. **Levels Data:** Hard-coded in migration (see 00_ALL_IN_ONE_SETUP.sql). 9 levels defined, only Levels 1-2 have content (total_lessons/tasks > 0). Levels 3-9 are placeholders.

5. **RLS + SECURITY DEFINER Functions:** RPC functions run with service role privileges (SECURITY DEFINER), bypassing row-level policies. This enables admin approval without users seeing other users' data.

6. **Git Migrations:** All migrations in `supabase/migrations/` are version-controlled. Migrations are applied in order (00_, 20260126000000_, 20260126000001_, etc.).
