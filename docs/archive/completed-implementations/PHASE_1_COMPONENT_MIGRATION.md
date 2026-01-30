# Phase 1: Component Migration

**Status:** ⏳ Ready to start

**Goal:** Migrate components from old `useProgress` hook to new `useProgressV2` hook

## Work Completed So Far

### ✅ Infrastructure (from Phase 0)
- `src/services/progressService.ts` - Service layer with RPC wrappers
- `src/hooks/useProgressMutations.ts` - React Query mutations
- `src/hooks/useProgressV2.ts` - Drop-in replacement for useProgress
- `src/types/rpc.ts` - Type definitions

### ⏳ Migration Needed
Two files need migration:
1. `src/pages/Lesson.tsx` - Main lesson page
2. `src/contexts/PlatformContext.tsx` - Platform-wide context

## Migration Steps

### Option A: Test First (Recommended)

**Step 1: Migrate Lesson.tsx**

```typescript
// src/pages/Lesson.tsx - Line 17
// Before:
import { useProgress } from '@/hooks/useProgress';

// After:
import { useProgressV2 as useProgress } from '@/hooks/useProgressV2';
```

That's it! The API is identical, no other changes needed.

**Step 2: Test in browser**

```bash
# Open app in browser
# Navigate to /lesson/1/lesson-1-1
# Open DevTools Console (F12)
# Copy/paste contents of: test-phase1-browser.js
# Run: runPhase1Tests()
```

**Step 3: Verify**
- ✅ Lesson completion works
- ✅ 50 points awarded
- ✅ Toast notification shows
- ✅ UI updates automatically
- ✅ No duplicate points on refresh

**Step 4: Migrate PlatformContext.tsx**

Repeat steps 1-3 for `src/contexts/PlatformContext.tsx`

### Option B: Full Migration

**Replace entire hook at once:**

```bash
cd src/hooks
mv useProgress.ts useProgress.OLD.ts
mv useProgressV2.ts useProgress.ts
```

All imports automatically use new version.

**Test thoroughly before deploying!**

## Testing

### Automated Tests (2 min)

```bash
# Test file structure and imports
node test-phase1.js

# Expected: All structural tests pass
```

### Browser Tests (10 min)

```bash
# 1. Open app in browser
# 2. Login as user
# 3. Open DevTools Console
# 4. Copy/paste: test-phase1-browser.js
# 5. Run: runPhase1Tests()
```

**Tests run:**
- ✅ Lesson completion (50 points)
- ✅ Task completion (100 points)
- ✅ Idempotency (no duplicates)
- ✅ Race condition protection
- ✅ Profile points update
- ✅ UI component integration

### Manual Testing (15 min)

1. **Complete a lesson**
   - Navigate to /lesson/1/lesson-1-1
   - Complete all requirements
   - Click "I Completed This Lesson"
   - Verify: Toast shows "50 points"
   - Refresh page
   - Verify: Lesson still marked complete
   - Verify: Points didn't increase again

2. **Complete a task**
   - Navigate to level with tasks
   - Complete a checkbox task
   - Verify: Toast shows "100 points"
   - Check database: status = 'approved'

3. **Race condition test**
   - Open same lesson in 3 tabs
   - Click complete in all tabs simultaneously
   - Verify: Only 50 points total (not 150)

4. **Error handling**
   - Try completing with invalid data
   - Verify: Friendly error message
   - Verify: No partial data in database

## Migration Checklist

Before deploying:

- [ ] Run `node test-phase1.js` (all pass)
- [ ] Run browser tests (all pass)
- [ ] Manual test: Complete lesson (50 points awarded)
- [ ] Manual test: Complete lesson again (0 points, already_completed)
- [ ] Manual test: Complete task (100 points awarded)
- [ ] Manual test: Race condition (3 tabs, only 50 points)
- [ ] Check Supabase logs (no errors)
- [ ] Check browser console (no errors)
- [ ] Verify points calculation accurate
- [ ] Verify UI updates automatically

## Rollback Plan

If issues found:

```typescript
// Change one line back:
import { useProgress } from '@/hooks/useProgress';
```

Or restore old file:
```bash
mv src/hooks/useProgress.OLD.ts src/hooks/useProgress.ts
```

No data corruption possible - database unchanged.

## Components Using Old Hook

```bash
# Find all files using old hook:
grep -r "from '@/hooks/useProgress'" src/

# Current results:
src/pages/Lesson.tsx
src/contexts/PlatformContext.tsx
```

After migration, this should return empty.

## Expected Changes

### Before Migration
- Points calculated client-side
- Multiple database calls
- Possible race conditions
- Optimistic updates (can fail)

### After Migration
- Points calculated server-side (RPC)
- Single RPC call (atomic)
- Race condition protection
- Reliable updates (transactional)

## Performance

**Expected timings:**
- Lesson completion: ~200ms
- Task completion: ~250ms
- Level check: ~300ms

**UI responsiveness:**
- Optimistic update: Instant
- Server confirmation: < 500ms
- Toast notification: Instant
- Cache invalidation: < 100ms

## Common Issues

### "RPC function not found"
**Cause:** Phase 0 migrations not run
**Fix:** Run `00_RUN_THIS_ONE.sql` in Supabase

### "Already completed" but UI doesn't show it
**Cause:** Cache not invalidated
**Fix:** Check useProgressMutations has `invalidateQueries`

### Points awarded multiple times
**Cause:** Calling mutation multiple times
**Fix:** Check component doesn't call `completeLesson` in loop

### Toast doesn't show
**Cause:** Missing toast provider
**Fix:** Verify `<Toaster />` in App.tsx

## Success Metrics

Phase 1 complete when:

✅ All files use useProgressV2
✅ No references to old useProgress
✅ All automated tests pass
✅ All browser tests pass
✅ Manual testing successful
✅ No errors in production logs
✅ Points calculation accurate
✅ UI updates correctly

## Next Steps After Phase 1

1. Monitor production for 1 week
2. Verify no duplicate points
3. Check performance metrics
4. Gather user feedback
5. Consider Phase 2: UI refactoring

## Files Overview

**Test Files:**
- `test-phase1.js` - Automated structural tests
- `test-phase1-browser.js` - Browser integration tests

**Migration Files:**
- `src/pages/Lesson.tsx` - Main target
- `src/contexts/PlatformContext.tsx` - Secondary target

**Infrastructure (already done):**
- `src/services/progressService.ts`
- `src/hooks/useProgressMutations.ts`
- `src/hooks/useProgressV2.ts`
- `src/types/rpc.ts`
