# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A transitional housing education platform built with React, TypeScript, Vite, and Supabase. The platform features a gamified learning experience with levels, lessons, execution tasks, progress tracking, leaderboards, and community features.

**Tech Stack:**
- Frontend: React 18, TypeScript, Vite
- UI: shadcn/ui components, Tailwind CSS, Radix UI
- Backend: Supabase (PostgreSQL, Auth, Storage)
- State: React Query (@tanstack/react-query)
- Routing: React Router v6

## Development Commands

```bash
# Development
npm run dev              # Start development server (Vite)

# Building
npm run build            # Production build
npm run build:dev        # Development build with dev mode
npm run preview          # Preview production build locally

# Code Quality
npm run lint             # Run ESLint
```

## Git Workflow

**REQUIRED:** All new features MUST follow this workflow.

### Branch Strategy

```
main (production)
  ↑
dev (development/staging)
  ↑
feature/* branches
```

### Creating a New Feature

**1. Create a feature branch from `dev`:**
```bash
git checkout dev
git pull origin dev
git checkout -b feature/feature-name
```

**2. Develop and commit:**
```bash
# Make your changes
git add .
git commit -m "Descriptive commit message"
```

**3. Before creating PR - verify build and tests:**
```bash
npm run build    # MUST pass
npm run lint     # MUST pass
```

**4. Push and create Pull Request:**
```bash
git push -u origin feature/feature-name
```

**5. Create PR targeting `dev` (NOT `main`):**
- **Base branch:** `dev`
- **Compare branch:** `feature/feature-name`
- Include clear PR description with:
  - Summary of changes
  - Test plan with checkboxes
  - Build/lint verification status

### Pull Request Requirements

**Every PR must:**
- ✅ Target `dev` as base branch
- ✅ Have passing build (`npm run build`)
- ✅ Have passing lint (`npm run lint`)
- ✅ Include descriptive title and summary
- ✅ List test plan with verification steps

**Never:**
- ❌ Create PRs directly to `main`
- ❌ Push to `dev` without PR review
- ❌ Merge PRs with failing builds/tests

### Merge Flow

```
feature/feature-name → (PR) → dev → (release PR) → main
```

**Note:** Only release-ready code from `dev` should be merged to `main` via release PRs.

## Architecture

### Routing Structure

The app uses React Router v6 with two main layout patterns:

1. **DashboardLayout** - Shared layout for most authenticated pages
   - Includes: Sidebar, Header, Footer
   - Routes: `/dashboard`, `/journey`, `/profile`, `/leaderboard`, `/cohort-path`, `/feed`, `/settings`, `/level/:levelId`, `/certifications`

2. **Standalone Lesson Layout** - Full-screen lesson experience
   - Route: `/lesson/:levelId/:lessonId`
   - No shared navigation

All authenticated routes are wrapped with `<ProtectedRoute>` and `<PlatformProvider>`.

### Progress Tracking Architecture (Production Refactor - Phase 0 & 1)

**CRITICAL:** The codebase uses a secure server-side progress tracking system. Points calculations happen in PostgreSQL RPC functions to prevent client-side manipulation.

**Data Flow:**
```
Component
    ↓
useProgressV2 Hook (React Query)
    ↓
progressService.ts (RPC wrappers)
    ↓
PostgreSQL RPC Functions (complete_lesson_with_points, complete_task_with_points, etc.)
    ↓
Database (points_ledger, user_lesson_progress, user_task_progress, user_badges)
```

**Key Files:**
- `src/hooks/useProgressV2.ts` - Main progress hook (secure, server-side)
- `src/hooks/useProgress.ts` - Legacy hook (client-side, being phased out)
- `src/hooks/useProgressMutations.ts` - React Query mutations
- `src/services/progressService.ts` - RPC function wrappers
- `src/contexts/PlatformContext.tsx` - Global state for levels, user, leaderboard

**Points System:**
- Lesson completion: 50 points (idempotent)
- Task completion: 100 points (idempotent)
- Level completion bonus: 250 points + badge (one-time)

**Important Notes:**
- All mutations are idempotent - calling twice doesn't award duplicate points
- Race conditions are prevented via unique constraints in PostgreSQL
- `PlatformContext.tsx` currently imports `useProgressV2 as useProgress` (line 4)
- Points are calculated server-side and cannot be manipulated client-side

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

### Onboarding Copy Standards

All onboarding copy must comply with THH Brand Kit v1.0:
- No exclamation marks (except genuine errors)
- No "Please" in validation messages
- No gamification language (trophies, achievements, sparkles)
- No life coaching voice (journey, calling, thought partner)
- No consumer SaaS boilerplate (Get Started, Join thousands)

See `docs/ONBOARDING_COPY_GUIDELINES.md` and `docs/brand-audit/SHIPPING-CHECKLIST.md`.

### Database Migrations

**Location:** `supabase/migrations/`

**All-in-one migration:** `00_RUN_THIS_ONE.sql` contains all Phase 0 migrations in a single file.

**Individual migrations (01-08):**
1. Levels table
2. Constraints and indexes
3. Logging tables
4. Helper functions
5. Complete lesson RPC
6. Complete task RPC
7. Level completion RPC
8. Monitoring views

**Running migrations:**
- Use Supabase Dashboard SQL Editor
- Or use `supabase db push` with Supabase CLI

**Testing migrations:**
```bash
# Ensure .env has SUPABASE_SERVICE_ROLE_KEY
node tests/test-phase0.js YOUR_USER_ID
```

### State Management

**PlatformContext** (`src/contexts/PlatformContext.tsx`):
- Provides: `levels`, `user`, `cohortMembers`, `leaderboard`, `selectedLevel`
- Handles: Level selection, lesson completion, task completion
- Uses `useProgressV2` internally for all progress operations
- **Note:** Currently unlocks up to Level 2 for testing (line 38: `TEMP_UNLOCK_UP_TO = 2`)

**React Query** is used for all server state:
- Progress tracking (lessons, tasks, badges)
- User profiles
- Community features

### Data Models

**Levels** (`src/data/levels.ts`):
- 9 levels total, each with lessons and execution tasks
- Lessons have videos, objectives, key takeaways, resources
- Tasks have proof types: `checkbox`, `text`, or `file`
- Task statuses: `not_started`, `submitted`, `approved`, `needs_revision`

**User Progress:**
- Lessons: `user_lesson_progress` table
- Tasks: `user_task_progress` table
- Badges: `user_badges` table
- Points: `points_ledger` table (audit trail)

### Path Aliases

TypeScript paths are configured in `tsconfig.json`:
```typescript
"@/*" resolves to "./src/*"
```

Example:
```typescript
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/integrations/supabase/client"
```

## Common Tasks

### Adding a New Level

1. Add level data to `src/data/levels.ts`
2. Update migration `01_levels_table.sql` with new level metadata
3. Update level count in PlatformContext if needed

### Adding a New Lesson

1. Add lesson object to the appropriate level in `src/data/levels.ts`
2. Include: id, title, description, videos, objectives, keyTakeaways, resources
3. Set thumbnail (YouTube auto-thumbnail or custom image)
4. Define apply prompt and input type

### Adding a New Task

1. Add task object to the appropriate level's `executionTasks` array
2. Include: id, title, description, proofType (`checkbox`, `text`, or `file`)
3. Checkbox tasks auto-approve; text/file tasks require admin review

### Working with Progress

**Complete a lesson:**
```typescript
const { completeLesson } = useProgressV2();
await completeLesson({ lessonId: 'lesson-1-1', levelId: 1 });
```

**Complete a task (checkbox - auto-approve):**
```typescript
const { completeTask } = useProgressV2();
await completeTask({ taskId: 'task-1-1', levelId: 1 });
```

**Submit a task (text/file - needs review):**
```typescript
const { submitTask } = useProgressV2();
await submitTask({
  taskId: 'task-1-2',
  levelId: 1,
  proofText: 'My submission...'
});
```

**Check level completion:**
```typescript
const { checkLevelCompletion } = useProgressV2();
await checkLevelCompletion(1);
```

### Testing

**Phase 0 (Database) Tests:**
```bash
node tests/test-phase0.js YOUR_USER_ID
```
Tests all RPC functions, idempotency, race conditions, and points calculations.

**Phase 1 (Component) Tests:**
```bash
# Automated tests
node tests/test-phase1.js

# Browser tests (run in DevTools Console after starting dev server)
# 1. npm run dev
# 2. Login to app
# 3. F12 -> Console
# 4. Copy/paste tests/test-phase1-browser.js
# 5. Run: runPhase1Tests()
```

## Environment Variables

Required variables in `.env`:
```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key  # For running tests
```

**Note:** `.env` is in `.gitignore` - never commit secrets.

## Data Source Toggle (Dev/Prod)

The application supports toggling between mock data (for development) and production Supabase data.

**Location:** `src/lib/api/`

**Files:**
- `types.ts` - TypeScript interfaces for API layer
- `mock.ts` - Mock data implementation (returns fake data)
- `supabase.ts` - Production implementation (calls real Supabase)
- `index.ts` - Main export that toggles between mock and production

**Usage in components:**

```typescript
import { api } from '@/lib/api';

function MyComponent() {
  const { data: cohortMembers } = useQuery({
    queryKey: ['cohortMembers'],
    queryFn: api.getCohortMembers
  });

  // Works with both mock and production data!
}
```

**Toggle between mock and production:**

In `src/lib/api/index.ts`:
```typescript
const USE_MOCK_DATA = false;  // Set to true for mock, false for production
```

**What's included in mock data:**
- 12 fake cohort members with names, points, badges, avatars
- 8 leaderboard entries (top performers)
- Complete user profile with 850 points and 3 badges

**Why use mock data:**
- Develop UI without Supabase connection
- Test edge cases (empty states, many users, etc.)
- Faster development iteration
- No database setup required for UI work

**Important:** Components should not know whether they're using mock or production data. Always import from `@/lib/api` and use the unified API interface.

## Important Conventions

### Component Organization

- `src/components/` - Reusable components
- `src/components/ui/` - shadcn/ui components (auto-generated, minimal edits)
- `src/components/onboarding/` - Onboarding flow screens
- `src/components/community/` - Community/feed components
- `src/components/cohort-path/` - Cohort journey visualization
- `src/pages/` - Route-level page components

### Hooks

- `useAuth()` - Authentication state and methods
- `useProfile()` - Current user profile
- `useProgressV2()` - **USE THIS** for all progress operations (secure)
- `useProgress()` - Legacy hook (being phased out)
- `usePlatform()` - Access PlatformContext
- `useCommunity()` - Community features

### TypeScript Configuration

- **Strict mode is DISABLED** - `noImplicitAny: false`, `strictNullChecks: false`
- **Unused warnings disabled** - `noUnusedLocals: false`, `noUnusedParameters: false`
- Use types from `src/types/` for platform models
- Use types from `src/integrations/supabase/types.ts` for database models

## Known Issues & Gotchas

1. **Testing Level Unlock:** Currently `TEMP_UNLOCK_UP_TO = 2` in PlatformContext.tsx (line 38). Set to 1 for production.

2. **Progress Hook Migration:** Some components may still use the old `useProgress` hook. The standard pattern is:
   ```typescript
   import { useProgressV2 as useProgress } from '@/hooks/useProgressV2';
   ```

3. **Task Approval Flow:**
   - Checkbox tasks: Auto-approved, points awarded immediately
   - Text/file tasks: Submitted for review, points awarded on admin approval

4. **Points Ledger:** Never modify points directly in tables. Always use RPC functions to maintain audit trail integrity.

5. **Git Status Note:** `.env` was removed from version control (see commit: "Remove .env from version control"). Always use `.env.example` as template if it exists.

## Documentation

- `supabase/README.md` - Migration instructions
- `docs/ONBOARDING_LABEL_MAPPING.md` - Onboarding UI/database value mapping
- `docs/archive/` - Completed implementation documentation

## Deployment

Built for deployment on any platform that supports Vite + Supabase:

1. Ensure all migrations are applied in Supabase
2. Run `npm run build`
3. Deploy `dist/` folder to hosting platform
4. Configure environment variables in hosting platform
