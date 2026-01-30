/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { 
  UserLessonProgress, 
  UserTaskProgress, 
  UserBadge, 
  PointsSource,
  Level 
} from '@/types/platform';
import { LEVELS } from '@/data/levels';

// Points configuration
const POINTS = {
  LESSON_COMPLETE: 50,
  TASK_COMPLETE: 100,
  LEVEL_COMPLETE_BONUS: 250,
  STREAK_DAILY: 10,
  COMMUNITY_CONTRIBUTION: 25,
} as const;

export function useProgress() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all lesson progress for user
  const { data: lessonProgress = [], isLoading: lessonsLoading } = useQuery({
    queryKey: ['lessonProgress', user?.id],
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
  });

  // Fetch all task progress for user
  const { data: taskProgress = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['taskProgress', user?.id],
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
  });

  // Fetch all badges for user
  const { data: badges = [], isLoading: badgesLoading } = useQuery({
    queryKey: ['badges', user?.id],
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
  });

  // Add points to user
  const addPointsMutation = useMutation({
    mutationFn: async ({
      points,
      source,
      referenceId,
      referenceLevel,
      description,
    }: {
      points: number;
      source: PointsSource;
      referenceId?: string;
      referenceLevel?: number;
      description?: string;
    }) => {
      if (!user?.id) throw new Error('Not authenticated');

      // Insert into points ledger
      const { error: ledgerError } = await supabase
        .from('points_ledger')
        .insert({
          user_id: user.id,
          points,
          source,
          reference_id: referenceId,
          reference_level: referenceLevel,
          description,
        });
      if (ledgerError) throw ledgerError;

      // Update profile total points
      const { data: profile } = await supabase
        .from('profiles')
        .select('total_points, weekly_points')
        .eq('id', user.id)
        .single();

      if (profile) {
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            total_points: (profile.total_points || 0) + points,
            weekly_points: (profile.weekly_points || 0) + points,
            last_activity_date: new Date().toISOString().split('T')[0],
          })
          .eq('id', user.id);
        if (updateError) throw updateError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
    },
  });

  // Complete a lesson
  const completeLessonMutation = useMutation({
    mutationFn: async ({ lessonId, levelId }: { lessonId: string; levelId: number }) => {
      if (!user?.id) throw new Error('Not authenticated');

      // Upsert lesson progress
      const { error } = await supabase
        .from('user_lesson_progress')
        .upsert({
          user_id: user.id,
          lesson_id: lessonId,
          level_id: levelId,
          is_completed: true,
          completed_at: new Date().toISOString(),
          watch_progress: 100,
        }, {
          onConflict: 'user_id,lesson_id',
        });
      if (error) throw error;

      // Award points
      await addPointsMutation.mutateAsync({
        points: POINTS.LESSON_COMPLETE,
        source: 'lesson_complete',
        referenceId: lessonId,
        referenceLevel: levelId,
        description: `Completed lesson ${lessonId}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessonProgress', user?.id] });
    },
  });

  // Submit a task for review (does NOT mark as complete - requires admin approval)
  const submitTaskMutation = useMutation({
    mutationFn: async ({ 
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

      // Upsert task progress with 'submitted' status
      const { error } = await supabase
        .from('user_task_progress')
        .upsert({
          user_id: user.id,
          task_id: taskId,
          level_id: levelId,
          is_completed: false, // Not complete until admin approves
          proof_text: proofText,
          proof_file_url: proofFileUrl,
          status: 'submitted',
          submitted_at: new Date().toISOString(),
          points_earned: 0, // No points until approved
        }, {
          onConflict: 'user_id,task_id',
        });
      if (error) throw error;

      // Note: Points are NOT awarded until admin approves
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['taskProgress', user?.id] });
    },
  });

  // Legacy: Complete a task directly (for checkbox tasks or admin use)
  const completeTaskMutation = useMutation({
    mutationFn: async ({ 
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

      // Upsert task progress
      const { error } = await supabase
        .from('user_task_progress')
        .upsert({
          user_id: user.id,
          task_id: taskId,
          level_id: levelId,
          is_completed: true,
          completed_at: new Date().toISOString(),
          proof_text: proofText,
          proof_file_url: proofFileUrl,
          status: 'approved', // Checkbox tasks auto-approve
          points_earned: POINTS.TASK_COMPLETE,
        }, {
          onConflict: 'user_id,task_id',
        });
      if (error) throw error;

      // Award points
      await addPointsMutation.mutateAsync({
        points: POINTS.TASK_COMPLETE,
        source: 'task_complete',
        referenceId: taskId,
        referenceLevel: levelId,
        description: `Completed execution task ${taskId}`,
      });

      // Update tasks completed count in profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('execution_tasks_completed')
        .eq('id', user.id)
        .single();

      if (profile) {
        await supabase
          .from('profiles')
          .update({
            execution_tasks_completed: (profile.execution_tasks_completed || 0) + 1,
          })
          .eq('id', user.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['taskProgress', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
    },
  });

  // Award a badge
  const awardBadgeMutation = useMutation({
    mutationFn: async ({
      badgeId,
      levelId,
      badgeName,
      badgeDescription,
      badgeIcon,
    }: {
      badgeId: string;
      levelId: number;
      badgeName: string;
      badgeDescription?: string;
      badgeIcon?: string;
    }) => {
      if (!user?.id) throw new Error('Not authenticated');

      // Check if badge already awarded
      const { data: existing } = await supabase
        .from('user_badges')
        .select('id')
        .eq('user_id', user.id)
        .eq('badge_id', badgeId)
        .maybeSingle();

      if (existing) return; // Already has badge

      const { error } = await supabase
        .from('user_badges')
        .insert({
          user_id: user.id,
          badge_id: badgeId,
          level_id: levelId,
          badge_name: badgeName,
          badge_description: badgeDescription,
          badge_icon: badgeIcon,
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['badges', user?.id] });
    },
  });

  // Helper: Check if a lesson is completed
  const isLessonCompleted = (lessonId: string): boolean => {
    return lessonProgress.some(lp => lp.lesson_id === lessonId && lp.is_completed);
  };

  // Helper: Check if a task is completed
  const isTaskCompleted = (taskId: string): boolean => {
    return taskProgress.some(tp => tp.task_id === taskId && tp.is_completed);
  };

  // Helper: Check if a task is approved (for execution progress)
  const isTaskApproved = (taskId: string): boolean => {
    const progress = taskProgress.find(tp => tp.task_id === taskId);
    return progress?.status === 'approved';
  };

  // Helper: Get task status from database
  const getTaskStatus = (taskId: string): 'not_started' | 'submitted' | 'approved' | 'needs_revision' => {
    const progress = taskProgress.find(tp => tp.task_id === taskId);
    return (progress?.status as any) || 'not_started';
  };

  // Helper: Get progress for a specific level
  const getLevelProgress = (levelId: number): { learningProgress: number; executionProgress: number } => {
    const level = LEVELS.find(l => l.id === levelId);
    if (!level) return { learningProgress: 0, executionProgress: 0 };

    const totalLessons = level.lessons.length;
    const completedLessons = level.lessons.filter(l => isLessonCompleted(l.id)).length;
    const learningProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    const totalTasks = level.executionTasks.length;
    // Only count APPROVED tasks for execution progress
    const approvedTasks = level.executionTasks.filter(t => isTaskApproved(t.id)).length;
    const executionProgress = totalTasks > 0 ? Math.round((approvedTasks / totalTasks) * 100) : 0;

    return { learningProgress, executionProgress };
  };

  // Helper: Check if a level is complete (100% learning + 100% execution)
  const isLevelCompleted = (levelId: number): boolean => {
    const { learningProgress, executionProgress } = getLevelProgress(levelId);
    return learningProgress === 100 && executionProgress === 100;
  };

  // Helper: Check if a level is unlocked
  const isLevelUnlocked = (levelId: number, startingLevel: number = 1): boolean => {
    if (levelId <= startingLevel) return true;
    // Level is unlocked if previous level is complete
    return isLevelCompleted(levelId - 1);
  };

  // Get computed levels with real progress
  const getComputedLevels = (startingLevel: number = 1): Level[] => {
    return LEVELS.map(level => {
      const { learningProgress, executionProgress } = getLevelProgress(level.id);
      return {
        ...level,
        learningProgress,
        executionProgress,
        isUnlocked: isLevelUnlocked(level.id, startingLevel),
        isCompleted: isLevelCompleted(level.id),
        lessons: level.lessons.map(lesson => ({
          ...lesson,
          isCompleted: isLessonCompleted(lesson.id),
        })),
        executionTasks: level.executionTasks.map(task => {
          const progress = taskProgress.find(tp => tp.task_id === task.id);
          return {
            ...task,
            isCompleted: isTaskCompleted(task.id),
            status: getTaskStatus(task.id),
            proofSubmitted: progress?.proof_text || undefined,
            adminFeedback: progress?.admin_feedback || undefined,
          };
        }),
      };
    });
  };

  // Check and award level completion badge + bonus points
  const checkLevelCompletion = async (levelId: number) => {
    if (!isLevelCompleted(levelId)) return;

    const level = LEVELS.find(l => l.id === levelId);
    if (!level) return;

    const badgeId = `level-${levelId}-complete`;
    const existingBadge = badges.find(b => b.badge_id === badgeId);
    if (existingBadge) return; // Already awarded

    // Award badge
    await awardBadgeMutation.mutateAsync({
      badgeId,
      levelId,
      badgeName: `${level.name} Complete`,
      badgeDescription: `Completed all lessons and tasks in ${level.name}`,
      badgeIcon: '🏆',
    });

    // Award bonus points
    await addPointsMutation.mutateAsync({
      points: POINTS.LEVEL_COMPLETE_BONUS,
      source: 'level_complete',
      referenceLevel: levelId,
      description: `Completed level ${level.name}`,
    });

    // Update current level in profile if this was their current level
    const { data: profile } = await supabase
      .from('profiles')
      .select('current_level')
      .eq('id', user?.id)
      .single();

    if (profile && profile.current_level === levelId) {
      await supabase
        .from('profiles')
        .update({ current_level: levelId + 1 })
        .eq('id', user?.id);
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
    }
  };

  return {
    // Data
    lessonProgress,
    taskProgress,
    badges,
    
    // Loading states
    isLoading: lessonsLoading || tasksLoading || badgesLoading,
    
    // Mutations
    completeLesson: completeLessonMutation.mutateAsync,
    submitTask: submitTaskMutation.mutateAsync,
    completeTask: completeTaskMutation.mutateAsync,
    awardBadge: awardBadgeMutation.mutateAsync,
    
    // Helpers
    isLessonCompleted,
    isTaskCompleted,
    isTaskApproved,
    getTaskStatus,
    getLevelProgress,
    isLevelCompleted,
    isLevelUnlocked,
    getComputedLevels,
    checkLevelCompletion,
    
    // Constants
    POINTS,
  };
}
