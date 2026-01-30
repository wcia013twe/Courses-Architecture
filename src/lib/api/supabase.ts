// Supabase Data Source Implementation
// Production implementation using real Supabase RPC functions and database queries

import { supabase } from '@/integrations/supabase/client';
import * as progressService from '@/services/progressService';

import {
  Level,
  Lesson,
  ExecutionTask,
  UserProfile,
  LeaderboardEntry,
  UserLessonProgress,
  UserTaskProgress,
  UserBadge,
  PointsEntry,
  Video,
  Resource,
} from '@/types/platform';

import { LEVELS } from '@/data/levels';

import {
  CompleteLessonResponse,
  CompleteTaskResponse,
  SubmitTaskResponse,
  LevelCompletionResponse,
} from '@/types/rpc';

import {
  DataSource,
  PhaseProgress,
  ActivityFeedItem,
  ImpactStats,
  UserRanking,
  DashboardData,
} from './types';

// Supabase DataSource implementation
export const supabaseDataSource: DataSource = {
  // ========================================
  // User & Profile
  // ========================================

  async getCurrentUser(): Promise<UserProfile | null> {
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return null;
    }

    // Map database profile to UserProfile
    return {
      id: profile.id,
      name: profile.full_name || 'User',
      avatar: profile.avatar_url || undefined,
      location: profile.location || undefined,
      operatorStatus: (profile.operator_status as 'preparing' | 'operating') || undefined,
      currentLevel: profile.current_level || 1,
      totalPoints: profile.total_points || 0,
      streakDays: profile.streak_days || 0,
      badges: [], // Will be fetched separately via getUserBadges
      executionTasksCompleted: profile.execution_tasks_completed || 0,
      communityContributions: profile.community_contributions || 0,
      joinedAt: new Date(profile.created_at || Date.now()),
      cohortId: profile.cohort_id || 'default',
    };
  },

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !profile) {
      return null;
    }

    return {
      id: profile.id,
      name: profile.full_name || 'User',
      avatar: profile.avatar_url || undefined,
      location: profile.location || undefined,
      operatorStatus: (profile.operator_status as 'preparing' | 'operating') || undefined,
      currentLevel: profile.current_level || 1,
      totalPoints: profile.total_points || 0,
      streakDays: profile.streak_days || 0,
      badges: [],
      executionTasksCompleted: profile.execution_tasks_completed || 0,
      communityContributions: profile.community_contributions || 0,
      joinedAt: new Date(profile.created_at || Date.now()),
      cohortId: profile.cohort_id || 'default',
    };
  },

  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    // Map UserProfile updates to database columns
    const dbUpdates: Record<string, string | number | undefined> = {};

    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.avatar !== undefined) dbUpdates.avatar_url = updates.avatar;
    if (updates.location !== undefined) dbUpdates.location = updates.location;
    if (updates.operatorStatus !== undefined) dbUpdates.operator_status = updates.operatorStatus;
    if (updates.currentLevel !== undefined) dbUpdates.current_level = updates.currentLevel;
    if (updates.cohortId !== undefined) dbUpdates.cohort_id = updates.cohortId;

    const { data: profile, error } = await supabase
      .from('profiles')
      .update(dbUpdates)
      .eq('id', userId)
      .select()
      .single();

    if (error || !profile) {
      throw new Error(`Failed to update profile: ${error?.message || 'Unknown error'}`);
    }

    return {
      id: profile.id,
      name: profile.full_name || 'User',
      avatar: profile.avatar_url || undefined,
      location: profile.location || undefined,
      operatorStatus: (profile.operator_status as 'preparing' | 'operating') || undefined,
      currentLevel: profile.current_level || 1,
      totalPoints: profile.total_points || 0,
      streakDays: profile.streak_days || 0,
      badges: [],
      executionTasksCompleted: profile.execution_tasks_completed || 0,
      communityContributions: profile.community_contributions || 0,
      joinedAt: new Date(profile.created_at || Date.now()),
      cohortId: profile.cohort_id || 'default',
    };
  },

  // ========================================
  // Levels & Content (from database)
  // ========================================

  async getAllLevels(): Promise<Level[]> {
    // Return static levels from LEVELS constant
    // Progress calculation happens elsewhere (in useProgressV2)
    return LEVELS.map(level => ({
      ...level,
      learningProgress: 0,
      executionProgress: 0,
      isUnlocked: false,
      isCompleted: false,
    }));
  },

  async getLevel(levelId: number): Promise<Level | null> {
    // Return static level from LEVELS constant
    const level = LEVELS.find(l => l.id === levelId);
    if (!level) return null;

    return {
      ...level,
      learningProgress: 0,
      executionProgress: 0,
      isUnlocked: false,
      isCompleted: false,
    };
  },

  async getLessons(levelId: number): Promise<Lesson[]> {
    // Return static lessons from LEVELS constant
    const level = LEVELS.find(l => l.id === levelId);
    return level?.lessons || [];
  },

  async getLesson(levelId: number, lessonId: string): Promise<Lesson | null> {
    // Return static lesson from LEVELS constant
    const level = LEVELS.find(l => l.id === levelId);
    if (!level) return null;

    const lesson = level.lessons.find(l => l.id === lessonId);
    return lesson || null;
  },

  async getExecutionTasks(levelId: number): Promise<ExecutionTask[]> {
    // Return static execution tasks from LEVELS constant
    const level = LEVELS.find(l => l.id === levelId);
    return level?.executionTasks || [];
  },

  async getExecutionTask(levelId: number, taskId: string): Promise<ExecutionTask | null> {
    // Return static execution task from LEVELS constant
    const level = LEVELS.find(l => l.id === levelId);
    if (!level) return null;

    const task = level.executionTasks.find(t => t.id === taskId);
    return task || null;
  },

  // ========================================
  // Progress Queries
  // ========================================

  async getUserLessonProgress(userId: string, levelId: number): Promise<UserLessonProgress[]> {
    const { data, error } = await supabase
      .from('user_lesson_progress')
      .select('*')
      .eq('user_id', userId)
      .eq('level_id', levelId);

    if (error) {
      throw new Error(`Failed to fetch lesson progress: ${error.message}`);
    }

    // Map database result to UserLessonProgress with proper types
    return (data || []).map(row => ({
      ...row,
      videos_watched: typeof row.videos_watched === 'string' ? row.videos_watched : JSON.stringify(row.videos_watched),
    })) as UserLessonProgress[];
  },

  async getUserTaskProgress(userId: string, levelId: number): Promise<UserTaskProgress[]> {
    const { data, error } = await supabase
      .from('user_task_progress')
      .select('*')
      .eq('user_id', userId)
      .eq('level_id', levelId);

    if (error) {
      throw new Error(`Failed to fetch task progress: ${error.message}`);
    }

    // Map database result to UserTaskProgress with proper types
    return (data || []).map(row => ({
      ...row,
      proof_url: row.proof_file_url,
      submission_type: row.proof_file_url ? 'file' as const : row.proof_text ? 'text' as const : null,
      status: row.status as UserTaskProgress['status'],
    })) as UserTaskProgress[];
  },

  async getUserBadges(userId: string): Promise<UserBadge[]> {
    const { data, error } = await supabase
      .from('user_badges')
      .select('*')
      .eq('user_id', userId)
      .order('earned_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch badges: ${error.message}`);
    }

    return data || [];
  },

  async getPointsHistory(userId: string): Promise<PointsEntry[]> {
    const { data, error } = await supabase
      .from('points_ledger')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch points history: ${error.message}`);
    }

    return data || [];
  },

  // ========================================
  // Progress Mutations (delegate to progressService)
  // ========================================

  async completeLesson(params: {
    userId: string;
    levelId: number;
    lessonId: string;
  }): Promise<CompleteLessonResponse> {
    return progressService.completeLesson(params.userId, params.lessonId, params.levelId);
  },

  async completeTask(params: {
    userId: string;
    levelId: number;
    taskId: string;
  }): Promise<CompleteTaskResponse> {
    return progressService.completeTask(params.userId, params.taskId, params.levelId);
  },

  async submitTask(params: {
    userId: string;
    levelId: number;
    taskId: string;
    proofText?: string;
    proofFileUrl?: string;
  }): Promise<SubmitTaskResponse> {
    return progressService.submitTaskForReview(
      params.userId,
      params.taskId,
      params.levelId,
      params.proofText,
      params.proofFileUrl
    );
  },

  async checkLevelCompletion(params: {
    userId: string;
    levelId: number;
  }): Promise<LevelCompletionResponse> {
    return progressService.checkLevelCompletion(params.userId, params.levelId);
  },

  // ========================================
  // Leaderboard & Rankings
  // ========================================

  async getLeaderboard(cohortId?: string): Promise<LeaderboardEntry[]> {
    let query = supabase
      .from('profiles')
      .select('id, full_name, avatar_url, current_level, total_points, execution_tasks_completed, streak_days')
      .order('total_points', { ascending: false });

    if (cohortId) {
      query = query.eq('cohort_id', cohortId);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch leaderboard: ${error.message}`);
    }

    return (data || []).map((profile, index) => ({
      rank: index + 1,
      user: {
        id: profile.id,
        name: profile.full_name || 'User',
        avatar: profile.avatar_url || undefined,
        currentLevel: profile.current_level || 1,
        points: profile.total_points || 0,
        executionTasksCompleted: profile.execution_tasks_completed || 0,
      },
      // BACKEND TASK: weeklyPoints should be calculated from points_ledger table
      // Query: SUM(points) WHERE created_at >= NOW() - INTERVAL '7 days'
      // Consider adding to profiles table or creating a view for performance
      weeklyPoints: 0,
      streak: profile.streak_days || 0,
    }));
  },

  async getUserRanking(userId: string, cohortId?: string): Promise<UserRanking | null> {
    const leaderboard = await this.getLeaderboard(cohortId);
    const entry = leaderboard.find(e => e.user.id === userId);

    if (!entry) return null;

    return {
      rank: entry.rank,
      userId: entry.user.id,
      name: entry.user.name,
      avatar: entry.user.avatar,
      points: entry.user.points,
      streak: entry.streak,
    };
  },

  // ========================================
  // Dashboard Aggregations
  // ========================================

  async getDashboardData(userId: string): Promise<DashboardData> {
    // Use new consolidated RPC function for maximum performance
    // This replaces 7-8 separate queries with a single optimized query
    const { data, error } = await supabase.rpc('get_dashboard_data', {
      p_user_id: userId,
      p_activity_limit: 10,
    });

    if (error) {
      console.error('Error fetching dashboard data via RPC:', error);
      // Fallback to old method if RPC fails
      return this.getDashboardDataFallback(userId);
    }

    if (!data) {
      throw new Error(`No dashboard data returned for user ${userId}`);
    }

    // Map RPC response to DashboardData type
    return {
      userProfile: {
        id: data.userProfile.id,
        name: data.userProfile.name,
        avatar: data.userProfile.avatar,
        location: data.userProfile.location,
        operatorStatus: data.userProfile.operatorStatus,
        currentLevel: data.userProfile.currentLevel,
        totalPoints: data.userProfile.totalPoints,
        streakDays: data.userProfile.streakDays,
        badges: [], // Badges are in separate array
        executionTasksCompleted: data.userProfile.executionTasksCompleted,
        communityContributions: data.userProfile.communityContributions,
        joinedAt: new Date(data.userProfile.joinedAt),
        cohortId: data.userProfile.cohortId,
      },
      phaseProgress: data.phaseProgress || [],
      activityFeed: (data.activityFeed || []).map((item: ActivityFeedItem & { timestamp: string }) => ({
        ...item,
        timestamp: new Date(item.timestamp),
      })),
      impactStats: data.impactStats || {
        totalPoints: 0,
        executionPoints: 0,
        consistencyPoints: 0,
        contributionPoints: 0,
      },
      topRankings: data.topRankings || [],
    };
  },

  // Fallback method using original implementation (7-8 queries)
  async getDashboardDataFallback(userId: string): Promise<DashboardData> {
    const userProfile = await this.getUserProfile(userId);
    if (!userProfile) {
      throw new Error(`User ${userId} not found`);
    }

    const [phaseProgress, activityFeed, impactStats, leaderboard] = await Promise.all([
      this.getPhaseProgress(userId),
      this.getActivityFeed(userId, 5),
      this.getImpactStats(userId),
      this.getLeaderboard(userProfile.cohortId),
    ]);

    const topRankings = leaderboard.slice(0, 3).map(entry => ({
      rank: entry.rank,
      userId: entry.user.id,
      name: entry.user.name,
      avatar: entry.user.avatar,
      points: entry.user.points,
      streak: entry.streak,
    }));

    return {
      userProfile,
      phaseProgress,
      activityFeed,
      impactStats,
      topRankings,
    };
  },

  async getPhaseProgress(userId: string): Promise<PhaseProgress[]> {
    // Use static LEVELS data instead of database
    // Group levels by phases (adjust based on actual level count)
    // For 9 levels: Foundation (1-3), Execution (4-6), Growth (7-9)
    const levelsPerPhase = Math.ceil(LEVELS.length / 3);
    const phases = [
      { name: 'Foundation', levels: LEVELS.slice(0, levelsPerPhase) },
      { name: 'Execution', levels: LEVELS.slice(levelsPerPhase, levelsPerPhase * 2) },
      { name: 'Growth', levels: LEVELS.slice(levelsPerPhase * 2) },
    ];

    // Fetch all user progress at once
    const [allUserLessonProgress, allUserTaskProgress] = await Promise.all([
      supabase
        .from('user_lesson_progress')
        .select('lesson_id, level_id, is_completed')
        .eq('user_id', userId)
        .then(({ data }) => data || []),

      supabase
        .from('user_task_progress')
        .select('task_id, level_id, status')
        .eq('user_id', userId)
        .then(({ data }) => data || []),
    ]);

    // Build progress for each phase using static data + batched progress
    const progress: PhaseProgress[] = phases.map(phase => {
      let totalLessons = 0;
      let completedLessons = 0;
      let totalTasks = 0;
      let completedTasks = 0;

      phase.levels.forEach(level => {
        // Count lessons for this level from static data
        totalLessons += level.lessons.length;

        // Count completed lessons for this level from batched progress
        const completedForLevel = allUserLessonProgress.filter(
          p => p.level_id === level.id && p.is_completed
        );
        completedLessons += completedForLevel.length;

        // Count tasks for this level from static data
        totalTasks += level.executionTasks.length;

        // Count completed tasks for this level from batched progress
        const tasksCompletedForLevel = allUserTaskProgress.filter(
          p => p.level_id === level.id && p.status === 'approved'
        );
        completedTasks += tasksCompletedForLevel.length;
      });

      const totalItems = totalLessons + totalTasks;
      const completedItems = completedLessons + completedTasks;
      const completionPercentage = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

      return {
        phaseName: phase.name,
        completionPercentage: Math.round(completionPercentage),
        learningItemsLeft: totalLessons - completedLessons,
        executionItemsLeft: totalTasks - completedTasks,
      };
    });

    return progress;
  },

  async getActivityFeed(userId: string, limit: number = 10): Promise<ActivityFeedItem[]> {
    const userProfile = await this.getUserProfile(userId);
    if (!userProfile) {
      return [];
    }

    // Fetch recent points for current user
    const { data: userPoints, error: userPointsError } = await supabase
      .from('points_ledger')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(5);

    if (userPointsError) {
      throw new Error(`Failed to fetch activity feed: ${userPointsError.message}`);
    }

    // Fetch recent points from cohort members
    const { data: cohortPoints, error: cohortError } = await supabase
      .from('points_ledger')
      .select(`
        *,
        profiles!inner(id, full_name, avatar_url, cohort_id)
      `)
      .eq('profiles.cohort_id', userProfile.cohortId)
      .neq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (cohortError) {
      console.error('Failed to fetch cohort activity:', cohortError);
    }

    const feed: ActivityFeedItem[] = [];

    // Add user's own activity
    (userPoints || []).forEach(point => {
      feed.push({
        id: `activity-${point.id}`,
        userId: point.user_id,
        userName: userProfile.name,
        userAvatar: userProfile.avatar,
        activityType: point.source === 'lesson_complete' ? 'lesson_complete' :
                      point.source === 'task_complete' ? 'task_complete' :
                      point.source === 'level_complete' ? 'level_complete' : 'badge_earned',
        title: point.description || 'Activity',
        timestamp: new Date(point.created_at),
        levelId: point.reference_level || undefined,
      });
    });

    // Type for cohort points query result
    interface CohortPointRow {
      id: string;
      user_id: string;
      source: string;
      description: string | null;
      created_at: string;
      reference_level: number | null;
      profiles: {
        full_name: string | null;
        avatar_url: string | null;
      } | null;
    }

    // Add cohort activity
    (cohortPoints as CohortPointRow[] || []).forEach((point) => {
      feed.push({
        id: `activity-${point.id}`,
        userId: point.user_id,
        userName: point.profiles?.full_name || 'Cohort Member',
        userAvatar: point.profiles?.avatar_url || undefined,
        activityType: point.source === 'lesson_complete' ? 'lesson_complete' :
                      point.source === 'task_complete' ? 'task_complete' :
                      point.source === 'level_complete' ? 'level_complete' : 'badge_earned',
        title: point.description || 'Activity',
        timestamp: new Date(point.created_at),
        levelId: point.reference_level || undefined,
      });
    });

    // Sort by timestamp descending and limit
    return feed
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  },

  async getImpactStats(userId: string): Promise<ImpactStats> {
    const points = await this.getPointsHistory(userId);

    const totalPoints = points.reduce((sum, p) => sum + p.points, 0);
    const executionPoints = points
      .filter(p => p.source === 'task_complete')
      .reduce((sum, p) => sum + p.points, 0);
    const contributionPoints = points
      .filter(p => p.source === 'community_contribution')
      .reduce((sum, p) => sum + p.points, 0);

    // BACKEND TASK: Implement consistency points based on streak and daily activity
    // Algorithm suggestion: (streak_days * 10) + (days_active_this_week * 5)
    // For now, using 10% of total points as placeholder
    const consistencyPoints = Math.floor(totalPoints * 0.1);

    return {
      totalPoints,
      executionPoints,
      consistencyPoints,
      contributionPoints,
    };
  },
};
