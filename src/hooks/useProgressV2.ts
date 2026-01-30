/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from '@tanstack/react-query';
import { useMemo, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { dataSource } from '@/lib/api';
import {
  UserLessonProgress,
  UserTaskProgress,
  UserBadge,
  Level,
  Lesson,
  ExecutionTask
} from '@/types/platform';
import {
  useCompleteLesson,
  useCompleteTask,
  useSubmitTask,
  useCheckLevelCompletion,
} from './useProgressMutations';
import { getSubmissionHistory } from '@/services/progressService';

/**
 * useProgressV2 - Production-ready progress tracking hook
 *
 * Uses secure server-side RPC functions for all mutations (points calculations).
 * Direct Supabase queries only for read operations.
 *
 * This is the refactored version that uses the new service layer.
 */
export function useProgressV2() {
  const { user } = useAuth();

  // ========================================
  // QUERIES - Direct Supabase for reads only
  // ========================================

  const { data: lessonProgress = [], isLoading: lessonsLoading } = useQuery({
    queryKey: ['lesson-progress', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('user_lesson_progress')
        .select('*')
        .eq('user_id', user.id);
      if (error) throw error;
      return data as UserLessonProgress[];
    },
    enabled: !!user?.id,
    staleTime: 1000 * 60 * 5, // 5 minutes - prevent duplicate fetches
  });

  const { data: taskProgress = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['task-progress', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('user_task_progress')
        .select('*')
        .eq('user_id', user.id);
      if (error) throw error;
      return data as UserTaskProgress[];
    },
    enabled: !!user?.id,
    staleTime: 1000 * 60 * 5, // 5 minutes - prevent duplicate fetches
  });

  const { data: badges = [], isLoading: badgesLoading } = useQuery({
    queryKey: ['user-badges', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', user.id);
      if (error) throw error;
      return data as UserBadge[];
    },
    enabled: !!user?.id,
    staleTime: 1000 * 60 * 5, // 5 minutes - prevent duplicate fetches
  });

  // Fetch all levels from database
  const { data: allLevels = [], isLoading: levelsLoading } = useQuery({
    queryKey: ['all-levels'],
    queryFn: () => dataSource.getAllLevels(),
    staleTime: 1000 * 60 * 10, // 10 minutes - levels rarely change
  });

  // ========================================
  // MUTATIONS - Using secure RPC functions
  // ========================================

  const completeLessonMutation = useCompleteLesson();
  const completeTaskMutation = useCompleteTask();
  const submitTaskMutation = useSubmitTask();
  const checkLevelCompletionMutation = useCheckLevelCompletion();

  // ========================================
  // HELPER FUNCTIONS - Pure read logic
  // ========================================

  const isLessonCompleted = (lessonId: string): boolean => {
    return lessonProgress.some(lp => lp.lesson_id === lessonId && lp.is_completed);
  };

  const isTaskCompleted = (taskId: string): boolean => {
    return taskProgress.some(tp => tp.task_id === taskId && tp.is_completed);
  };

  const isTaskApproved = (taskId: string): boolean => {
    const progress = taskProgress.find(tp => tp.task_id === taskId);
    return progress?.status === 'approved';
  };

  const getTaskStatus = (taskId: string): 'not_started' | 'submitted' | 'approved' | 'needs_revision' => {
    const progress = taskProgress.find(tp => tp.task_id === taskId);
    return (progress?.status as any) || 'not_started';
  };

  const getComputedLevels = useCallback((startingLevel: number = 1): Level[] => {
    if (levelsLoading || !allLevels || allLevels.length === 0) {
      return [];
    }

    // ARCHITECTURAL NOTE: Progress calculations are delegated to individual components
    // This hook provides raw progress data (lessonProgress, taskProgress) but doesn't
    // compute percentages here to avoid unnecessary recalculations on every render.
    // Components that need computed progress should use useMemo with the progress arrays.
    return allLevels.map((level) => {
      return {
        ...level,
        // Progress percentages calculated by components that need them
        learningProgress: 0,
        executionProgress: 0,
        isUnlocked: level.id <= startingLevel, // Simple unlock logic for now
        isCompleted: false, // Completion status calculated by components
        lessons: [], // Will be fetched by components that need them
        executionTasks: [], // Will be fetched by components that need them
      };
    });
  }, [levelsLoading, allLevels]);

  // ========================================
  // MUTATION WRAPPERS - Clean API
  // ========================================

  const completeLesson = async ({ lessonId, levelId }: { lessonId: string; levelId: number }) => {
    if (!user?.id) throw new Error('Not authenticated');
    await completeLessonMutation.mutateAsync({ userId: user.id, lessonId, levelId });
  };

  const completeTask = async ({
    taskId,
    levelId,
    proofText,
    proofFileUrl,
  }: {
    taskId: string;
    levelId: number;
    proofText?: string;
    proofFileUrl?: string;
  }) => {
    if (!user?.id) throw new Error('Not authenticated');
    await completeTaskMutation.mutateAsync({ userId: user.id, taskId, levelId, proofText, proofFileUrl });
  };

  const submitTask = async ({
    taskId,
    levelId,
    proofText,
    proofFileUrl,
  }: {
    taskId: string;
    levelId: number;
    proofText?: string;
    proofFileUrl?: string;
  }) => {
    if (!user?.id) throw new Error('Not authenticated');
    await submitTaskMutation.mutateAsync({ userId: user.id, taskId, levelId, proofText, proofFileUrl });
  };

  const checkLevelCompletion = async (levelId: number) => {
    if (!user?.id) throw new Error('Not authenticated');
    await checkLevelCompletionMutation.mutateAsync({ userId: user.id, levelId });
  };

  const fetchSubmissionHistory = async (taskId: string) => {
    if (!user?.id) throw new Error('Not authenticated');
    return await getSubmissionHistory(user.id, taskId);
  };

  return {
    // Data
    lessonProgress,
    taskProgress,
    badges,

    // Loading states
    isLoading: lessonsLoading || tasksLoading || badgesLoading || levelsLoading,

    // Mutations (secure server-side)
    completeLesson,
    submitTask,
    completeTask,
    checkLevelCompletion,

    // Helpers (read-only)
    isLessonCompleted,
    isTaskCompleted,
    isTaskApproved,
    getTaskStatus,
    getComputedLevels,
    fetchSubmissionHistory,
  };
}
