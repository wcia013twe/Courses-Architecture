// Data Source Type Definitions
// This file defines the unified interface for the Supabase data source

import {
  Level,
  Lesson,
  ExecutionTask,
  UserProfile,
  Badge,
  LeaderboardEntry,
  UserLessonProgress,
  UserTaskProgress,
  UserBadge,
  PointsEntry,
} from '@/types/platform';

import {
  CompleteLessonResponse,
  CompleteTaskResponse,
  SubmitTaskResponse,
  LevelCompletionResponse,
} from '@/types/rpc';

// Dashboard-specific aggregated types
export interface PhaseProgress {
  phaseName: string;
  completionPercentage: number;
  learningItemsLeft: number;
  executionItemsLeft: number;
}

export interface ActivityFeedItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  activityType: 'lesson_complete' | 'task_complete' | 'badge_earned' | 'level_complete';
  title: string;
  description?: string;
  timestamp: Date;
  levelId?: number;
  levelName?: string;
}

export interface ImpactStats {
  totalPoints: number;
  executionPoints: number;
  consistencyPoints: number;
  contributionPoints: number;
}

export interface UserRanking {
  rank: number;
  userId: string;
  name: string;
  avatar?: string;
  points: number;
  streak: number;
}

export interface DashboardData {
  userProfile: UserProfile;
  phaseProgress: PhaseProgress[];
  activityFeed: ActivityFeedItem[];
  impactStats: ImpactStats;
  topRankings: UserRanking[];
}

// Main DataSource interface
// Implemented by SupabaseDataSource
export interface DataSource {
  // User & Profile
  getCurrentUser(): Promise<UserProfile | null>;
  getUserProfile(userId: string): Promise<UserProfile | null>;
  updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile>;

  // Levels & Content
  getAllLevels(): Promise<Level[]>;
  getLevel(levelId: number): Promise<Level | null>;
  getLessons(levelId: number): Promise<Lesson[]>;
  getLesson(levelId: number, lessonId: string): Promise<Lesson | null>;
  getExecutionTasks(levelId: number): Promise<ExecutionTask[]>;
  getExecutionTask(levelId: number, taskId: string): Promise<ExecutionTask | null>;

  // Progress Queries
  getUserLessonProgress(userId: string, levelId: number): Promise<UserLessonProgress[]>;
  getUserTaskProgress(userId: string, levelId: number): Promise<UserTaskProgress[]>;
  getUserBadges(userId: string): Promise<UserBadge[]>;
  getPointsHistory(userId: string): Promise<PointsEntry[]>;

  // Progress Mutations
  completeLesson(params: {
    userId: string;
    levelId: number;
    lessonId: string;
  }): Promise<CompleteLessonResponse>;

  completeTask(params: {
    userId: string;
    levelId: number;
    taskId: string;
  }): Promise<CompleteTaskResponse>;

  submitTask(params: {
    userId: string;
    levelId: number;
    taskId: string;
    proofText?: string;
    proofFileUrl?: string;
  }): Promise<SubmitTaskResponse>;

  checkLevelCompletion(params: {
    userId: string;
    levelId: number;
  }): Promise<LevelCompletionResponse>;

  // Leaderboard & Rankings
  getLeaderboard(cohortId?: string): Promise<LeaderboardEntry[]>;
  getUserRanking(userId: string, cohortId?: string): Promise<UserRanking | null>;

  // Dashboard Aggregations
  getDashboardData(userId: string): Promise<DashboardData>;
  getPhaseProgress(userId: string): Promise<PhaseProgress[]>;
  getActivityFeed(userId: string, limit?: number): Promise<ActivityFeedItem[]>;
  getImpactStats(userId: string): Promise<ImpactStats>;
}

