# Static Onboarding Questions Migration Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Migrate onboarding questions from database (Supabase RPC) to static TypeScript data, following the same pattern used for levels.

**Architecture:** Create a static data file (`src/data/onboardingQuestions.ts`) that mirrors the database structure, then refactor components to use this static data instead of fetching from Supabase. Keep scoring calculations server-side but questions client-side.

**Tech Stack:** TypeScript, React, existing type interfaces

**Why this is better:**
- ✅ Instant load (no network latency)
- ✅ Works offline/in dev without database
- ✅ Version controlled (track question changes in git)
- ✅ Type-safe with existing TypeScript interfaces
- ✅ Matches architecture pattern of `src/data/levels.ts`

**What stays in database:**
- ✅ User responses (`onboarding_attempts` table)
- ✅ Placement calculations (`retake_onboarding` RPC)
- ✅ Scoring algorithm (`calculate_placement` RPC)
- ✅ User placements (`user_placements` table)

---

## Task 1: Create Static Questions Data File

**Files:**
- Create: `src/data/onboardingQuestions.ts`
- Reference: `supabase/migrations/20260114150807_onboarding_scoring_seed.sql:16-84`
- Reference: `src/types/onboarding-scoring.ts:6-21`

**Step 1: Create the static data file**

Create `src/data/onboardingQuestions.ts` with the exact questions from the database seed file:

```typescript
/**
 * Static Onboarding Questions
 * These questions determine the user's starting level
 * Migrated from database to static data for performance and version control
 */

import type { OnboardingQuestion } from '@/types/onboarding-scoring';

/**
 * All active onboarding questions
 * Match the structure from supabase/migrations/20260114150807_onboarding_scoring_seed.sql
 */
export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    id: 'vision_clarity',
    category: 'readiness',
    current_text: 'Do you have a clear vision for the people your housing program will serve?',
    current_options: [
      { key: 'not_yet', label: 'Not yet', value: 0 },
      { key: 'somewhat_clear', label: 'Somewhat clear', value: 1 },
      { key: 'very_clear', label: 'Very clear', value: 2 }
    ],
    weight: 1.0,
    active: true
  },
  {
    id: 'property_status',
    category: 'readiness',
    current_text: 'Have you identified a property or location for your program?',
    current_options: [
      { key: 'no', label: 'No', value: 0 },
      { key: 'looking', label: 'Looking at options', value: 1 },
      { key: 'secured', label: 'Yes, secured', value: 2 }
    ],
    weight: 1.0,
    active: true
  },
  {
    id: 'compliance_understanding',
    category: 'readiness',
    current_text: 'Do you understand the licensing or compliance requirements in your area?',
    current_options: [
      { key: 'not_at_all', label: 'Not at all', value: 0 },
      { key: 'basic', label: 'Basic understanding', value: 1 },
      { key: 'fully', label: 'Fully understand', value: 2 }
    ],
    weight: 1.0,
    active: true
  },
  {
    id: 'operational_docs',
    category: 'execution',
    current_text: 'Have you created intake, house rules, or operational documents?',
    current_options: [
      { key: 'no', label: 'No', value: 0 },
      { key: 'drafting', label: 'Started drafting', value: 1 },
      { key: 'completed', label: 'Completed', value: 2 }
    ],
    weight: 1.0,
    active: true
  },
  {
    id: 'management_experience',
    category: 'experience',
    current_text: 'Do you have experience managing residents or staff?',
    current_options: [
      { key: 'none', label: 'No experience', value: 0 },
      { key: 'some', label: 'Some experience', value: 1 },
      { key: 'significant', label: 'Significant experience', value: 2 }
    ],
    weight: 1.0,
    active: true
  }
];

/**
 * Get all active questions (mimics the old RPC function)
 * @returns Array of active questions
 */
export function getOnboardingQuestions(): OnboardingQuestion[] {
  return ONBOARDING_QUESTIONS.filter(q => q.active);
}
```

**Step 2: Verify TypeScript compilation**

Run: `npm run build`

Expected: Build succeeds with no errors

**Step 3: Commit**

```bash
git add src/data/onboardingQuestions.ts
git commit -m "feat(onboarding): create static questions data file

- Mirror database questions from seed migration
- Follow same pattern as src/data/levels.ts
- Type-safe with existing OnboardingQuestion interface
- Includes helper function for backward compatibility"
```

---

## Task 2: Refactor Service Layer to Use Static Data

**Files:**
- Modify: `src/services/onboardingScoringService.ts:20-29`

**Step 1: Update the getOnboardingQuestions function**

Replace the database RPC call with static data import:

```typescript
/**
 * Service layer for the Onboarding Scoring System
 * Provides TypeScript wrappers for all RPC functions
 */

import { supabase } from '@/integrations/supabase/client';
import { getOnboardingQuestions as getStaticQuestions } from '@/data/onboardingQuestions';
import type {
  OnboardingQuestion,
  OnboardingResponses,
  PlacementResult,
  PlacementExplanation,
  RetakeOnboardingParams,
  ExplainPlacementParams
} from '@/types/onboarding-scoring';

/**
 * Get all active onboarding questions
 * Now uses static data instead of database RPC
 * @returns Array of active questions with their options
 */
export async function getOnboardingQuestions(): Promise<OnboardingQuestion[]> {
  // Return static data (wrapped in Promise for backward compatibility)
  return Promise.resolve(getStaticQuestions());
}
```

**Step 2: Verify TypeScript compilation**

Run: `npm run build`

Expected: Build succeeds, no breaking changes (function signature unchanged)

**Step 3: Test in browser**

Run: `npm run dev`

Navigate to: `/onboarding`

Expected: Questions load instantly without database call

**Step 4: Commit**

```bash
git add src/services/onboardingScoringService.ts
git commit -m "refactor(onboarding): use static questions instead of database RPC

- Import from src/data/onboardingQuestions.ts
- Keep async function signature for backward compatibility
- No breaking changes to components
- Performance improvement: instant load vs network round-trip"
```

---

## Task 3: Update AssessmentScreenV2 Component

**Files:**
- Modify: `src/components/onboarding/AssessmentScreenV2.tsx:24-40`

**Step 1: Simplify loading logic**

Remove the loading state and error handling for questions (they're now static):

```typescript
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronRight, ArrowLeft, Sparkles } from 'lucide-react';
import { getOnboardingQuestions } from '@/data/onboardingQuestions';
import { motion, AnimatePresence } from 'framer-motion';
import type {
  OnboardingQuestion,
  OnboardingResponses
} from '@/types/onboarding-scoring';

interface AssessmentScreenV2Props {
  onComplete: (responses: OnboardingResponses) => void;
}

const AssessmentScreenV2 = ({ onComplete }: AssessmentScreenV2Props) => {
  // Load questions directly from static data (no async needed)
  const questions = getOnboardingQuestions();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<OnboardingResponses>({});
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [direction, setDirection] = useState(1); // 1 for forward, -1 for backward

  const handleAnswer = (questionId: string, answerKey: string) => {
    // Animate selection first
    setSelectedAnswer(answerKey);

    // Wait for animation before transitioning
    setTimeout(() => {
      const newResponses = {
        ...responses,
        [questionId]: answerKey
      };
      setResponses(newResponses);
      setSelectedAnswer(null);
      setDirection(1);

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        // All questions answered - submit responses
        onComplete(newResponses);
      }
    }, 400);
  };

  const handlePrevious = () => {
    setDirection(-1);
    setCurrentQuestionIndex(currentQuestionIndex - 1);
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100;

  // Animation variants
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
      scale: 0.9
    })
  };

  return (
    <div className="flex flex-col items-center text-center space-y-6 relative">
      {/* Back Button - Top Left */}
      {currentQuestionIndex > 0 && (
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={handlePrevious}
          className="absolute -top-4 left-0 flex items-center gap-2 text-sm text-muted-foreground hover:text-gold transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Previous</span>
        </motion.button>
      )}

      {/* Rest of the component stays exactly the same... */}
      {/* (keep all the existing animation and UI code from line 156 onwards) */}
```

**Step 2: Remove the loading and error UI blocks**

Delete these sections from AssessmentScreenV2.tsx:
- Lines 70-102 (loading state UI)
- Lines 104-117 (error state UI)

**Step 3: Verify TypeScript compilation**

Run: `npm run build`

Expected: Build succeeds

**Step 4: Test in browser**

Run: `npm run dev`

Navigate to: `/onboarding`, complete flow to assessment

Expected:
- Questions appear instantly (no loading spinner)
- No flash of loading state
- All animations work correctly
- Previous/Next navigation works
- Submission works correctly

**Step 5: Commit**

```bash
git add src/components/onboarding/AssessmentScreenV2.tsx
git commit -m "refactor(onboarding): simplify AssessmentScreenV2 with static questions

- Remove async loading logic (questions are now static)
- Remove loading and error states
- Import directly from src/data/onboardingQuestions
- Instant render with no loading spinner
- Keep all animations and UX unchanged"
```

---

## Task 4: Add Documentation Comment

**Files:**
- Modify: `src/services/onboardingScoringService.ts:16-22`

**Step 1: Update service layer comment**

Add clarifying comment to explain the architecture:

```typescript
/**
 * Get all active onboarding questions
 *
 * NOTE: Questions are now stored as static data in src/data/onboardingQuestions.ts
 * for performance and version control. This function exists for backward compatibility
 * and to maintain a consistent API interface.
 *
 * The database still stores:
 * - User responses (onboarding_attempts table)
 * - Placement calculations (retake_onboarding RPC)
 * - Historical question versions (for future evolution)
 *
 * @returns Array of active questions with their options
 */
export async function getOnboardingQuestions(): Promise<OnboardingQuestion[]> {
  return Promise.resolve(getStaticQuestions());
}
```

**Step 2: Update CLAUDE.md**

Add to `CLAUDE.md` under "## Architecture" section:

```markdown
### Onboarding Questions Architecture

**Questions** are stored as static data in `src/data/onboardingQuestions.ts`:
- Same pattern as `src/data/levels.ts`
- Version controlled in git
- Instant load (no database call)
- Type-safe with TypeScript

**Responses and Scoring** are handled server-side:
- User responses saved to `onboarding_attempts` table
- Placement calculated by `retake_onboarding` RPC function
- Scoring algorithm in `calculate_placement` RPC
- Placement history in `user_placements` table

**Why this hybrid approach:**
- Questions rarely change (version control is better than admin UI)
- Scoring must be server-side (prevent manipulation)
- Performance: instant question load + secure calculation
```

**Step 3: Commit**

```bash
git add src/services/onboardingScoringService.ts CLAUDE.md
git commit -m "docs: document static questions architecture

- Add clarifying comments to service layer
- Update CLAUDE.md with onboarding architecture
- Explain hybrid approach (static questions + server scoring)"
```

---

## Task 5: Clean Up Database Functions (Optional)

**Files:**
- Create: `docs/plans/database-cleanup-notes.md`

**Step 1: Document database cleanup**

Create a note about database cleanup (don't actually run migrations yet):

```markdown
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
```

**Step 2: Commit**

```bash
git add docs/plans/database-cleanup-notes.md
git commit -m "docs: add notes on optional database cleanup

- Document which database objects are no longer used by frontend
- Explain why we're keeping them for now
- List what must never be deleted (scoring, responses, placements)"
```

---

## Task 6: Verification Testing

**Files:**
- Test: Browser testing in development mode

**Step 1: Full onboarding flow test**

Run: `npm run dev`

**Test Checklist:**
1. ☐ Navigate to `/onboarding`
2. ☐ Complete all intro screens
3. ☐ Assessment questions appear instantly (no loading spinner)
4. ☐ Answer all questions
5. ☐ Submit assessment
6. ☐ Placement calculation succeeds (this still hits database)
7. ☐ Results screen shows correct starting level
8. ☐ Complete onboarding → redirects to `/dashboard?welcome=true`
9. ☐ Check browser DevTools Network tab: no `get_onboarding_questions` RPC call
10. ☐ Check Supabase logs: `retake_onboarding` RPC still called (expected)

**Step 2: Reconfigure mode test**

Navigate to: `/onboarding?mode=reconfigure`

**Test Checklist:**
1. ☐ Questions load instantly
2. ☐ Previous answers not pre-filled (expected - new assessment)
3. ☐ Can complete assessment
4. ☐ Placement calculation succeeds
5. ☐ Redirects to `/dashboard` (not `/dashboard?welcome=true`)

**Step 3: Production build test**

Run: `npm run build && npm run preview`

Navigate to: `/onboarding`

Expected: Everything works identically to dev mode

**Step 4: Document test results**

Create: `docs/plans/2026-01-20-static-questions-test-results.md`

```markdown
# Static Questions Migration - Test Results

**Date:** 2026-01-20
**Tested by:** [Your name]

## Test Environment
- Node version: [e.g., v20.0.0]
- npm version: [e.g., 10.0.0]
- Browser: [e.g., Chrome 120]

## Test Results

### Development Mode (`npm run dev`)
- [ ] Questions load instantly
- [ ] No loading spinner
- [ ] No RPC call to `get_onboarding_questions`
- [ ] Placement calculation succeeds
- [ ] Onboarding completes successfully

### Reconfigure Mode
- [ ] Questions load instantly
- [ ] Assessment completes
- [ ] Redirects to dashboard

### Production Build (`npm run preview`)
- [ ] All functionality works
- [ ] No console errors

## Performance Metrics
- Questions appear: [instant / <50ms]
- Network requests: [0 for questions, 1 for placement]

## Issues Found
[None / List any issues]

## Conclusion
[Pass / Fail with explanation]
```

**Step 5: Commit test results**

```bash
git add docs/plans/2026-01-20-static-questions-test-results.md
git commit -m "test: document static questions migration verification

- Full onboarding flow tested
- Reconfigure mode tested
- Production build tested
- All tests passing"
```

---

## Summary

**What changed:**
1. ✅ Created `src/data/onboardingQuestions.ts` with static questions
2. ✅ Refactored service layer to use static data
3. ✅ Simplified `AssessmentScreenV2` component (removed loading/error states)
4. ✅ Added documentation
5. ✅ Verified functionality

**What stayed the same:**
- ✅ User responses still saved to database
- ✅ Placement calculation still server-side (secure)
- ✅ Component API unchanged (backward compatible)
- ✅ User experience unchanged (actually better - instant load)

**Performance improvement:**
- Before: ~200-500ms network request to fetch questions
- After: ~0ms (static data, instant access)

**Architecture alignment:**
- Questions: Static data (like `src/data/levels.ts`)
- Progress: Server-side (like `useProgressV2`)
- Consistent pattern throughout the app

---

## Execution Options

Plan complete and saved to `docs/plans/2026-01-20-static-onboarding-questions.md`. Two execution options:

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

**Which approach?**
