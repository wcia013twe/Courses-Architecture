# Dev/Prod Data Source Toggle Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create a configurable data layer that allows toggling between mock data (dev) and real Supabase RPC calls (prod) via environment variable.

**Architecture:** Implements the Strategy pattern with a unified `DataSource` interface. Mock implementation simulates network latency and returns realistic test data. Real implementation wraps existing Supabase RPC functions. Components remain unchanged—they consume the active data source without knowing which is active.

**Tech Stack:** TypeScript, React Query, Vite environment variables

---

## Task 1: Create Type Definitions

**Files:**
- Create: `src/lib/api/types.ts`

**Step 1: Create the types file with DataSource interface**

Create `src/lib/api/types.ts`:

```typescript
import type {
  UserProfile,
  Level,
  LeaderboardEntry,
  CohortMember,
  UserLessonProgress,
  UserTaskProgress,
  UserBadge,
  PointsEntry,
} from '@/types/platform';

import type {
  CompleteLessonResponse,
  CompleteTaskResponse,
  SubmitTaskResponse,
  LevelCompletionResponse,
} from '@/types/rpc';

/**
 * Phase progress for dashboard overview
 */
export interface PhaseProgress {
  phaseName: string;
  completionPercent: number;
  learningItemsLeft: number;
  executionItemsLeft: number;
}

/**
 * Activity feed item for cohort activity stream
 */
export interface ActivityFeedItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  actionType: 'lesson_complete' | 'task_complete' | 'badge_earned' | 'level_complete' | 'community_contribution';
  actionText: string;
  timestamp: Date;
  levelId?: number;
  points?: number;
}

/**
 * Impact stats breakdown
 */
export interface ImpactStats {
  totalPoints: number;
  executionPoints: number;
  consistencyPoints: number;
  contributionPoints: number;
}

/**
 * User ranking in leaderboard
 */
export interface UserRanking {
  position: number;
  userId: string;
  userName: string;
  userAvatar?: string;
  points: number;
  weeklyPoints: number;
  streak: number;
}

/**
 * Dashboard data aggregation
 */
export interface DashboardData {
  currentUser: UserProfile;
  phaseProgress: PhaseProgress[];
  activityFeed: ActivityFeedItem[];
  impactStats: ImpactStats;
  topRankings: UserRanking[];
}

/**
 * Unified DataSource interface
 * All methods return Promises to allow for async operations (network calls, delays, etc.)
 */
export interface DataSource {
  // ========================================
  // QUERIES - Read operations
  // ========================================

  /**
   * Get user's lesson progress
   */
  getLessonProgress(userId: string): Promise<UserLessonProgress[]>;

  /**
   * Get user's task progress
   */
  getTaskProgress(userId: string): Promise<UserTaskProgress[]>;

  /**
   * Get user's earned badges
   */
  getUserBadges(userId: string): Promise<UserBadge[]>;

  /**
   * Get user profile by ID
   */
  getUserProfile(userId: string): Promise<UserProfile | null>;

  /**
   * Get leaderboard entries
   */
  getLeaderboard(limit?: number): Promise<LeaderboardEntry[]>;

  /**
   * Get cohort members
   */
  getCohortMembers(cohortId: string): Promise<CohortMember[]>;

  /**
   * Get dashboard data (aggregated view)
   */
  getDashboardData(userId: string): Promise<DashboardData>;

  // ========================================
  // MUTATIONS - Write operations
  // ========================================

  /**
   * Complete a lesson and award points
   */
  completeLesson(
    userId: string,
    lessonId: string,
    levelId: number
  ): Promise<CompleteLessonResponse>;

  /**
   * Complete a task and award points (checkbox tasks - auto-approve)
   */
  completeTask(
    userId: string,
    taskId: string,
    levelId: number,
    proofText?: string,
    proofFileUrl?: string
  ): Promise<CompleteTaskResponse>;

  /**
   * Submit task for review (text/file tasks - needs admin approval)
   */
  submitTaskForReview(
    userId: string,
    taskId: string,
    levelId: number,
    proofText?: string,
    proofFileUrl?: string
  ): Promise<SubmitTaskResponse>;

  /**
   * Check level completion and award badge + bonus
   */
  checkLevelCompletion(
    userId: string,
    levelId: number
  ): Promise<LevelCompletionResponse>;
}
```

**Step 2: Commit types**

```bash
git add src/lib/api/types.ts
git commit -m "feat(api): add data source type definitions"
```

---

## Task 2: Create Mock Data Source

**Files:**
- Create: `src/lib/api/mock.ts`

**Step 1: Create mock data source with realistic test data**

Create `src/lib/api/mock.ts`:

```typescript
import type {
  UserProfile,
  UserLessonProgress,
  UserTaskProgress,
  UserBadge,
  LeaderboardEntry,
  CohortMember,
} from '@/types/platform';

import type {
  CompleteLessonResponse,
  CompleteTaskResponse,
  SubmitTaskResponse,
  LevelCompletionResponse,
} from '@/types/rpc';

import type {
  DataSource,
  DashboardData,
  PhaseProgress,
  ActivityFeedItem,
  ImpactStats,
  UserRanking,
} from './types';

/**
 * Simulates network latency for realistic mock behavior
 */
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * In-memory storage for mock data state
 */
class MockDataStore {
  private lessonProgress: Map<string, UserLessonProgress[]> = new Map();
  private taskProgress: Map<string, UserTaskProgress[]> = new Map();
  private badges: Map<string, UserBadge[]> = new Map();

  constructor() {
    this.initializeTestData();
  }

  private initializeTestData() {
    // Initialize with some test data for default user
    const testUserId = 'test-user-123';

    // Sample completed lessons
    this.lessonProgress.set(testUserId, [
      {
        id: 'progress-1',
        user_id: testUserId,
        level_id: 1,
        lesson_id: '1-1',
        is_completed: true,
        completed_at: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
        watch_progress: 100,
        videos_watched: JSON.stringify(['v1-1-1', 'v1-1-2', 'v1-1-3']),
        apply_response: 'I am most at risk of jumping into property acquisition before establishing structure.',
        apply_completed: true,
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
    ]);

    // Sample completed tasks
    this.taskProgress.set(testUserId, [
      {
        id: 'task-progress-1',
        user_id: testUserId,
        level_id: 1,
        task_id: 'task-1-1',
        is_completed: true,
        completed_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        proof_text: null,
        proof_file_url: null,
        points_earned: 100,
        status: 'approved',
        admin_feedback: null,
        submitted_at: new Date(Date.now() - 86400000).toISOString(),
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        updated_at: new Date(Date.now() - 86400000).toISOString(),
      },
    ]);

    // Sample badges
    this.badges.set(testUserId, []);
  }

  getLessonProgress(userId: string): UserLessonProgress[] {
    return this.lessonProgress.get(userId) || [];
  }

  getTaskProgress(userId: string): UserTaskProgress[] {
    return this.taskProgress.get(userId) || [];
  }

  getBadges(userId: string): UserBadge[] {
    return this.badges.get(userId) || [];
  }

  addLessonProgress(userId: string, progress: UserLessonProgress) {
    const existing = this.lessonProgress.get(userId) || [];
    this.lessonProgress.set(userId, [...existing, progress]);
  }

  addTaskProgress(userId: string, progress: UserTaskProgress) {
    const existing = this.taskProgress.get(userId) || [];
    this.taskProgress.set(userId, [...existing, progress]);
  }

  addBadge(userId: string, badge: UserBadge) {
    const existing = this.badges.get(userId) || [];
    this.badges.set(userId, [...existing, badge]);
  }
}

const store = new MockDataStore();

/**
 * Mock DataSource implementation for development
 */
export const mockDataSource: DataSource = {
  async getLessonProgress(userId: string): Promise<UserLessonProgress[]> {
    await delay();
    return store.getLessonProgress(userId);
  },

  async getTaskProgress(userId: string): Promise<UserTaskProgress[]> {
    await delay();
    return store.getTaskProgress(userId);
  },

  async getUserBadges(userId: string): Promise<UserBadge[]> {
    await delay();
    return store.getBadges(userId);
  },

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    await delay();

    // Return mock user profile
    return {
      id: userId,
      name: 'Alex Johnson',
      avatar: undefined,
      location: 'Portland, OR',
      operatorStatus: 'preparing',
      currentLevel: 1,
      totalPoints: 150,
      streakDays: 3,
      badges: [],
      executionTasksCompleted: 1,
      communityContributions: 0,
      joinedAt: new Date(Date.now() - 86400000 * 7), // 7 days ago
      cohortId: 'cohort-beta-1',
    };
  },

  async getLeaderboard(limit: number = 10): Promise<LeaderboardEntry[]> {
    await delay();

    // Return mock leaderboard data
    return [
      {
        rank: 1,
        user: {
          id: 'user-1',
          name: 'Sarah Mitchell',
          currentLevel: 2,
          points: 450,
          executionTasksCompleted: 5,
        },
        weeklyPoints: 250,
        streak: 7,
      },
      {
        rank: 2,
        user: {
          id: 'user-2',
          name: 'Marcus Thompson',
          currentLevel: 2,
          points: 380,
          executionTasksCompleted: 4,
        },
        weeklyPoints: 180,
        streak: 5,
      },
      {
        rank: 3,
        user: {
          id: 'user-3',
          name: 'Jennifer Lopez',
          currentLevel: 1,
          points: 320,
          executionTasksCompleted: 3,
        },
        weeklyPoints: 170,
        streak: 4,
      },
    ].slice(0, limit);
  },

  async getCohortMembers(cohortId: string): Promise<CohortMember[]> {
    await delay();

    return [
      {
        id: 'user-1',
        name: 'Sarah Mitchell',
        currentLevel: 2,
        points: 450,
        executionTasksCompleted: 5,
      },
      {
        id: 'user-2',
        name: 'Marcus Thompson',
        currentLevel: 2,
        points: 380,
        executionTasksCompleted: 4,
      },
      {
        id: 'user-3',
        name: 'Jennifer Lopez',
        currentLevel: 1,
        points: 320,
        executionTasksCompleted: 3,
      },
    ];
  },

  async getDashboardData(userId: string): Promise<DashboardData> {
    await delay(400); // Slightly longer for aggregated data

    const currentUser = await mockDataSource.getUserProfile(userId);

    const phaseProgress: PhaseProgress[] = [
      {
        phaseName: 'Foundation',
        completionPercent: 35,
        learningItemsLeft: 3,
        executionItemsLeft: 4,
      },
      {
        phaseName: 'Population & Purpose',
        completionPercent: 0,
        learningItemsLeft: 4,
        executionItemsLeft: 5,
      },
    ];

    const activityFeed: ActivityFeedItem[] = [
      {
        id: 'activity-1',
        userId: 'user-1',
        userName: 'Sarah Mitchell',
        actionType: 'level_complete',
        actionText: 'completed Foundation',
        timestamp: new Date(Date.now() - 3600000), // 1 hour ago
        levelId: 1,
        points: 250,
      },
      {
        id: 'activity-2',
        userId: 'user-2',
        userName: 'Marcus Thompson',
        actionType: 'task_complete',
        actionText: 'completed task "Define Your Population"',
        timestamp: new Date(Date.now() - 7200000), // 2 hours ago
        levelId: 1,
        points: 100,
      },
      {
        id: 'activity-3',
        userId: 'user-3',
        userName: 'Jennifer Lopez',
        actionType: 'lesson_complete',
        actionText: 'completed "Population Discovery"',
        timestamp: new Date(Date.now() - 10800000), // 3 hours ago
        levelId: 1,
        points: 50,
      },
    ];

    const impactStats: ImpactStats = {
      totalPoints: currentUser?.totalPoints || 0,
      executionPoints: 100,
      consistencyPoints: 30,
      contributionPoints: 20,
    };

    const topRankings: UserRanking[] = [
      {
        position: 1,
        userId: 'user-1',
        userName: 'Sarah Mitchell',
        userAvatar: undefined,
        points: 450,
        weeklyPoints: 250,
        streak: 7,
      },
      {
        position: 2,
        userId: 'user-2',
        userName: 'Marcus Thompson',
        userAvatar: undefined,
        points: 380,
        weeklyPoints: 180,
        streak: 5,
      },
      {
        position: 3,
        userId: 'user-3',
        userName: 'Jennifer Lopez',
        userAvatar: undefined,
        points: 320,
        weeklyPoints: 170,
        streak: 4,
      },
    ];

    return {
      currentUser: currentUser!,
      phaseProgress,
      activityFeed,
      impactStats,
      topRankings,
    };
  },

  async completeLesson(
    userId: string,
    lessonId: string,
    levelId: number
  ): Promise<CompleteLessonResponse> {
    await delay();

    const existing = store.getLessonProgress(userId);
    const alreadyCompleted = existing.some(lp => lp.lesson_id === lessonId && lp.is_completed);

    if (!alreadyCompleted) {
      const newProgress: UserLessonProgress = {
        id: `progress-${Date.now()}`,
        user_id: userId,
        level_id: levelId,
        lesson_id: lessonId,
        is_completed: true,
        completed_at: new Date().toISOString(),
        watch_progress: 100,
        videos_watched: null,
        apply_response: null,
        apply_completed: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      store.addLessonProgress(userId, newProgress);
    }

    return {
      success: true,
      already_completed: alreadyCompleted,
      points_awarded: alreadyCompleted ? 0 : 50,
    };
  },

  async completeTask(
    userId: string,
    taskId: string,
    levelId: number,
    proofText?: string,
    proofFileUrl?: string
  ): Promise<CompleteTaskResponse> {
    await delay();

    const existing = store.getTaskProgress(userId);
    const alreadyCompleted = existing.some(tp => tp.task_id === taskId && tp.is_completed);

    if (!alreadyCompleted) {
      const newProgress: UserTaskProgress = {
        id: `task-progress-${Date.now()}`,
        user_id: userId,
        level_id: levelId,
        task_id: taskId,
        is_completed: true,
        completed_at: new Date().toISOString(),
        proof_text: proofText || null,
        proof_file_url: proofFileUrl || null,
        points_earned: 100,
        status: 'approved',
        admin_feedback: null,
        submitted_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      store.addTaskProgress(userId, newProgress);
    }

    return {
      success: true,
      already_completed: alreadyCompleted,
      points_awarded: alreadyCompleted ? 0 : 100,
    };
  },

  async submitTaskForReview(
    userId: string,
    taskId: string,
    levelId: number,
    proofText?: string,
    proofFileUrl?: string
  ): Promise<SubmitTaskResponse> {
    await delay();

    const newProgress: UserTaskProgress = {
      id: `task-progress-${Date.now()}`,
      user_id: userId,
      level_id: levelId,
      task_id: taskId,
      is_completed: false,
      completed_at: null,
      proof_text: proofText || null,
      proof_file_url: proofFileUrl || null,
      points_earned: 0,
      status: 'submitted',
      admin_feedback: null,
      submitted_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    store.addTaskProgress(userId, newProgress);

    return {
      success: true,
      status: 'submitted',
    };
  },

  async checkLevelCompletion(
    userId: string,
    levelId: number
  ): Promise<LevelCompletionResponse> {
    await delay();

    // Mock: assume level is not yet completed
    return {
      success: true,
      level_completed: false,
      points_awarded: 0,
      completed_lessons: 1,
      total_lessons: 4,
      approved_tasks: 1,
      total_tasks: 5,
    };
  },
};
```

**Step 2: Commit mock implementation**

```bash
git add src/lib/api/mock.ts
git commit -m "feat(api): add mock data source implementation"
```

---

## Task 3: Create Supabase Data Source

**Files:**
- Create: `src/lib/api/supabase.ts`

**Step 1: Create Supabase data source wrapping existing services**

Create `src/lib/api/supabase.ts`:

```typescript
import { supabase } from '@/integrations/supabase/client';
import * as progressService from '@/services/progressService';
import type {
  UserProfile,
  UserLessonProgress,
  UserTaskProgress,
  UserBadge,
  LeaderboardEntry,
  CohortMember,
} from '@/types/platform';

import type {
  CompleteLessonResponse,
  CompleteTaskResponse,
  SubmitTaskResponse,
  LevelCompletionResponse,
} from '@/types/rpc';

import type {
  DataSource,
  DashboardData,
  PhaseProgress,
  ActivityFeedItem,
  ImpactStats,
  UserRanking,
} from './types';

import { LEVELS } from '@/data/levels';

/**
 * Production DataSource implementation using Supabase RPC functions
 */
export const supabaseDataSource: DataSource = {
  async getLessonProgress(userId: string): Promise<UserLessonProgress[]> {
    const { data, error } = await supabase
      .from('user_lesson_progress')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    return (data as UserLessonProgress[]) || [];
  },

  async getTaskProgress(userId: string): Promise<UserTaskProgress[]> {
    const { data, error } = await supabase
      .from('user_task_progress')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    return (data as UserTaskProgress[]) || [];
  },

  async getUserBadges(userId: string): Promise<UserBadge[]> {
    const { data, error } = await supabase
      .from('user_badges')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    return (data as UserBadge[]) || [];
  },

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!profile) return null;

    // Map database profile to UserProfile type
    return {
      id: profile.id,
      name: profile.full_name || '',
      avatar: profile.avatar_url || undefined,
      location: profile.location || undefined,
      operatorStatus: (profile.operator_status as 'preparing' | 'operating') || 'preparing',
      currentLevel: profile.current_level || 1,
      totalPoints: profile.total_points || 0,
      streakDays: profile.streak_days || 0,
      badges: [],
      executionTasksCompleted: profile.execution_tasks_completed || 0,
      communityContributions: profile.community_contributions || 0,
      joinedAt: profile.created_at ? new Date(profile.created_at) : new Date(),
      cohortId: profile.cohort_id || 'cohort-beta-1',
    };
  },

  async getLeaderboard(limit: number = 10): Promise<LeaderboardEntry[]> {
    // TODO: Implement real leaderboard query when RPC function exists
    // For now, return empty array
    return [];
  },

  async getCohortMembers(cohortId: string): Promise<CohortMember[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, current_level, total_points, execution_tasks_completed')
      .eq('cohort_id', cohortId)
      .order('total_points', { ascending: false });

    if (error) throw error;

    return (data || []).map(member => ({
      id: member.id,
      name: member.full_name || '',
      currentLevel: member.current_level || 1,
      points: member.total_points || 0,
      executionTasksCompleted: member.execution_tasks_completed || 0,
    }));
  },

  async getDashboardData(userId: string): Promise<DashboardData> {
    // Fetch all required data in parallel
    const [
      currentUser,
      lessonProgress,
      taskProgress,
      cohortMembers,
    ] = await Promise.all([
      supabaseDataSource.getUserProfile(userId),
      supabaseDataSource.getLessonProgress(userId),
      supabaseDataSource.getTaskProgress(userId),
      supabaseDataSource.getCohortMembers('cohort-beta-1'), // TODO: use user's actual cohort
    ]);

    if (!currentUser) {
      throw new Error('User profile not found');
    }

    // Calculate phase progress based on actual completion data
    const phaseProgress: PhaseProgress[] = LEVELS.map(level => {
      const totalLessons = level.lessons.length;
      const totalTasks = level.executionTasks.length;

      const completedLessons = lessonProgress.filter(
        lp => lp.level_id === level.id && lp.is_completed
      ).length;

      const completedTasks = taskProgress.filter(
        tp => tp.level_id === level.id && tp.is_completed
      ).length;

      const totalItems = totalLessons + totalTasks;
      const completedItems = completedLessons + completedTasks;
      const completionPercent = totalItems > 0
        ? Math.round((completedItems / totalItems) * 100)
        : 0;

      return {
        phaseName: level.name,
        completionPercent,
        learningItemsLeft: totalLessons - completedLessons,
        executionItemsLeft: totalTasks - completedTasks,
      };
    });

    // TODO: Fetch real activity feed when implemented
    const activityFeed: ActivityFeedItem[] = [];

    // Calculate impact stats from points ledger
    // TODO: Break down by source when points_ledger query is implemented
    const impactStats: ImpactStats = {
      totalPoints: currentUser.totalPoints,
      executionPoints: currentUser.totalPoints * 0.6, // Approximate
      consistencyPoints: currentUser.totalPoints * 0.2,
      contributionPoints: currentUser.totalPoints * 0.2,
    };

    // Create rankings from cohort members
    const topRankings: UserRanking[] = cohortMembers
      .slice(0, 10)
      .map((member, index) => ({
        position: index + 1,
        userId: member.id,
        userName: member.name,
        userAvatar: undefined,
        points: member.points,
        weeklyPoints: 0, // TODO: calculate from points_ledger when available
        streak: 0, // TODO: fetch from profiles
      }));

    return {
      currentUser,
      phaseProgress,
      activityFeed,
      impactStats,
      topRankings,
    };
  },

  async completeLesson(
    userId: string,
    lessonId: string,
    levelId: number
  ): Promise<CompleteLessonResponse> {
    return progressService.completeLesson(userId, lessonId, levelId);
  },

  async completeTask(
    userId: string,
    taskId: string,
    levelId: number,
    proofText?: string,
    proofFileUrl?: string
  ): Promise<CompleteTaskResponse> {
    return progressService.completeTask(userId, taskId, levelId, proofText, proofFileUrl);
  },

  async submitTaskForReview(
    userId: string,
    taskId: string,
    levelId: number,
    proofText?: string,
    proofFileUrl?: string
  ): Promise<SubmitTaskResponse> {
    return progressService.submitTaskForReview(userId, taskId, levelId, proofText, proofFileUrl);
  },

  async checkLevelCompletion(
    userId: string,
    levelId: number
  ): Promise<LevelCompletionResponse> {
    return progressService.checkLevelCompletion(userId, levelId);
  },
};
```

**Step 2: Commit Supabase implementation**

```bash
git add src/lib/api/supabase.ts
git commit -m "feat(api): add Supabase data source implementation"
```

---

## Task 4: Create Data Source Selector

**Files:**
- Create: `src/lib/api/index.ts`

**Step 1: Create the data source selector with env var logic**

Create `src/lib/api/index.ts`:

```typescript
import type { DataSource } from './types';
import { mockDataSource } from './mock';
import { supabaseDataSource } from './supabase';

/**
 * Determines which data source to use based on environment variable
 *
 * Set VITE_USE_MOCK_DATA=true in .env to use mock data source
 * Set VITE_USE_MOCK_DATA=false or leave unset to use Supabase
 */
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true';

/**
 * Active data source - either mock or real Supabase
 * Components should import this instead of calling Supabase directly
 */
export const dataSource: DataSource = USE_MOCK_DATA
  ? mockDataSource
  : supabaseDataSource;

/**
 * Log which data source is active (dev mode only)
 */
if (import.meta.env.DEV) {
  console.log(
    `[DataSource] Using ${USE_MOCK_DATA ? 'MOCK' : 'SUPABASE'} data source`
  );
}

// Re-export types for convenience
export type * from './types';
```

**Step 2: Commit data source selector**

```bash
git add src/lib/api/index.ts
git commit -m "feat(api): add data source selector with env var toggle"
```

---

## Task 5: Create .env.example File

**Files:**
- Create: `.env.example`

**Step 1: Create .env.example with documentation**

Create `.env.example`:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Data Source Toggle
# Set to "true" to use mock data (for development without Supabase)
# Set to "false" or leave unset to use real Supabase RPC calls (production)
VITE_USE_MOCK_DATA=false

# Service Role Key (for running tests)
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

**Step 2: Commit .env.example**

```bash
git add .env.example
git commit -m "docs: add .env.example with mock data toggle documentation"
```

---

## Task 6: Update CLAUDE.md Documentation

**Files:**
- Modify: `CLAUDE.md`

**Step 1: Add section about data source toggle**

Add this section to `CLAUDE.md` after the "Environment Variables" section:

```markdown
## Data Source Toggle (Dev/Prod)

The app supports toggling between mock data (development) and real Supabase RPC calls (production) via environment variable.

**Location:** `src/lib/api/`

**Files:**
- `types.ts` - TypeScript interfaces for DataSource and all data shapes
- `mock.ts` - Mock implementation with realistic test data and simulated latency
- `supabase.ts` - Production implementation wrapping Supabase RPC calls
- `index.ts` - Exports active data source based on `VITE_USE_MOCK_DATA` env var

**Usage:**

```typescript
import { dataSource } from '@/lib/api';

// In a component or hook
const dashboardData = await dataSource.getDashboardData(userId);
const lessonProgress = await dataSource.getLessonProgress(userId);
```

**Toggle between mock and production:**

1. **Development (mock data):** Set `VITE_USE_MOCK_DATA=true` in `.env`
2. **Production (real Supabase):** Set `VITE_USE_MOCK_DATA=false` or leave unset

**Mock data includes:**
- Phase progress (Foundation, Population & Purpose)
- Cohort activity feed (lesson completions, task submissions, badges earned)
- Impact stats breakdown (execution, consistency, contribution points)
- User rankings (top 10 leaderboard)
- Current user profile with realistic test data
- Simulated network latency (300-400ms) for realistic behavior

**Why use mock data:**
- Develop UI without needing Supabase running
- Test edge cases with controlled data
- Faster iteration during frontend development
- Avoid rate limits during rapid development

**Important:** Components don't need to know which data source is active. They always import from `@/lib/api` and get the correct implementation automatically.
```

**Step 2: Commit documentation update**

```bash
git add CLAUDE.md
git commit -m "docs: add data source toggle documentation to CLAUDE.md"
```

---

## Task 7: Create Example Usage Hook

**Files:**
- Create: `src/hooks/useDashboardData.ts` (example hook showing usage)

**Step 1: Create example hook using the new data source**

Create `src/hooks/useDashboardData.ts`:

```typescript
import { useQuery } from '@tanstack/react-query';
import { dataSource } from '@/lib/api';
import { useAuth } from './useAuth';
import type { DashboardData } from '@/lib/api/types';

/**
 * Example hook showing how to use the new data source layer
 *
 * This demonstrates:
 * - Importing from @/lib/api (automatically gets mock or real based on env)
 * - Using React Query for caching
 * - TypeScript types from the data source
 */
export function useDashboardData() {
  const { user } = useAuth();

  const { data, isLoading, error, refetch } = useQuery<DashboardData>({
    queryKey: ['dashboard-data', user?.id],
    queryFn: async () => {
      if (!user?.id) {
        throw new Error('User not authenticated');
      }
      return dataSource.getDashboardData(user.id);
    },
    enabled: !!user?.id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  return {
    dashboardData: data,
    isLoading,
    error,
    refetch,
  };
}
```

**Step 2: Commit example hook**

```bash
git add src/hooks/useDashboardData.ts
git commit -m "feat(hooks): add useDashboardData example hook"
```

---

## Task 8: Add README Section

**Files:**
- Modify: `README.md` (or create if doesn't exist)

**Step 1: Add toggle instructions to README**

Add this section to the README:

```markdown
## Development Mode: Using Mock Data

This project supports a mock data mode for faster frontend development without requiring a Supabase connection.

### Quick Start with Mock Data

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Set the mock data flag:
   ```bash
   VITE_USE_MOCK_DATA=true
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```

The app will now use realistic mock data instead of making Supabase RPC calls.

### Switching Back to Production Data

1. Update `.env`:
   ```bash
   VITE_USE_MOCK_DATA=false
   ```

2. Ensure your Supabase credentials are set:
   ```bash
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

3. Restart the dev server

### How It Works

- All data access goes through `src/lib/api/`
- The `dataSource` object automatically switches between mock and real implementations
- Components remain unchanged—they don't know which data source is active
- Mock data includes realistic test data with simulated network latency
```

**Step 2: Commit README update**

```bash
git add README.md
git commit -m "docs: add mock data toggle instructions to README"
```

---

## Testing & Verification

**Manual Testing Steps:**

1. **Test with mock data:**
   ```bash
   # In .env
   VITE_USE_MOCK_DATA=true

   npm run dev
   ```
   - Open browser console - should see: `[DataSource] Using MOCK data source`
   - Navigate to dashboard - should see mock data
   - Complete a lesson - should work with mock store
   - Check network tab - no Supabase requests

2. **Test with real Supabase:**
   ```bash
   # In .env
   VITE_USE_MOCK_DATA=false

   npm run dev
   ```
   - Open browser console - should see: `[DataSource] Using SUPABASE data source`
   - Navigate to dashboard - should see real data
   - Complete a lesson - should call RPC function
   - Check network tab - should see Supabase requests

3. **Test TypeScript compilation:**
   ```bash
   npm run build
   ```
   - Should compile without errors
   - Check that both mock and supabase implementations satisfy DataSource interface

4. **Test the example hook:**
   - Create a test component that uses `useDashboardData()`
   - Verify it works with both mock and real data sources
   - Check React Query DevTools to see caching behavior

---

## Summary

This implementation creates a clean data layer abstraction that:

1. **Unified interface** - `DataSource` interface defines all data operations
2. **Two implementations** - Mock (dev) and Supabase (prod) both implement the same interface
3. **Environment-based toggle** - `VITE_USE_MOCK_DATA` env var controls which is active
4. **Component-agnostic** - Components import from `@/lib/api` and don't care which implementation is used
5. **Realistic mocks** - Mock data includes simulated latency and realistic test data
6. **Type-safe** - Full TypeScript support with shared types
7. **Well-documented** - .env.example, CLAUDE.md, and README all explain the toggle

**Key Benefits:**
- Faster frontend development without Supabase dependency
- Easy testing with controlled mock data
- Same code works in dev and prod (just flip env var)
- No component changes needed to switch data sources
- Clear separation of concerns (data layer vs UI layer)

**Next Steps After Implementation:**
- Migrate existing components to use `dataSource` instead of direct Supabase calls
- Add more mock scenarios for edge cases
- Implement real queries for leaderboard and activity feed
- Add E2E tests that run against mock data
