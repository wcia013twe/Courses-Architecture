# "My Directory" Feature Design

**Date:** 2026-01-26
**Status:** Design Phase
**Feature:** Comprehensive user directory for resources, submissions, and artifacts

---

## Overview

Create a "My Directory" tab that provides users with a comprehensive, organized view of:
1. **Resources** - Course materials (PDFs, links, videos) from lessons
2. **My Submissions** - All task submissions with status tracking
3. **My Notes & Files** - User-uploaded extra artifacts and personal files

The directory uses a folder-like structure organized by level, showing only unlocked/accessible levels.

---

## User Requirements

### Primary Purpose
- **Portfolio view**: Showcase completed work and progress
- **Resource library**: Quick access to course materials
- **Workspace**: Manage ongoing submissions and personal files

### Key Capabilities
- Users can upload additional files/notes beyond required tasks
- Each level acts as a container with three sections
- Only unlocked levels are visible
- Folder-like UI structure for intuitive navigation

---

## Architecture

### Navigation
- **Location**: Main sidebar, between "My Journal" and "Community Feed"
- **Route**: `/directory`
- **Layout**: `DashboardLayout` (includes sidebar, header, footer)
- **Component**: `DirectoryPage.tsx`

### Data Sources

#### 1. Level Resources (Static Data)
```typescript
Source: src/data/levels/*.ts
Filter: User's unlocked levels only
Data: lesson.resources[] arrays
Types: PDF, DOC, LINK, VIDEO
```

#### 2. User Submissions (Database)
```typescript
Source: user_task_progress table
Filter: WHERE user_id = current_user
Include: proof_text, proof_file_url, submission_history
Statuses: submitted, approved, needs_revision
Group by: level_id
```

#### 3. User Artifacts (New Database Table)
```typescript
Table: user_artifacts
Columns:
  - id (UUID, primary key)
  - user_id (UUID, references auth.users)
  - level_id (INTEGER)
  - file_name (TEXT)
  - file_url (TEXT)
  - file_type (TEXT)
  - file_size (INTEGER)
  - notes (TEXT, optional)
  - created_at (TIMESTAMPTZ)
Constraints: UNIQUE(user_id, level_id, file_name)
Storage: user-artifacts/{user_id}/{level_id}/{filename}
```

---

## UI Structure

### Page Layout
```
┌─────────────────────────────────────┐
│ My Directory                        │
│ [Future: Search/Filter Bar]         │
├─────────────────────────────────────┤
│                                     │
│ ▾ Level 1: Foundation              │
│   ┌───────────────────────────────┐│
│   │ 📚 Resources (5)              ││
│   │   📄 WHY Discovery Worksheet  ││
│   │   🔗 Foundation Guide         ││
│   │   🎥 Orientation Video        ││
│   ├───────────────────────────────┤│
│   │ 📝 My Submissions (3)         ││
│   │   ✅ Task 1.1: Witness Moment ││
│   │   ⏳ Task 1.2: Why Statement  ││
│   │   📌 Task 1.3: Eligibility    ││
│   ├───────────────────────────────┤│
│   │ 📁 My Notes & Files (2)       ││
│   │   personal-notes.pdf (245 KB) ││
│   │   research-doc.docx (1.2 MB)  ││
│   │   [+ Upload File]             ││
│   └───────────────────────────────┘│
│                                     │
│ ▸ Level 2: Proof of Concept        │
│                                     │
└─────────────────────────────────────┘
```

### Visual Components

#### Level Accordion
- Component: shadcn `Accordion`
- Header: Level number + name, total item count
- Default state: First unlocked level expanded
- Icon: Chevron indicates expand/collapse

#### Section Cards

**Resource Cards**
```
┌────────────────────────────┐
│ 📄 Resource Title          │
│ [PDF] [View] [Download]    │
└────────────────────────────┘
```

**Submission Cards**
```
┌─────────────────────────────────┐
│ Task 1.2: Why Statement         │
│ [✅ Approved] Jan 15, 2026      │
│ [View Submission]               │
└─────────────────────────────────┘
```

**Artifact Cards**
```
┌─────────────────────────────────┐
│ 📎 personal-notes.pdf           │
│ 245 KB • Jan 16, 2026          │
│ [View] [Delete]                 │
└─────────────────────────────────┘
```

#### Status Badges
- **Approved**: Green badge with checkmark `✅`
- **Submitted**: Blue badge with clock `⏳`
- **Needs Revision**: Orange badge with alert `📌`

#### Empty States
- "No resources yet" - When level has no lesson resources
- "No submissions yet" - When user hasn't submitted tasks
- "No files uploaded" - With prominent "+ Upload your first file" button

---

## Component Hierarchy

```
DirectoryPage.tsx
├── DirectoryHeader
│   └── Title + optional stats
├── EmptyState (if no unlocked levels)
└── DirectoryAccordion[] (for each unlocked level)
    ├── LevelHeader
    │   ├── Level name
    │   ├── Item counts
    │   └── Expand/collapse toggle
    └── LevelContent
        ├── ResourcesSection
        │   └── ResourceCard[]
        ├── SubmissionsSection
        │   └── SubmissionCard[]
        └── ArtifactsSection
            ├── UploadButton
            └── ArtifactCard[]
```

### New Components to Create

1. **`src/pages/DirectoryPage.tsx`**
   - Main container page
   - Fetches data via `useDirectory()` hook
   - Handles loading/error states

2. **`src/components/directory/DirectoryAccordion.tsx`**
   - Level accordion wrapper
   - Manages expand/collapse state
   - Shows level header with counts

3. **`src/components/directory/ResourceCard.tsx`**
   - Displays static course resources
   - Shows file type icons
   - Handles external links

4. **`src/components/directory/SubmissionCard.tsx`**
   - Displays task submissions
   - Shows status badges
   - Opens submission viewer modal

5. **`src/components/directory/ArtifactCard.tsx`**
   - Displays user-uploaded files
   - Shows file metadata (size, date)
   - Handles view/delete actions

6. **`src/components/directory/UploadArtifactDialog.tsx`**
   - File upload modal/drawer
   - File picker + optional notes field
   - Upload progress indicator

7. **`src/components/directory/SubmissionViewerModal.tsx`**
   - Full submission detail view
   - Shows submission history
   - Displays admin feedback
   - Resubmit option if needed

---

## Data Layer

### New Hook: `useDirectory()`

**Location:** `src/hooks/useDirectory.ts`

**Returns:**
```typescript
{
  levels: DirectoryLevel[],
  isLoading: boolean,
  error: Error | null,
  uploadArtifact: (levelId: number, file: File, notes?: string) => Promise<void>,
  deleteArtifact: (artifactId: string) => Promise<void>,
  refetch: () => void
}

interface DirectoryLevel {
  levelId: number
  levelName: string
  levelDescription: string
  isUnlocked: boolean
  resources: Resource[]      // From levels.ts
  submissions: Submission[]  // From user_task_progress
  artifacts: Artifact[]      // From user_artifacts
  totalItems: number
}
```

**Data Aggregation Logic:**
1. Get user's unlocked levels from `PlatformContext`
2. For each unlocked level:
   - Extract resources from `levels.ts` data
   - Query `user_task_progress` for submissions
   - Query `user_artifacts` for uploaded files
3. Combine and return structured data

### New Service: `artifactService.ts`

**Location:** `src/services/artifactService.ts`

**Functions:**
```typescript
// Upload artifact to Supabase Storage + insert DB record
async function uploadArtifact(
  userId: string,
  levelId: number,
  file: File,
  notes?: string
): Promise<Artifact>

// Delete artifact from Storage + DB
async function deleteArtifact(
  artifactId: string
): Promise<void>

// Get all artifacts for a user + level
async function getArtifacts(
  userId: string,
  levelId: number
): Promise<Artifact[]>

// Get artifact download URL
async function getArtifactUrl(
  fileUrl: string
): Promise<string>
```

---

## User Actions & Interactions

### Resource Actions
- **View**: Opens external link in new tab (for links/videos)
- **Download**: Downloads file to user's device (for PDFs/docs)

### Submission Actions
- **View**: Opens `SubmissionViewerModal` showing:
  - Full submission content (text or file)
  - Current status
  - Admin feedback (if any)
  - Submission history (all attempts)
- **Resubmit**: If status is "needs_revision"
  - Opens resubmission form
  - Pre-fills with previous content
  - Allows editing and resubmitting

### Artifact Actions
- **View**:
  - For images: Opens preview modal
  - For other files: Downloads file
- **Delete**:
  - Shows confirmation dialog
  - Removes from Supabase Storage
  - Deletes database record
- **Edit notes** (future enhancement):
  - Inline text field for adding context

### Upload Flow
1. User clicks "+ Upload File" in "My Notes & Files"
2. `UploadArtifactDialog` opens
3. User selects file via file picker
4. Optional: Add notes/description
5. Click "Upload"
6. Progress indicator shows upload status
7. File uploads to `user-artifacts/{userId}/{levelId}/{filename}`
8. Database record inserted
9. Success toast notification
10. UI refreshes to show new artifact

---

## Database Migration

### Migration File
**Location:** `supabase/migrations/08-user-artifacts/20260126000000_create_user_artifacts.sql`

```sql
-- Create user_artifacts table
CREATE TABLE user_artifacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  level_id INTEGER NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, level_id, file_name)
);

-- Create index for efficient queries
CREATE INDEX idx_user_artifacts_user_level
  ON user_artifacts(user_id, level_id);

-- Enable RLS
ALTER TABLE user_artifacts ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only see/manage their own artifacts
CREATE POLICY "Users can view their own artifacts"
  ON user_artifacts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own artifacts"
  ON user_artifacts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own artifacts"
  ON user_artifacts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own artifacts"
  ON user_artifacts FOR DELETE
  USING (auth.uid() = user_id);

-- Create storage bucket for user artifacts
INSERT INTO storage.buckets (id, name, public)
  VALUES ('user-artifacts', 'user-artifacts', false);

-- Storage policies: Users can only access their own files
CREATE POLICY "Users can upload their own artifacts"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'user-artifacts'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can view their own artifacts"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'user-artifacts'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own artifacts"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'user-artifacts'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
```

---

## Implementation Checklist

### Phase 1: Database Setup
- [ ] Create migration file
- [ ] Run migration in Supabase
- [ ] Create storage bucket
- [ ] Verify RLS policies work

### Phase 2: Services & Hooks
- [ ] Create `artifactService.ts` with upload/delete functions
- [ ] Create `useDirectory.ts` hook
- [ ] Test data aggregation logic

### Phase 3: UI Components
- [ ] Create `DirectoryPage.tsx`
- [ ] Create `DirectoryAccordion.tsx`
- [ ] Create `ResourceCard.tsx`
- [ ] Create `SubmissionCard.tsx`
- [ ] Create `ArtifactCard.tsx`
- [ ] Create `UploadArtifactDialog.tsx`
- [ ] Create `SubmissionViewerModal.tsx`

### Phase 4: Navigation
- [ ] Add "My Directory" to `Sidebar.tsx`
- [ ] Add route in `App.tsx`
- [ ] Test navigation flow

### Phase 5: Testing
- [ ] Verify only unlocked levels show
- [ ] Test file upload flow
- [ ] Test file download
- [ ] Test file deletion
- [ ] Test submission viewer
- [ ] Test empty states
- [ ] Verify status badges display correctly

### Phase 6: Polish
- [ ] Add loading skeletons
- [ ] Add error handling
- [ ] Add toast notifications
- [ ] Test responsive design
- [ ] Verify accessibility

---

## Technical Considerations

### Performance
- Use React Query for caching directory data
- Lazy load file previews
- Paginate if artifact count becomes large

### Security
- All file operations use RLS policies
- Files stored with user ID in path
- No public access to artifact bucket
- Validate file types on upload

### UX Considerations
- Clear visual hierarchy (accordions → sections → cards)
- Status badges for quick scanning
- Prominent upload button
- Confirmation dialogs for destructive actions
- Loading states during uploads

### Future Enhancements
- Search/filter functionality
- Sort by date/name/type
- Bulk download
- Share artifacts with admins
- Tags/categories for artifacts
- Preview common file types in modal

---

## Success Criteria

✅ Users can view all resources from unlocked levels
✅ Users can see all their submissions organized by level
✅ Users can upload additional files to any unlocked level
✅ Users can view and delete their uploaded artifacts
✅ Submission viewer shows status, feedback, and history
✅ UI follows folder-like structure (Level → Type → Items)
✅ Only unlocked levels are visible
✅ File uploads are secure (RLS enforced)
✅ Empty states guide users when sections are empty

---

## Risk Assessment

### Low Risk
- Static resource display (just reading from levels.ts)
- UI component creation (standard patterns)

### Medium Risk
- File upload flow (need to handle errors gracefully)
- Data aggregation (combining 3 sources efficiently)

### Mitigation Strategies
- Use existing artifact submission patterns as reference
- Test file upload with various file types/sizes
- Add comprehensive error handling
- Use React Query for reliable data fetching

---

## Detailed Implementation Plan

### Phase 1: Git Setup & Database Foundation
**Tasks:**
1. Create feature branch `feature/my-directory` from `dev`
2. Create migration directory: `supabase/migrations/08-user-artifacts/`
3. Create migration file: `20260126000000_create_user_artifacts.sql`
4. Test migration locally in Supabase Dashboard SQL Editor
5. Verify `user_artifacts` table created successfully
6. Verify storage bucket `user-artifacts` created
7. Test RLS policies (try accessing another user's artifacts)

**Validation:**
- [ ] Migration runs without errors
- [ ] Table structure matches design
- [ ] Storage bucket exists with correct policies
- [ ] RLS prevents unauthorized access

---

### Phase 2: Services & Data Layer
**Tasks:**
8. Create `src/services/artifactService.ts`
   - `uploadArtifact()` - Upload to storage + insert DB record
   - `deleteArtifact()` - Delete from storage + DB
   - `getArtifacts()` - Fetch user's artifacts for a level
   - `getArtifactUrl()` - Generate signed download URL
9. Create `src/hooks/useDirectory.ts`
   - Aggregate resources from `levels.ts` (filter by unlocked levels)
   - Query `user_task_progress` for submissions
   - Query `user_artifacts` for user files
   - Combine into `DirectoryLevel[]` structure
10. Set up React Query queries and mutations
11. Write unit tests for data aggregation logic

**Validation:**
- [ ] `artifactService` uploads/deletes files correctly
- [ ] `useDirectory` returns data in expected format
- [ ] React Query caching works
- [ ] Loading/error states handled

---

### Phase 3: Core UI Components
**Tasks:**
12. Create `src/pages/DirectoryPage.tsx`
    - Page container with DashboardLayout
    - Use `useDirectory()` hook
    - Map over levels to render accordions
    - Show loading skeleton while fetching
13. Create `src/components/directory/DirectoryAccordion.tsx`
    - shadcn Accordion for each level
    - Level header with name + item counts
    - Three sections: Resources, Submissions, Artifacts
14. Create `src/components/directory/ResourceCard.tsx`
    - Display resource title, type badge
    - Icon based on resource type (PDF, link, video)
    - "View" button opens external link
15. Create `src/components/directory/SubmissionCard.tsx`
    - Display task title, submission date
    - Status badge (approved/submitted/needs_revision)
    - "View" button opens modal
16. Create `src/components/directory/ArtifactCard.tsx`
    - Display filename, file size, upload date
    - "View" and "Delete" buttons
    - Confirmation dialog for delete

**Validation:**
- [ ] DirectoryPage renders without errors
- [ ] Accordions expand/collapse correctly
- [ ] Cards display data properly
- [ ] Icons and badges show correctly

---

### Phase 4: Upload & Modal Components
**Tasks:**
17. Create `src/components/directory/UploadArtifactDialog.tsx`
    - Dialog/modal with file picker
    - Optional notes textarea
    - Upload progress indicator
    - Success/error toast notifications
    - Call `uploadArtifact()` mutation
18. Create `src/components/directory/SubmissionViewerModal.tsx`
    - Display full submission content
    - Show status, submission date
    - Display admin feedback if exists
    - Show submission history (all attempts)
    - "Resubmit" button if status is "needs_revision"
19. Integrate upload dialog into ArtifactsSection
20. Integrate submission viewer into SubmissionCard click handler

**Validation:**
- [ ] File upload works with progress indicator
- [ ] Upload success shows toast notification
- [ ] Submission viewer displays all fields correctly
- [ ] Resubmit flow works for rejected submissions

---

### Phase 5: Navigation Integration
**Tasks:**
21. Update `src/components/Sidebar.tsx`
    - Add "My Directory" nav item after "My Journal"
    - Add folder icon (use `FolderOpen` from lucide-react)
    - Update active state detection
22. Update `src/App.tsx`
    - Add route: `<Route path="/directory" element={<DirectoryPage />} />`
    - Ensure route uses `DashboardLayout`
    - Wrap with `ProtectedRoute`
23. Test navigation from sidebar
24. Test direct URL navigation

**Validation:**
- [ ] "My Directory" appears in sidebar
- [ ] Clicking navigates to `/directory`
- [ ] Active state highlights correctly
- [ ] Back button works
- [ ] Direct URL access works

---

### Phase 6: Empty States & Edge Cases
**Tasks:**
25. Add empty state when no unlocked levels
    - "Complete your onboarding to unlock Level 1"
26. Add empty state for "Resources" section
    - "No resources available for this level"
27. Add empty state for "My Submissions" section
    - "No submissions yet. Complete tasks in this level to see them here."
28. Add empty state for "My Notes & Files" section
    - "+ Upload your first file" prominent button
29. Handle loading states with skeletons
30. Handle error states with retry buttons

**Validation:**
- [ ] Empty states show appropriate messages
- [ ] Empty states guide user to next action
- [ ] Loading skeletons appear during fetch
- [ ] Error states allow retry

---

### Phase 7: Testing & Quality Assurance
**Tasks:**
31. Test with user who has unlocked only Level 1
32. Test with user who has completed multiple levels
33. Test file upload with various file types (PDF, DOCX, images, etc.)
34. Test file upload with large files (5MB+)
35. Test file deletion flow
36. Test submission viewer with different statuses
37. Test responsive design on mobile/tablet
38. Test accessibility (keyboard navigation, screen readers)
39. Run `npm run build` - must pass
40. Run `npm run lint` - must pass

**Validation:**
- [ ] Only unlocked levels visible
- [ ] File uploads work for all common types
- [ ] Large files upload with progress indicator
- [ ] Delete confirmation prevents accidents
- [ ] Responsive on all screen sizes
- [ ] Keyboard accessible
- [ ] Build passes
- [ ] Lint passes

---

### Phase 8: Polish & Performance
**Tasks:**
41. Add loading skeletons for cards while data fetching
42. Optimize React Query cache keys
43. Add optimistic updates for file upload/delete
44. Add toast notifications for all user actions
45. Verify file download works correctly
46. Add file type validation (prevent executable uploads)
47. Add file size limits (max 10MB per file)
48. Test RLS policies thoroughly

**Validation:**
- [ ] UI feels snappy with optimistic updates
- [ ] Toast notifications confirm actions
- [ ] File downloads work
- [ ] Invalid file types rejected
- [ ] Large files rejected with helpful message
- [ ] RLS prevents unauthorized access

---

### Phase 9: Documentation & PR
**Tasks:**
49. Update `CLAUDE.md` with new routes and components
50. Document `useDirectory` hook usage
51. Document `artifactService` API
52. Take screenshots of the feature
53. Write PR description with:
    - Feature summary
    - Screenshots/video demo
    - Test plan checklist
    - Database migration notes
54. Create PR targeting `dev` branch
55. Request review

**PR Checklist:**
- [ ] All tests passing
- [ ] Build successful
- [ ] Lint passing
- [ ] Migration documented
- [ ] Screenshots included
- [ ] Test plan completed
- [ ] No console errors
- [ ] Responsive verified
- [ ] Accessibility verified

---

### Phase 10: Post-Merge Verification
**Tasks:**
56. Verify migration runs successfully on staging
57. Test feature on staging environment
58. Monitor for errors in production logs
59. Gather user feedback
60. Plan iteration improvements

---

## Implementation Order

**Week 1:**
- Days 1-2: Phase 1 (Git + Database)
- Days 3-4: Phase 2 (Services & Data Layer)
- Day 5: Phase 3 (Core UI Components - start)

**Week 2:**
- Days 1-2: Phase 3 (Core UI Components - complete)
- Days 3-4: Phase 4 (Upload & Modals)
- Day 5: Phase 5 (Navigation Integration)

**Week 3:**
- Day 1: Phase 6 (Empty States)
- Days 2-3: Phase 7 (Testing & QA)
- Day 4: Phase 8 (Polish & Performance)
- Day 5: Phase 9 (Documentation & PR)

**Estimated Timeline:** 3 weeks for complete implementation and testing

---

## Git Workflow

```bash
# 1. Create feature branch
git checkout dev
git pull origin dev
git checkout -b feature/my-directory

# 2. Development (commit frequently)
git add .
git commit -m "feat: create user_artifacts migration"
git commit -m "feat: implement artifactService for file uploads"
git commit -m "feat: create useDirectory hook"
git commit -m "feat: build DirectoryPage UI"
# ... etc

# 3. Before PR
npm run build   # Must pass
npm run lint    # Must pass

# 4. Push and create PR
git push -u origin feature/my-directory
gh pr create --base dev --title "Feature: My Directory" --body "..."
```

---

**Design Complete: Ready for Implementation**
