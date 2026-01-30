# Task Submission System

**Version:** 1.0
**Last Updated:** 2026-01-26

---

## Table of Contents
1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [Submission Types](#submission-types)
4. [Submission Flow](#submission-flow)
5. [Attempt Tracking](#attempt-tracking)
6. [Admin Review Workflow](#admin-review-workflow)
7. [Code Examples](#code-examples)
8. [Testing](#testing)
9. [File Locations](#file-locations)

---

## Overview

The platform uses a Canvas-style submission system that allows students to submit work for admin review, receive feedback, and resubmit with improvements.

**Key Features:**
- Multiple submission attempts with full history
- Three submission types: text, file, voice (file/voice coming soon)
- Admin approval/rejection workflow
- Comment threads for feedback
- Idempotent submissions (safe to retry)

**Current Status:**
- ✅ **Text submissions** - Fully functional
- ❌ **File uploads** - Disabled with "Coming Soon" message
- ❌ **Voice recording** - Disabled with "Coming Soon" message

---

## Database Schema

### user_task_progress Table

**Purpose:** Tracks task submissions and progress

```sql
CREATE TABLE user_task_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id TEXT NOT NULL,                    -- "build-{lessonId}" or "e1-1", etc.
  level_id INTEGER NOT NULL,
  status TEXT CHECK (status IN ('not_started', 'submitted', 'approved', 'needs_revision')),
  proof_text TEXT,                          -- User's text submission
  proof_url TEXT,                           -- Link submitted as proof
  proof_file_url TEXT,                      -- File URL from storage
  submitted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  is_completed BOOLEAN DEFAULT FALSE,
  points_earned INTEGER DEFAULT 0,
  admin_feedback TEXT,

  -- Submission Attempts
  attempt_number INTEGER DEFAULT 1,         -- Current attempt (1, 2, 3...)
  allowed_attempts INTEGER DEFAULT -1,      -- -1 = unlimited
  submission_history JSONB DEFAULT '[]'::jsonb,  -- Array of all attempts

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id, task_id)
);
```

### submission_history Format

Each attempt is stored in the `submission_history` JSONB array:

```json
[
  {
    "attempt": 1,
    "proof_text": "First submission...",
    "proof_url": null,
    "proof_file_url": null,
    "submitted_at": "2026-01-23T10:00:00Z",
    "status": "needs_revision",
    "admin_feedback": "Please add more detail"
  },
  {
    "attempt": 2,
    "proof_text": "Revised submission with more detail...",
    "proof_url": null,
    "proof_file_url": null,
    "submitted_at": "2026-01-24T10:00:00Z",
    "status": "approved",
    "admin_feedback": null
  }
]
```

---

## Submission Types

### 1. Text Submissions (ENABLED ✅)

**Use Cases:**
- Written responses
- Reflections
- Planning documents
- Essays

**How It Works:**
```typescript
await submitTask({
  taskId: 'task-1-1',
  levelId: 1,
  proofText: 'My submission text here...'
});
```

**Database:**
- Stored in `proof_text` column
- Available immediately to admins
- No additional setup required

### 2. File Uploads (DISABLED ❌)

**Use Cases:**
- PDFs
- Images
- Documents
- Presentations

**Current Status:** UI shows "Coming Soon" message

**To Enable:**
1. Set up Supabase Storage (see `docs/storage.md`)
2. Implement file upload in `handleBuildActionSubmit`
3. Remove disabled flags from file type buttons
4. Update `proofFileUrl` field in `submitTask()`

### 3. Voice Recording (DISABLED ❌)

**Use Cases:**
- Verbal reflections
- Practice presentations
- Audio testimonials

**Current Status:** UI shows "Coming Soon" message

**To Enable:**
1. Implement browser audio recording API
2. Upload audio to Supabase Storage
3. Remove disabled flags from voice type buttons
4. Update `proofFileUrl` field with audio URL

---

## Submission Flow

### Student Submission

```
1. Student navigates to lesson with build action
   ↓
2. Scrolls to "Build Action" section
   ↓
3. Selects submission type (Write, Record, Upload Files)
   ↓
4. Types text in textarea (if Write selected)
   ↓
5. Clicks "Submit Build Action"
   ↓
6. System calls submitTask() with proof_text
   ↓
7. Database record created/updated:
   - status: 'submitted'
   - attempt_number: 1 (or increments if resubmission)
   - submission_history: Updated with new attempt
   ↓
8. Success toast: "Your submission has been recorded and is pending review"
```

### Admin Review

```
1. Admin navigates to /admin/review
   ↓
2. Sees pending submissions in queue
   ↓
3. Expands submission card
   ↓
4. Reads proof_text, views user info
   ↓
5. Admin can:
   - Add comment
   - Approve → Awards 100 points, marks complete
   - Request revision → Sets status to 'needs_revision', adds feedback
```

### Student Resubmission

```
1. Student sees "needs_revision" status on task
   ↓
2. Reads admin feedback
   ↓
3. Makes improvements
   ↓
4. Resubmits task
   ↓
5. System:
   - Increments attempt_number (2, 3, ...)
   - Appends to submission_history
   - Keeps previous attempts for reference
   ↓
6. Admin reviews new submission (attempt #2)
```

---

## Attempt Tracking

### Unlimited Attempts

By default, tasks allow unlimited attempts (`allowed_attempts = -1`):

```typescript
// Student can submit as many times as needed
await submitTask({ taskId: 'task-1-1', levelId: 1, proofText: 'Attempt 1' });
await submitTask({ taskId: 'task-1-1', levelId: 1, proofText: 'Attempt 2' });
await submitTask({ taskId: 'task-1-1', levelId: 1, proofText: 'Attempt 3' });
// All attempts stored in submission_history
```

### Limited Attempts (Future)

To limit attempts, set `allowed_attempts`:

```sql
UPDATE user_task_progress
SET allowed_attempts = 3
WHERE task_id = 'task-1-1';
```

Then the RPC function will reject submissions beyond the limit.

### Viewing Attempt History

```typescript
// Get full submission history
const history = await progressService.getSubmissionHistory(userId, taskId);

// Returns:
// [
//   { attempt: 1, proof_text: '...', status: 'needs_revision', ... },
//   { attempt: 2, proof_text: '...', status: 'approved', ... }
// ]
```

---

## Admin Review Workflow

### Get Submissions

```typescript
// All pending submissions
const { data: pending } = await supabase.rpc('get_admin_submissions', {
  p_status: 'submitted'
});

// All needing revision
const { data: revisions } = await supabase.rpc('get_admin_submissions', {
  p_status: 'needs_revision'
});

// All submissions (any status)
const { data: all } = await supabase.rpc('get_admin_submissions', {
  p_status: null
});
```

### Approve Submission

```typescript
await adminService.approveSubmission({
  submissionId: 'uuid-here',
  userId: 'user-uuid',
  taskId: 'task-1-1',
  levelId: 1
});

// Backend:
// 1. Calls complete_task_with_points() RPC
// 2. Sets status = 'approved'
// 3. Awards 100 points (idempotent)
// 4. Updates total_points in profiles
// 5. Checks for level completion bonus
```

### Request Revision

```typescript
await adminService.requestRevision({
  submissionId: 'uuid-here',
  comment: 'Please provide more detail on step 2'
});

// Backend:
// 1. Adds comment to submission_comments table
// 2. Sets status = 'needs_revision'
// 3. Student can see feedback and resubmit
```

### Add Comment

```typescript
await adminService.addComment({
  submissionId: 'uuid-here',
  text: 'Great work! Just one clarification...'
});

// Backend:
// 1. Inserts into submission_comments table
// 2. Links to admin_user_id
// 3. Appears in comment thread
```

---

## Code Examples

### Submit Task (Student)

```typescript
import { useProgressV2 as useProgress } from '@/hooks/useProgressV2';

function LessonPage() {
  const { submitTask } = useProgress();
  const [submissionText, setSubmissionText] = useState('');

  const handleSubmit = async () => {
    try {
      await submitTask({
        taskId: 'build-1-orientation',
        levelId: 1,
        proofText: submissionText
      });

      toast.success('Submission recorded and pending review');
    } catch (error) {
      toast.error('Submission failed');
    }
  };

  return (
    <div>
      <textarea
        value={submissionText}
        onChange={(e) => setSubmissionText(e.target.value)}
        placeholder="Type your response..."
      />
      <button onClick={handleSubmit}>
        Submit Build Action
      </button>
    </div>
  );
}
```

### View Submissions (Admin)

```typescript
import { useAdminSubmissions } from '@/hooks/useAdminSubmissions';

function AdminReviewPage() {
  const { data: submissions, isLoading } = useAdminSubmissions('submitted');

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      {submissions?.map(sub => (
        <SubmissionCard key={sub.id} submission={sub} />
      ))}
    </div>
  );
}
```

### Review Submission (Admin)

```typescript
import { useAdminMutations } from '@/hooks/useAdminMutations';

function SubmissionCard({ submission }) {
  const { approveSubmission, requestRevision } = useAdminMutations();

  const handleApprove = async () => {
    await approveSubmission.mutateAsync({
      submissionId: submission.id,
      userId: submission.user_id,
      taskId: submission.task_id,
      levelId: submission.level_id
    });
  };

  const handleRevision = async (comment: string) => {
    await requestRevision.mutateAsync({
      submissionId: submission.id,
      comment
    });
  };

  return (
    <div>
      <h3>{submission.user_name}</h3>
      <p>{submission.proof_text}</p>

      <button onClick={handleApprove}>
        Approve & Award Points
      </button>
      <button onClick={() => handleRevision('Please add more detail')}>
        Request Revision
      </button>
    </div>
  );
}
```

---

## Testing

### Test Text Submission

1. Navigate to any lesson with a build action
2. Scroll to "Build Action" section
3. Type text in textarea
4. Click "Submit Build Action"
5. Should see: "Build Action Submitted!" toast

**Verify in database:**
```sql
SELECT * FROM user_task_progress
WHERE task_id = 'build-1-orientation'
AND user_id = 'YOUR_USER_ID';
```

**Expected:**
- `status = 'submitted'`
- `proof_text = your text`
- `attempt_number = 1`
- `submission_history` contains one attempt

### Test Multiple Attempts

1. Submit task once
2. Request revision as admin
3. Submit task again (with different text)
4. Check database:

```sql
SELECT
  attempt_number,
  submission_history
FROM user_task_progress
WHERE task_id = 'build-1-orientation'
AND user_id = 'YOUR_USER_ID';
```

**Expected:**
- `attempt_number = 2`
- `submission_history` contains 2 attempts

### Test Admin Approval

1. Submit task as student
2. Login as admin
3. Go to `/admin/review`
4. Find submission in queue
5. Click "Approve & Award Points"

**Verify:**
```sql
SELECT
  status,
  is_completed,
  points_earned
FROM user_task_progress
WHERE task_id = 'build-1-orientation'
AND user_id = 'STUDENT_USER_ID';
```

**Expected:**
- `status = 'approved'`
- `is_completed = true`
- `points_earned = 100`

---

## File Locations

### Migrations
- `supabase/migrations/06-submission-attempts/20260123000000_add_submission_attempts.sql`

### Services
- `src/services/progressService.ts` - `submitTask()`, `getSubmissionHistory()`
- `src/services/adminService.ts` - Admin review functions

### Hooks
- `src/hooks/useProgressV2.ts` - `submitTask` for students
- `src/hooks/useAdminSubmissions.ts` - Fetch submission queue
- `src/hooks/useAdminMutations.ts` - Admin actions

### Pages
- `src/pages/Lesson.tsx` - Student submission UI (build actions)
- `src/pages/AdminReviewPage.tsx` - Admin review queue

### Components
- `src/components/dashboard/SubmissionHistory.tsx` - History viewer

---

**End of Documentation**
