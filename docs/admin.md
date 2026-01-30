# Admin System Documentation

**Version:** 1.0
**Last Updated:** 2026-01-26

---

## Table of Contents
1. [Overview](#overview)
2. [Quick Start (5 Minutes)](#quick-start-5-minutes)
3. [Admin Auth Flow](#admin-auth-flow)
4. [Database Schema](#database-schema)
5. [Admin UI & Features](#admin-ui--features)
6. [Task Management](#task-management)
7. [RPC Functions](#rpc-functions)
8. [Security Model](#security-model)
9. [Troubleshooting](#troubleshooting)
10. [File Locations](#file-locations)

---

## Overview

The admin system provides a secure authorization framework for platform administrators to review student task submissions, manage users, and view cohort analytics.

**Key Capabilities:**
- Review and approve/reject student task submissions
- Add feedback comments to submissions
- Search and view detailed user progress
- View cohort-level statistics and analytics
- Toggle admin view on/off while maintaining privileges

**Security Model:**
- Email-based allowlist authorization
- Row Level Security (RLS) policies on all admin tables
- Server-side validation via PostgreSQL RPC functions
- Client-side hooks prevent unauthorized access to admin routes

**UI Features:**
- Purple "ADMIN" badge in top-left corner (click to toggle view)
- Admin Tools section in sidebar (Review Queue, User Lookup, Cohort Stats)
- Real-time submission queue with auto-refresh

---

## Quick Start (5 Minutes)

### Step 1: Run Database Migration

**Option A: Supabase Dashboard (Recommended)**
1. Go to Supabase Dashboard → SQL Editor
2. Open file: `supabase/migrations/07-admin-system/20260126000000_admin_system.sql`
3. Copy entire contents
4. Paste into SQL Editor and click "Run"
5. Verify: Should see success message

**Option B: Supabase CLI**
```bash
supabase db push
```

### Step 2: Add First Admin User

In Supabase Dashboard → SQL Editor, run:

```sql
INSERT INTO admin_users (user_id, email, created_by)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL@example.com'),
  'YOUR_EMAIL@example.com',
  (SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL@example.com')
);
```

**Verify admin was added:**
```sql
SELECT * FROM admin_users;
```

### Step 3: Deploy Frontend

```bash
npm run build
# Deploy dist/ to your hosting platform
```

### Step 4: Verify Installation

1. **Login as admin user** (use the email you added in Step 2)
2. **Check sidebar** - Should see "Admin Tools" section at top
3. **Check badge** - Should see purple "ADMIN" badge in top-left corner
4. **Test authorization** - Click "Review Queue", should load without errors

---

## Admin Auth Flow

### Authorization Process

```
1. User logs in via Supabase Auth
   ↓
2. useAdminAuth() hook calls is_user_admin() RPC function
   ↓
3. PostgreSQL checks if user's email exists in admin_users table
   ↓
4. If found: Returns TRUE → Admin access granted
   If not found: Returns FALSE → Redirect to dashboard
   ↓
5. AdminRoute wrapper protects admin-only pages
   ↓
6. Admin badge appears in top-left corner
   ↓
7. Admin Tools section appears in sidebar
```

### Hook Implementation

```typescript
// src/hooks/useAdminAuth.ts
const { data: isAdmin } = useQuery({
  queryKey: ['admin-auth', user?.email],
  queryFn: async () => {
    if (!user?.email) return false;
    return await adminService.checkAdminStatus(user.email);
  },
  staleTime: 5 * 60 * 1000, // Cache for 5 minutes
});
```

### Route Protection

```typescript
// src/components/AdminRoute.tsx
export function AdminRoute({ children }: AdminRouteProps) {
  const { data: isAdmin, isLoading } = useAdminAuth();

  if (isLoading) return <LoadingSpinner />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
}
```

---

## Database Schema

### admin_users Table

**Purpose:** Email allowlist for admin authorization

```sql
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_admin_users_email ON admin_users(email);
```

**Adding an admin:**
```sql
INSERT INTO admin_users (user_id, email, created_by)
SELECT id, email, id
FROM auth.users
WHERE email = 'admin@example.com';
```

**Removing an admin:**
```sql
DELETE FROM admin_users WHERE email = 'admin@example.com';
```

**RLS Policy:**
```sql
CREATE POLICY "Admins can view admin list"
  ON admin_users FOR SELECT
  USING (user_id = auth.uid());
```

### submission_comments Table

**Purpose:** Threaded feedback on task submissions

```sql
CREATE TABLE submission_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES user_task_progress(id) ON DELETE CASCADE,
  admin_user_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_submission_comments_submission_id ON submission_comments(submission_id);
```

**RLS Policies:**
```sql
-- View comments if you're the submission owner or an admin
CREATE POLICY "View comments if owner or admin"
  ON submission_comments FOR SELECT
  USING (
    EXISTS(
      SELECT 1 FROM user_task_progress utp
      WHERE utp.id = submission_id
      AND (utp.user_id = auth.uid() OR EXISTS(SELECT 1 FROM admin_users WHERE email = auth.jwt()->>'email'))
    )
  );

-- Only admins can create comments
CREATE POLICY "Admins can create comments"
  ON submission_comments FOR INSERT
  WITH CHECK (EXISTS(SELECT 1 FROM admin_users WHERE email = auth.jwt()->>'email'));
```

### Tables Admins Can View

| Table | Access | Purpose |
|-------|--------|---------|
| `profiles` | Read | User info, points, level |
| `user_lesson_progress` | Read | Completed lessons |
| `user_task_progress` | Read/Write (via RPC) | Task submissions, status |
| `submission_comments` | Read/Write | Admin feedback threads |
| `user_badges` | Read | Earned badges |
| `points_ledger` | Indirect | Audit trail for points |

---

## Admin UI & Features

### Admin Badge

**Location:** Top-left corner, fixed position

**States:**
| State | Color | Icon | Text | Tooltip |
|-------|-------|------|------|---------|
| Admin View ON | Purple | Shield | ADMIN | "Click to hide admin tools" |
| Admin View OFF | Gray | ShieldOff | USER | "Click to show admin tools" |

**Click to Toggle:**
- Toggle between admin view (tools visible) and user view (clean interface)
- Useful for testing student experience without creating a test account
- Admin privileges remain intact, only UI visibility changes

**Code Location:** `src/components/AdminBadge.tsx`

### Admin Tools Sidebar Section

**Visibility:** Only shows when `isAdmin && isAdminViewEnabled`

**Links:**
1. **Review Queue** - Shows pending count badge
2. **User Lookup** - Search users by name/email
3. **Cohort Stats** - Analytics dashboard

### Admin Pages

#### 1. Review Queue (`/admin/review`)

**Features:**
- Three status filters: Pending Review, Needs Revision, All
- Stats cards showing counts
- Expandable submission cards with:
  - User info and avatar
  - Task details from levels data
  - Proof text/URL/file display
  - Comment thread component
  - Add comment textarea
  - Action buttons: Add Comment, Approve & Award Points, Request Revision
- Auto-refresh every 30 seconds

**Code Location:** `src/pages/AdminReviewPage.tsx`

#### 2. User Lookup (`/admin/users`)

**Features:**
- Debounced search by name or email (min 3 characters)
- User cards with avatar, name, email, points
- Detailed view with tabs:
  - **Overview:** Profile info, total points, lessons completed, tasks approved
  - **Progress:** Completed lessons list
  - **Submissions:** All task submissions with status badges

**Code Location:** `src/pages/AdminUsersPage.tsx`

#### 3. Cohort Stats (`/admin/stats`)

**Features:**
- Metrics cards:
  - Total Users
  - Active Users (30 days)
  - Pending Submissions
  - Needs Revision Count
- This Week's Activity section
- Review Performance metrics
- Placeholder for future advanced analytics

**Code Location:** `src/pages/AdminStatsPage.tsx`

#### 4. Debug Page (`/admin/debug`)

**Features:**
- NOT wrapped in AdminRoute (accessible to all for self-diagnosis)
- Step-by-step authorization checks:
  1. User authentication status
  2. Email from JWT token
  3. Admin users table lookup
  4. `is_user_admin()` RPC test
  5. `get_admin_submissions()` RPC test
- Shows detailed error messages and SQL fix suggestions

**Code Location:** `src/pages/AdminDebugPage.tsx`

---

## Task Management

### Review Queue Workflow

**Fetch submissions:**
```typescript
// Get pending submissions
const { data: submissions } = useAdminSubmissions('submitted');

// Get all submissions needing revision
const { data: revisions } = useAdminSubmissions('needs_revision');

// Get all submissions (any status)
const { data: all } = useAdminSubmissions();
```

### Add Comment

```typescript
const { addComment } = useAdminMutations();

await addComment.mutateAsync({
  submissionId: 'uuid-here',
  text: 'Great work! Please clarify the third step.'
});
```

**Backend Flow:**
1. Fetches current user from Supabase Auth
2. Looks up `admin_user_id` from `admin_users` table
3. Inserts comment into `submission_comments` table
4. Invalidates React Query cache for comment thread

### Approve Submission

```typescript
const { approveSubmission } = useAdminMutations();

await approveSubmission.mutateAsync({
  submissionId: 'uuid-here',
  userId: 'user-uuid',
  taskId: 'task-1-1',
  levelId: 1
});
```

**Backend Flow:**
1. Calls `complete_task_with_points()` RPC function
2. Sets `status = 'approved'` and `is_completed = true`
3. Awards 100 points (idempotent - won't award twice)
4. Updates user's `total_points` in profiles table
5. Checks if level is complete and awards level completion bonus if applicable

### Request Revision

```typescript
const { requestRevision } = useAdminMutations();

await requestRevision.mutateAsync({
  submissionId: 'uuid-here',
  comment: 'Please provide more detail on step 2'
});
```

**Backend Flow:**
1. Adds comment via `adminService.addComment()`
2. Sets `status = 'needs_revision'` in `user_task_progress` table
3. Student can resubmit task with updates

---

## RPC Functions

### is_user_admin(p_email TEXT)

**Purpose:** Check if email is in admin allowlist

**Parameters:**
- `p_email` (TEXT) - Email address to check

**Returns:** BOOLEAN

**Usage:**
```typescript
const { data } = await supabase.rpc('is_user_admin', {
  p_email: 'admin@example.com'
});
```

**Security:** SECURITY DEFINER (runs with elevated privileges)

---

### get_admin_submissions(p_status TEXT)

**Purpose:** Fetch submission queue with user details

**Parameters:**
- `p_status` (TEXT, optional) - Filter by status ('submitted', 'needs_revision', or NULL for all)

**Returns:** TABLE with columns:
- `id`, `user_id`, `task_id`, `level_id`, `status`
- `proof_text`, `proof_url`, `proof_file_url`
- `submitted_at`, `points_earned`
- `user_name`, `user_email`, `user_avatar`

**Usage:**
```typescript
const { data } = await supabase.rpc('get_admin_submissions', {
  p_status: 'submitted'
});
```

**Security:**
- SECURITY DEFINER (runs with elevated privileges)
- Validates caller is admin via `EXISTS(SELECT 1 FROM admin_users WHERE user_id = auth.uid())`
- Raises exception if unauthorized

---

### get_submission_comments(p_submission_id UUID)

**Purpose:** Fetch comment thread for a submission

**Parameters:**
- `p_submission_id` (UUID) - Submission ID

**Returns:** TABLE with columns:
- `id`, `comment_text`
- `admin_name`, `admin_email`
- `created_at`, `updated_at`

**Security:** SECURITY DEFINER

---

### get_submission_comment_count(p_submission_id UUID)

**Purpose:** Get total comment count for a submission

**Parameters:**
- `p_submission_id` (UUID) - Submission ID

**Returns:** INTEGER

**Security:** SECURITY DEFINER

---

## Security Model

### Row Level Security (RLS)

**admin_users Table:**
```sql
-- Admins can view the admin list (checks user_id directly)
CREATE POLICY "Admins can view admin list"
  ON admin_users FOR SELECT
  USING (user_id = auth.uid());
```
**Why:** Checks `user_id` directly instead of calling `is_user_admin()` to avoid infinite recursion.

**submission_comments Table:**
- View: Submission owner or admin
- Insert: Admins only
- Update: Comment author only

**user_task_progress Table:**
- Users can view/update their own progress
- Admins access via SECURITY DEFINER RPC functions

### RPC Security

All admin RPC functions use `SECURITY DEFINER`:
- Runs with elevated privileges (bypasses RLS)
- **Critical:** Must validate caller is admin BEFORE returning data
- Example validation:
  ```sql
  IF NOT EXISTS(SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;
  ```

### Client-Side Protection

**Route Protection:**
- All admin routes wrapped in `<AdminRoute>` component (except `/admin/debug`)
- Redirects non-admins to `/dashboard` with toast notification
- Prevents UI access but **not** a security boundary (security is server-side)

**Important:** Client-side checks are for UX only. Real security is enforced by:
1. RLS policies on tables
2. Admin validation in RPC functions
3. Supabase Auth JWT verification

---

## Troubleshooting

### "Access Denied" Error

**Cause:** Database cannot verify you're an admin

**Fix:**

1. **Verify migration ran:**
   ```sql
   SELECT tablename FROM pg_tables
   WHERE schemaname = 'public' AND tablename = 'admin_users';
   ```
   Should return one row. If empty, re-run migration.

2. **Check if you're added as admin:**
   ```sql
   SELECT * FROM admin_users;
   ```
   Should show your email. If empty, run Step 2 from Quick Start.

3. **Verify email matches:**
   ```sql
   -- Check JWT email
   SELECT auth.jwt()->>'email' as jwt_email;

   -- Check admin_users
   SELECT email FROM admin_users;

   -- If they don't match, update admin_users:
   UPDATE admin_users
   SET email = 'email-from-jwt@example.com'
   WHERE email = 'old-email@example.com';
   ```

### Admin Badge Not Showing

**Fix:**
1. Hard refresh browser (Cmd+Shift+R / Ctrl+Shift+R)
2. Verify build includes latest code:
   ```bash
   npm run build
   # Check dist/assets/ has recent timestamp
   ```

### Submissions Not Appearing

**Fix:**
1. Check database:
   ```sql
   SELECT * FROM user_task_progress WHERE status = 'submitted';
   ```
2. Submit a test task as a student
3. Verify task has `proof_text`, `proof_url`, or `proof_file_url`

### "RPC function not found"

**Fix:**
1. Re-run migration
2. Verify functions exist:
   ```sql
   SELECT routine_name
   FROM information_schema.routines
   WHERE routine_schema = 'public'
   AND routine_name LIKE '%admin%';
   ```
   Should see: `is_user_admin`, `get_admin_submissions`, `get_submission_comments`

---

## File Locations

### Migrations
- `supabase/migrations/07-admin-system/20260126000000_admin_system.sql`

### Services
- `src/services/adminService.ts`

### Hooks
- `src/hooks/useAdminAuth.ts`
- `src/hooks/useAdminSubmissions.ts`
- `src/hooks/useAdminMutations.ts`
- `src/hooks/useAdminUsers.ts`
- `src/hooks/useAdminStats.ts`

### Pages
- `src/pages/AdminReviewPage.tsx`
- `src/pages/AdminUsersPage.tsx`
- `src/pages/AdminStatsPage.tsx`
- `src/pages/AdminDebugPage.tsx`

### Components
- `src/components/AdminRoute.tsx`
- `src/components/AdminBadge.tsx`
- `src/components/admin/SubmissionCommentThread.tsx`

### Contexts
- `src/contexts/AdminViewContext.tsx`

---

## Common SQL Queries

**List all pending submissions:**
```sql
SELECT
  utp.id,
  utp.task_id,
  utp.level_id,
  p.full_name,
  au.email,
  utp.submitted_at
FROM user_task_progress utp
JOIN profiles p ON p.id = utp.user_id
JOIN auth.users au ON au.id = utp.user_id
WHERE utp.status = 'submitted'
ORDER BY utp.submitted_at DESC;
```

**Count submissions by status:**
```sql
SELECT status, COUNT(*) as count
FROM user_task_progress
WHERE status IS NOT NULL
GROUP BY status;
```

**Find users with most pending submissions:**
```sql
SELECT
  p.full_name,
  au.email,
  COUNT(*) as pending_count
FROM user_task_progress utp
JOIN profiles p ON p.id = utp.user_id
JOIN auth.users au ON au.id = utp.user_id
WHERE utp.status = 'submitted'
GROUP BY p.full_name, au.email
ORDER BY pending_count DESC;
```

---

**End of Documentation**
