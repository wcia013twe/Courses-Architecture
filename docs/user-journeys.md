# User Journeys - Version 1.0

Exact execution chains for core user actions. Raw data flow, no abstraction.

## 1. Watch a Video

**Trigger:** User clicks video area or unmutes/pauses video in iframe

**Step-by-Step Chain:**
1. **src/pages/Lesson.tsx** - `handleVideoInteraction()` fires on `onClick`
2. **React State** - `setWatchedVideos()` updates local Set with video ID
3. **useEffect** - loads saved videos from `lessonProgress` query on mount
4. **Check:** `allVideosWatched` computed: `lesson.videos.every(v => watchedVideos.has(v.id))`
5. **UI Update** - CheckCircle2 icon appears next to video title; "Complete Lesson" button enables when all conditions met

**Data Written**
- Table: `user_lesson_progress`
- Columns: `videos_watched` (JSON array of video IDs)
- RLS: WHERE user_id = authenticated user ID

**UI Update**
- Watched video gets green CheckCircle2 icon
- Video count updates: "X of Y watched"
- "Complete Lesson" button enables if all other requirements met (apply, build action)

**Failure Modes**
- Video URL invalid → "Video unavailable" fallback
- Transcript fetch fails → "Transcript coming soon" fallback

---

## 2. Complete a Journal Entry

**Trigger:** User fills textarea and clicks "Save to Operator Journal" or "Save Entry" in modal

**Step-by-Step Chain**
1. **src/pages/Lesson.tsx** - `handleSaveJournalEntry()` invoked
2. **src/hooks/useJournal.ts** - `saveEntry()` mutation called with `{ promptIndex, entryText, title }`
3. **src/services/journalService.ts** - `saveJournalEntry()` executes upsert query
4. **Supabase Edge** - UPSERT to `user_journal_entries` table (conflict on user_id, lesson_id, prompt_index)
5. **React Query** - `onSuccess()` invalidates `['journal-entries', user.id, lessonId]`
6. **UI Update** - "Save to Operator Journal" button changes to "Saved" with CheckCircle2 icon; dialog closes

**Data Written**
- Table: `user_journal_entries`
- Columns: `user_id`, `lesson_id`, `prompt_index`, `entry_text`, `title`, `entry_type` ('reflection'), `updated_at`
- RLS: user_id must equal authenticated user ID

**UI Update**
- Button text toggles: "Save to Operator Journal" → "Saved"
- CheckCircle2 icon appears on saved prompt in list
- Toast: "Journal entry saved"
- Modal closes on save

**Failure Modes**
- Table doesn't exist → graceful return empty array (no error)
- Conflict during upsert → no duplicate entries created

---

## 3. Complete a Task / Assignment

**Trigger:** User submits text in build action textarea and clicks "Submit" button

**Step-by-Step Chain**
1. **src/pages/Lesson.tsx** - `handleBuildActionSubmit()` validates text input
2. **useProgressV2()** - `submitTask()` called with `{ taskId, levelId, proofText }`
3. **src/hooks/useProgressMutations.ts** - `useSubmitTask()` mutation executes
4. **src/services/progressService.ts** - `submitTaskForReview()` calls RPC
5. **Supabase RPC** - `submit_task_for_review(p_user_id, p_task_id, p_level_id, p_proof_text)`
6. **Database** - Inserts row in `user_task_progress` with status='submitted'
7. **React Query** - `onSuccess()` invalidates `['task-progress', userId]`
8. **UI Update** - Button changes to "Submit Another"; CheckCircle2 badge appears; toast "Task Submitted!"

**Data Written**
- Table: `user_task_progress`
- Columns: `user_id`, `task_id`, `status` ('submitted'), `proof_text`, `submitted_at`
- RLS: user_id must equal authenticated user ID

**UI Update**
- "Submit" button becomes "Submit Another"
- CheckCircle2 + "Submission recorded" message appears
- Toast: "Your submission has been recorded and is pending review"
- Button state remains active for re-submission

**Failure Modes**
- RPC doesn't exist (error code 42883) → returns default success response (no points)
- Network error → error toast, user can retry
