# Production Refactor Design - Lovable to Beta

**Date:** 2026-01-09
**Status:** Approved - Ready for Implementation
**Approach:** Incremental refactor, module by module

## Executive Summary

Refactor the Lovable-generated prototype into production-ready beta code by extracting API logic, improving component architecture, and establishing clear separation of concerns. The visual design and user experience remain unchanged - we're improving engineering quality, not redesigning features.

## Current Problems

### 1. Mixed Responsibilities in Hooks
- `useProgress.ts` (460 lines) combines data fetching, business logic, mutations, and computed state
- `useCommunity.ts` (270 lines) mixes API calls with UI state management
- Direct Supabase queries scattered throughout hooks make testing impossible
- No clear boundary between server state and client state

### 2. Bloated Page Components
- Pages like `Lesson.tsx` exceed 400 lines with mixed concerns
- UI rendering, business logic, and API orchestration all in one file
- Difficult to modify without breaking multiple features
- Hard to reuse logic across different pages

### 3. Inconsistent Error Handling
- Errors sometimes thrown, sometimes toasted, no consistent strategy
- No error boundaries for graceful degradation
- Silent failures in some paths
- User feedback inconsistent

### 4. Poor Testability
- Business logic tightly coupled to React components
- Supabase client must be mocked for any test
- No way to test business logic independently
- Component tests require full integration setup

## Solution: Three-Layer Architecture

### Layer 1: Service Layer (Pure Business Logic)
**Location:** `src/services/`

Pure TypeScript functions that interact with Supabase. No React dependencies.

**Responsibilities:**
- Database queries and mutations
- Business logic (points calculation, completion checks)
- Error throwing (not handling)
- Type safety enforcement

**Benefits:**
- 100% testable without React
- Can be reused across different UI frameworks
- Clear contracts via TypeScript interfaces
- Easy to mock for testing

### Layer 2: Hook Layer (React Integration)
**Location:** `src/hooks/`

Thin React Query wrappers around services.

**Responsibilities:**
- React Query configuration (caching, invalidation)
- Authentication context integration
- User feedback (toasts) on success/error
- Optimistic updates where appropriate

**Benefits:**
- React Query handles all loading/error states
- Centralized cache invalidation strategy
- Consistent data fetching patterns
- Hooks stay focused and small (30-50 lines each)

### Layer 3: Component Layer (UI Presentation)
**Location:** `src/components/`

Presentation components with minimal logic.

**Responsibilities:**
- Rendering UI based on props
- Handling user interactions (events up)
- Layout and composition
- Loading/error/empty state display

**Benefits:**
- Components become pure UI, easy to test
- Reusable across different contexts
- Clear data flow (props down, events up)
- Storybook-ready components

## Detailed Folder Structure

```
src/
├── services/                    # NEW - Pure API layer
│   ├── api/
│   │   ├── supabase.ts         # Re-export configured client
│   │   └── types.ts            # API-specific types
│   ├── progress/
│   │   ├── progressService.ts  # Lesson/task/badge operations
│   │   ├── pointsService.ts    # Points calculations
│   │   └── types.ts            # Progress domain types
│   ├── community/
│   │   ├── threadService.ts    # Thread CRUD
│   │   ├── commentService.ts   # Comment CRUD
│   │   └── types.ts            # Community domain types
│   ├── auth/
│   │   ├── authService.ts      # Auth operations
│   │   └── types.ts
│   └── profile/
│       ├── profileService.ts   # Profile operations
│       └── types.ts
│
├── hooks/                       # REFACTORED - Thin React Query wrappers
│   ├── progress/
│   │   ├── useProgressQueries.ts   # Data fetching hooks
│   │   ├── useProgressMutations.ts # Mutation hooks
│   │   └── useProgressHelpers.ts   # Computed state helpers
│   ├── community/
│   │   ├── useCommunityQueries.ts
│   │   └── useCommunityMutations.ts
│   ├── auth/
│   │   └── useAuth.ts          # Refactored, thinner
│   └── ui/                     # UI-only hooks
│       ├── use-toast.ts
│       └── use-mobile.tsx
│
├── components/                  # REORGANIZED - Clear boundaries
│   ├── features/               # NEW - Feature-specific components
│   │   ├── dashboard/
│   │   │   ├── DashboardStats.tsx
│   │   │   ├── ActiveBuildZone.tsx
│   │   │   ├── WeeklyImpact.tsx
│   │   │   └── CohortActivity.tsx
│   │   ├── progress/
│   │   │   ├── LessonCard.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   └── BadgeDisplay.tsx
│   │   ├── community/
│   │   │   ├── ThreadCard.tsx
│   │   │   ├── CommentItem.tsx
│   │   │   ├── CommentForm.tsx
│   │   │   └── index.ts
│   │   └── lesson/
│   │       ├── VideoPlayer.tsx
│   │       ├── VideoSection.tsx
│   │       ├── LessonResources.tsx
│   │       ├── ApplySection.tsx
│   │       ├── LessonHeader.tsx
│   │       ├── LessonCompletionButton.tsx
│   │       ├── LessonNavigation.tsx
│   │       └── ResourcesList.tsx
│   ├── layout/                 # NEW - Layout components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── DashboardLayout.tsx
│   │   └── ErrorBoundary.tsx   # NEW - Error handling
│   ├── ui/                     # shadcn components (unchanged)
│   └── shared/                 # NEW - Shared/common components
│       ├── LoadingSpinner.tsx
│       ├── EmptyState.tsx
│       └── ErrorState.tsx
│
├── pages/                       # SIMPLIFIED - Orchestration only
│   ├── DashboardPage.tsx       # Renamed from DashboardHome
│   ├── LessonPage.tsx          # Refactored Lesson.tsx
│   ├── CommunityPage.tsx       # Refactored FeedPage
│   ├── JourneyMapPage.tsx
│   ├── LeaderboardPage.tsx
│   └── ...
│
├── contexts/                    # Global state (minimal)
│   └── AuthContext.tsx         # Only truly global state
│
├── lib/                        # Utilities
│   ├── utils.ts
│   └── constants.ts            # NEW - App constants (points, etc.)
│
├── types/                      # REORGANIZED - Shared types only
│   ├── platform.ts             # Core domain types
│   └── database.ts             # Supabase generated types
│
├── data/                       # Static data (unchanged)
│   └── levels.ts
│
└── integrations/               # External integrations
    └── supabase/
        ├── client.ts
        └── types.ts
```

## Service Layer Specifications

### progressService.ts

**Queries:**
- `getLessonProgress(userId)` - Fetch all lesson progress
- `getLessonProgressById(userId, lessonId)` - Fetch specific lesson
- `getTaskProgress(userId)` - Fetch all task progress
- `getTaskProgressById(userId, taskId)` - Fetch specific task
- `getUserBadges(userId)` - Fetch all badges
- `hasBadge(userId, badgeId)` - Check badge existence

**Mutations:**
- `completeLesson(input)` - Mark lesson complete
- `updateLessonWatchProgress(...)` - Update video progress
- `saveLessonApplyResponse(...)` - Save apply section
- `submitTask(input)` - Submit for review (status: submitted)
- `completeTask(input)` - Complete task (status: approved)
- `approveTask(...)` - Admin approve (admin only)
- `requestTaskRevision(...)` - Request changes (admin only)
- `awardBadge(input)` - Award badge to user
- `addPoints(input)` - Add points to ledger + profile

**Composite Operations:**
- `completeLessonWithPoints(...)` - Atomic lesson completion + points
- `completeTaskWithPoints(...)` - Atomic task completion + points + counter
- `completeLevelWithRewards(...)` - Award badge + bonus points + level up

**Error Handling:**
- All functions throw errors with descriptive messages
- Format: `throw new Error('Failed to [action]: ' + error.message)`
- UI layer (hooks) catches and displays via toast

### communityService.ts

**Queries:**
- `getThreads(filters)` - Fetch threads with filters
- `getThreadById(threadId)` - Fetch single thread
- `getThreadComments(threadId)` - Fetch comments for thread
- `getUserLikes(userId)` - Get user's liked comments

**Mutations:**
- `createThread(input)` - Create new thread
- `updateThread(threadId, input)` - Update thread
- `deleteThread(threadId)` - Delete thread
- `createComment(input)` - Create comment
- `likeComment(userId, commentId)` - Add like
- `unlikeComment(userId, commentId)` - Remove like

### authService.ts

**Queries:**
- `getCurrentUser()` - Get current session
- `getProfile(userId)` - Get user profile

**Mutations:**
- `signUp(email, password, metadata)` - Create account
- `signIn(email, password)` - Login
- `signOut()` - Logout
- `resetPassword(email)` - Send reset email
- `updateProfile(userId, updates)` - Update profile

## Hook Layer Specifications

### useProgressQueries.ts

**Query Keys:**
```typescript
export const progressKeys = {
  all: ['progress'] as const,
  lessons: (userId: string) => ['progress', 'lessons', userId] as const,
  lesson: (userId: string, lessonId: string) => ['progress', 'lesson', userId, lessonId] as const,
  tasks: (userId: string) => ['progress', 'tasks', userId] as const,
  task: (userId: string, taskId: string) => ['progress', 'task', userId, taskId] as const,
  badges: (userId: string) => ['progress', 'badges', userId] as const,
};
```

**Hooks:**
- `useLessonProgress()` - Fetch all lessons with 5min stale time
- `useLessonProgressById(lessonId)` - Fetch specific lesson
- `useTaskProgress()` - Fetch all tasks
- `useTaskProgressById(taskId)` - Fetch specific task
- `useUserBadges()` - Fetch badges with 10min stale time
- `useHasBadge(badgeId)` - Check badge existence

### useProgressMutations.ts

**Hooks:**
- `useCompleteLesson()` - Complete lesson + invalidate queries
- `useUpdateLessonWatchProgress()` - Update video tracking (silent)
- `useSaveLessonApplyResponse()` - Save apply section
- `useSubmitTask()` - Submit task for review
- `useCompleteTask()` - Complete task (checkbox tasks)
- `useApproveTask()` - Admin approve task
- `useRequestTaskRevision()` - Admin request changes
- `useAwardBadge()` - Award badge
- `useCompleteLevel()` - Complete level + badge + points

**Invalidation Strategy:**
- Lesson mutations → invalidate `progressKeys.lessons(userId)` + `progressKeys.lesson(userId, lessonId)`
- Task mutations → invalidate `progressKeys.tasks(userId)` + `progressKeys.task(userId, taskId)`
- Profile updates → invalidate `profileKeys.profile(userId)`
- Badge awards → invalidate `progressKeys.badges(userId)`

### useProgressHelpers.ts

Computed state hooks (no API calls):
- `useIsLessonCompleted(lessonId)` - Boolean check
- `useIsTaskCompleted(taskId)` - Boolean check
- `useIsTaskApproved(taskId)` - Boolean check
- `useTaskStatus(taskId)` - Status enum
- `useLevelProgress(levelId)` - Learning + execution percentages
- `useIsLevelCompleted(levelId)` - Boolean check
- `useIsLevelUnlocked(levelId, startingLevel)` - Boolean check
- `useComputedLevels(startingLevel)` - Full levels with progress

## Component Architecture

### Page Components (Orchestrators)

**Responsibilities:**
- Route parameter extraction
- Data fetching coordination via hooks
- Layout composition
- Navigation logic
- Loading/error state handling

**NOT Responsible For:**
- UI rendering details
- Form state management
- Business logic
- Direct API calls

**Example: LessonPage.tsx**
- 100 lines (down from 400+)
- Uses hooks: `useLessonProgressById`, `useCompleteLesson`, etc.
- Composes: `<LessonHeader>`, `<VideoSection>`, `<ApplySection>`, etc.
- Handles: routing, loading states, error states, navigation

### Feature Components

**Characteristics:**
- Single responsibility
- Self-contained state (if any)
- Clear prop interface
- Reusable across contexts

**Examples:**

**VideoSection.tsx**
- Props: `videos`, `lessonId`, `levelId`, `initialWatchedVideos`
- State: `watchedVideos`, `expandedPanel`
- Effects: Auto-save watch progress
- Renders: YouTube embeds, checkboxes, panels

**ApplySection.tsx**
- Props: `lessonId`, `levelId`, `initialResponse`, `initialCompleted`
- State: `response`, `isCompleted`
- Effects: Auto-save with 1s debounce
- Renders: Textarea, checkbox, share button

**LessonCompletionButton.tsx**
- Props: `isCompleted`, `isCompleting`, `onComplete`
- State: None (stateless)
- Renders: Button or success message

### Shared Components

**LoadingSpinner.tsx**
- Props: `message?`, `size?`
- Displays: Animated spinner with optional message
- Used: Everywhere loading is needed

**ErrorState.tsx**
- Props: `title`, `message`, `actionLabel?`, `onAction?`
- Displays: Error icon, message, retry button
- Used: Error boundaries, failed queries

**EmptyState.tsx**
- Props: `title`, `message`, `actionLabel?`, `onAction?`
- Displays: Empty state icon, message, CTA
- Used: Empty lists, no data scenarios

## State Management Strategy

### Server State (React Query)
- All data from Supabase
- Cached with stale times (5-10 minutes)
- Automatic refetching on window focus
- Optimistic updates where appropriate
- Managed via hooks layer

### Client State (React Context - Minimal)
- Auth user session only
- Theme preference (if needed)
- Avoid over-using context

### Component State (useState)
- UI state (modals, dropdowns, expanded panels)
- Form state within components
- Temporary UI state not shared

### Derived State (useMemo)
- Computed from server state
- Level progress calculations
- Completion checks
- No duplication of source data

## Error Handling Strategy

### Service Layer
```typescript
// Services throw errors
throw new Error('Failed to complete lesson: ' + error.message);
```

### Hook Layer
```typescript
// Hooks catch and toast
onError: (error) => {
  toast.error('Failed to complete lesson: ' + error.message);
}
```

### Component Layer
```typescript
// Components display error states
if (error) {
  return <ErrorState title="Failed to Load" message={error.message} />;
}
```

### Error Boundaries
```typescript
// ErrorBoundary.tsx wraps entire app
<ErrorBoundary fallback={<ErrorState />}>
  <App />
</ErrorBoundary>
```

## Migration Strategy (Incremental)

### Phase 1: Progress Module (Week 1)
1. Create `src/services/progress/`
   - Write `progressService.ts`
   - Write `types.ts`
   - Write unit tests

2. Create `src/hooks/progress/`
   - Write `useProgressQueries.ts`
   - Write `useProgressMutations.ts`
   - Write `useProgressHelpers.ts`

3. Create shared components
   - `LoadingSpinner.tsx`
   - `ErrorState.tsx`
   - `EmptyState.tsx`

4. Refactor one page: `LessonPage.tsx`
   - Extract feature components
   - Use new hooks
   - Test thoroughly

5. Keep old `useProgress.ts` until all consumers migrated

### Phase 2: Community Module (Week 2)
1. Create `src/services/community/`
   - Write `threadService.ts`
   - Write `commentService.ts`
   - Write tests

2. Create `src/hooks/community/`
   - Write query and mutation hooks

3. Refactor `CommunityPage.tsx`
   - Extract feature components
   - Use new hooks

4. Remove old `useCommunity.ts`

### Phase 3: Auth & Profile (Week 3)
1. Create `src/services/auth/` and `src/services/profile/`
2. Create corresponding hooks
3. Refactor remaining pages
4. Remove all old hooks

### Phase 4: Polish & Testing (Week 4)
1. Add error boundaries
2. Add loading states everywhere
3. Write integration tests
4. Performance audit
5. Documentation

## Testing Strategy

### Service Layer Tests
```typescript
// Pure functions, easy to test
describe('progressService', () => {
  it('should complete lesson and return progress', async () => {
    const result = await progressService.completeLesson({
      userId: 'user-123',
      lessonId: 'lesson-1',
      levelId: 1,
    });
    expect(result.is_completed).toBe(true);
  });
});
```

### Hook Layer Tests
```typescript
// React Testing Library + Mock Service
import { renderHook, waitFor } from '@testing-library/react';

it('should fetch lesson progress', async () => {
  const { result } = renderHook(() => useLessonProgress(), {
    wrapper: createQueryWrapper(),
  });

  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data).toHaveLength(5);
});
```

### Component Tests
```typescript
// Storybook + Testing Library
it('should render loading spinner', () => {
  render(<LoadingSpinner message="Loading..." />);
  expect(screen.getByText('Loading...')).toBeInTheDocument();
});
```

## Performance Considerations

### React Query Optimizations
- Stale times: 5min for frequently changing, 10min for stable data
- Cache times: 15min default
- Refetch on window focus: enabled
- Retry failed queries: 3 attempts with exponential backoff

### Code Splitting
- Lazy load pages: `const LessonPage = lazy(() => import('./pages/LessonPage'))`
- Split large feature bundles
- Defer non-critical components

### Optimistic Updates
- Video watch progress updates immediately (silent)
- Like/unlike animations instant (optimistic)
- Form auto-save debounced (1 second)

## Success Metrics

### Code Quality
- Average file size reduced by 60%
- Test coverage above 70% for services
- Zero eslint errors
- TypeScript strict mode enabled

### Maintainability
- New feature addition time reduced by 50%
- Bug fix time reduced by 40%
- Onboarding time for new developers: <2 days

### Performance
- Initial load time: <2s
- Time to interactive: <3s
- Lighthouse score: >90

## Open Questions & Future Considerations

### Phase 5+ (Post-Beta)
- Add comprehensive E2E tests (Playwright)
- Implement feature flags system
- Add analytics/telemetry
- Consider moving to tRPC for type-safe API
- Evaluate moving to Next.js for SSR
- Consider removing Lovable entirely

### Technical Debt Identified
- Points calculation logic should be backend-driven
- Badge awarding logic belongs in database triggers
- Level completion checks should be real-time (webhooks/subscriptions)
- Static levels data should be in database

## Appendix: Key Files Reference

### Service Layer Example
```typescript
// src/services/progress/progressService.ts
export async function completeLesson(input: LessonProgressInput): Promise<UserLessonProgress> {
  const { userId, lessonId, levelId } = input;
  const { data, error } = await supabase
    .from('user_lesson_progress')
    .upsert({ /* ... */ })
    .select()
    .single();

  if (error) throw new Error(`Failed to complete lesson: ${error.message}`);
  return data as UserLessonProgress;
}
```

### Hook Layer Example
```typescript
// src/hooks/progress/useProgressMutations.ts
export function useCompleteLesson() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input) => progressService.completeLessonWithPoints(
      user!.id, input.lessonId, input.levelId, POINTS.LESSON_COMPLETE
    ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: progressKeys.lessons(user!.id) });
      toast.success('Lesson completed! +50 points');
    },
  });
}
```

### Component Layer Example
```typescript
// src/pages/LessonPage.tsx
export default function LessonPage() {
  const { lessonId } = useParams();
  const { data: progress, isLoading } = useLessonProgressById(lessonId!);
  const { mutate: completeLesson } = useCompleteLesson();

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <LessonHeader {...headerProps} />
      <VideoSection {...videoProps} />
      <ApplySection {...applyProps} />
      <LessonCompletionButton onComplete={() => completeLesson({...})} />
    </div>
  );
}
```

## Approval & Next Steps

This design has been reviewed and approved. Implementation will begin with Phase 1 (Progress Module), following the incremental migration strategy.

**Implementation Checklist:**
- [ ] Create service layer structure
- [ ] Implement progressService.ts with tests
- [ ] Create hook layer structure
- [ ] Implement progress hooks
- [ ] Create shared components (LoadingSpinner, ErrorState)
- [ ] Extract lesson feature components
- [ ] Refactor LessonPage.tsx
- [ ] Test end-to-end
- [ ] Document usage patterns
- [ ] Continue with Phase 2

---

**Document Version:** 1.0
**Last Updated:** 2026-01-09
**Next Review:** After Phase 1 completion
