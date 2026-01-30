import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import {
  completeLesson,
  completeTask,
  submitTaskForReview,
  checkLevelCompletion,
  ProgressServiceError,
} from '@/services/progressService';

/**
 * Hook for completing a lesson with server-side points calculation
 *
 * Invalidates relevant queries on success to refresh UI
 */
export function useCompleteLesson() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({
      userId,
      lessonId,
      levelId,
    }: {
      userId: string;
      lessonId: string;
      levelId: number;
    }) => completeLesson(userId, lessonId, levelId),

    onSuccess: (data, variables) => {
      // Invalidate queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['lesson-progress', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['user-profile', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['level-progress', variables.userId, variables.levelId] });

      if (!data.already_completed && data.points_awarded > 0) {
        toast({
          title: 'Lesson Completed! 🎉',
          description: `You earned ${data.points_awarded} points!`,
        });
      }
    },

    onError: (error: Error) => {
      console.error('Failed to complete lesson:', error);

      const message =
        error instanceof ProgressServiceError
          ? error.message
          : 'Failed to complete lesson. Please try again.';

      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    },
  });
}

/**
 * Hook for completing a task with server-side points calculation
 *
 * Invalidates relevant queries on success to refresh UI
 */
export function useCompleteTask() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({
      userId,
      taskId,
      levelId,
      proofText,
      proofFileUrl,
    }: {
      userId: string;
      taskId: string;
      levelId: number;
      proofText?: string;
      proofFileUrl?: string;
    }) => completeTask(userId, taskId, levelId, proofText, proofFileUrl),

    onSuccess: (data, variables) => {
      // Invalidate queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['task-progress', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['user-profile', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['level-progress', variables.userId, variables.levelId] });

      if (!data.already_completed && data.points_awarded > 0) {
        toast({
          title: 'Task Completed! 🎯',
          description: `You earned ${data.points_awarded} points!`,
        });
      }
    },

    onError: (error: Error) => {
      console.error('Failed to complete task:', error);

      const message =
        error instanceof ProgressServiceError
          ? error.message
          : 'Failed to complete task. Please try again.';

      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    },
  });
}

/**
 * Hook for submitting a task for admin review
 *
 * Does not award points - task must be approved by admin first
 */
export function useSubmitTask() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({
      userId,
      taskId,
      levelId,
      proofText,
      proofFileUrl,
    }: {
      userId: string;
      taskId: string;
      levelId: number;
      proofText?: string;
      proofFileUrl?: string;
    }) => submitTaskForReview(userId, taskId, levelId, proofText, proofFileUrl),

    onSuccess: (data, variables) => {
      // Invalidate queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['task-progress', variables.userId] });

      toast({
        title: 'Task Submitted! 📝',
        description: 'Your task has been submitted for review.',
      });
    },

    onError: (error: Error) => {
      console.error('Failed to submit task:', error);

      const message =
        error instanceof ProgressServiceError
          ? error.message
          : 'Failed to submit task. Please try again.';

      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    },
  });
}

/**
 * Hook for checking level completion and awarding badge + bonus points
 *
 * Call this after completing a lesson or task to check if level is complete
 */
export function useCheckLevelCompletion() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({
      userId,
      levelId,
    }: {
      userId: string;
      levelId: number;
    }) => checkLevelCompletion(userId, levelId),

    onSuccess: (data, variables) => {
      // Invalidate queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['user-profile', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['user-badges', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['level-progress', variables.userId, variables.levelId] });

      if (data.level_completed && !data.already_awarded) {
        toast({
          title: `🏆 Level Complete!`,
          description: `You completed ${data.level_name}! Earned ${data.points_awarded} bonus points!`,
          duration: 5000,
        });
      }
    },

    onError: (error: Error) => {
      // Silent failure - level completion check is not critical
      console.error('Failed to check level completion:', error);
    },
  });
}
