import { createContext, useContext, useState, ReactNode, useMemo } from 'react';
import { Level, CohortMember, UserProfile, TaskSubmission, LeaderboardEntry } from '@/types/platform';
import { useProgressV2 as useProgress } from '@/hooks/useProgressV2';
import { useProfile } from '@/hooks/useProfile';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { dataSource } from '@/lib/api';

interface PlatformContextType {
  levels: Level[];
  user: UserProfile;
  cohortMembers: CohortMember[];
  leaderboard: LeaderboardEntry[];
  selectedLevel: Level | null;
  setSelectedLevel: (level: Level | null) => void;
  handleLevelSelect: (level: Level) => void;
  handleLessonComplete: (lessonId: string) => void;
  handleTaskComplete: (taskId: string, submission?: TaskSubmission) => void;
}

const PlatformContext = createContext<PlatformContextType | undefined>(undefined);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const { profile } = useProfile();
  const { 
    getComputedLevels, 
    completeLesson, 
    submitTask,
    completeTask,
    checkLevelCompletion,
    isLoading 
  } = useProgress();
  
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);

  // Get computed levels with real progress from database
  // TEMP: unlock up to Level 2 for testing (set back to 1 for production)
  const UNLOCK_UP_TO = Number(import.meta.env.VITE_TEMP_UNLOCK_UP_TO) || 1;     
  const startingLevel = Math.max(profile?.starting_level ?? 1, UNLOCK_UP_TO);
  const levels = useMemo(() => getComputedLevels(startingLevel), [getComputedLevels, startingLevel]);

  // Create user profile from database profile
  const user: UserProfile = useMemo(() => ({
    id: profile?.id || '',
    name: profile?.full_name || '',
    avatar: profile?.avatar_url || undefined,
    location: profile?.location || undefined,
    operatorStatus: (profile?.operator_status as 'preparing' | 'operating') || 'preparing',
    currentLevel: profile?.current_level ?? 0,
    totalPoints: profile?.total_points || 0,
    streakDays: profile?.streak_days || 0,
    badges: [],
    executionTasksCompleted: profile?.execution_tasks_completed || 0,
    communityContributions: profile?.community_contributions || 0,
    joinedAt: profile?.created_at ? new Date(profile.created_at) : new Date(),
    cohortId: profile?.cohort_id || 'default',
  }), [profile]);

  // Fetch real leaderboard data from database
  const { data: leaderboardData } = useQuery({
    queryKey: ['leaderboard', user.cohortId],
    queryFn: () => dataSource.getLeaderboard(user.cohortId),
    enabled: !!user.cohortId,
    staleTime: 1000 * 60 * 5, // 5 minutes - prevent duplicate fetches
  });

  // Convert leaderboard to cohort members for community view
  const cohortMembers: CohortMember[] = useMemo(() => {
    if (!leaderboardData || leaderboardData.length === 0) {
      return [];
    }

    return leaderboardData.map(entry => ({
      id: entry.user.id,
      name: entry.user.name,
      avatar: entry.user.avatar,
      currentLevel: entry.user.currentLevel,
      points: entry.user.points,
      executionTasksCompleted: entry.user.executionTasksCompleted,
    }));
  }, [leaderboardData]);

  const handleLevelSelect = (level: Level) => {
    if (level.isUnlocked) {
      setSelectedLevel(level);
    }
  };

  const handleLessonComplete = async (lessonId: string) => {
    if (!selectedLevel) return;

    try {
      await completeLesson({ lessonId, levelId: selectedLevel.id });
      const completionResult = await checkLevelCompletion(selectedLevel.id);

      // Show regular completion toast
      toast({
        title: "Lesson completed!",
        description: "You earned 50 points.",
      });

      // Show feedback prompt if level just completed
      if (completionResult?.level_completed && !completionResult?.already_awarded) {
        setTimeout(() => {
          toast({
            title: "Share your feedback!",
            description: "Visit the Overview tab to share your experience with this level.",
            action: {
              label: "View Overview",
              onClick: () => {
                const currentUrl = new URL(window.location.href);
                currentUrl.searchParams.set('tab', 'overview');
                window.history.pushState({}, '', currentUrl);
                // Trigger popstate to update react-router
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
            },
            duration: 7000,
          });
        }, 2000);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to complete lesson.",
        variant: "destructive",
      });
    }
  };

  const handleTaskComplete = async (taskId: string, submission?: TaskSubmission) => {
    if (!selectedLevel) return;

    const task = selectedLevel.executionTasks.find(t => t.id === taskId);
    if (!task) return;

    try {
      if (task.proofType === 'checkbox') {
        // Checkbox tasks auto-approve
        await completeTask({ taskId, levelId: selectedLevel.id });
        const completionResult = await checkLevelCompletion(selectedLevel.id);
        toast({
          title: "Task completed!",
          description: "You earned 100 points.",
        });

        // Show feedback prompt if level just completed
        if (completionResult?.level_completed && !completionResult?.already_awarded) {
          setTimeout(() => {
            toast({
              title: "Share your feedback!",
              description: "Visit the Overview tab to share your experience with this level.",
              action: {
                label: "View Overview",
                onClick: () => {
                  const currentUrl = new URL(window.location.href);
                  currentUrl.searchParams.set('tab', 'overview');
                  window.history.pushState({}, '', currentUrl);
                  // Trigger popstate to update react-router
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              },
              duration: 7000,
            });
          }, 2000);
        }
      } else if (submission) {
        // Build proof text based on submission type
        let proofText = '';

        if (submission.type === 'text') {
          proofText = submission.textContent || '';
        } else if (submission.type === 'url') {
          proofText = submission.url || '';
        } else if (submission.type === 'file') {
          proofText = `File: ${submission.fileName} (${submission.fileType})`;
          // FEATURE REQUIREMENT: File upload to Supabase Storage
          // 1. Upload file to storage bucket (e.g., 'task-proofs')
          // 2. Get public URL from storage
          // 3. Pass URL to submitTask as proofFileUrl parameter
          // For now, storing file metadata as text until storage integration is ready
        }

        // Text/file tasks need admin approval
        await submitTask({
          taskId,
          levelId: selectedLevel.id,
          proofText
        });
        toast({
          title: "Submission received!",
          description: "Your submission will be reviewed by an admin.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit task.",
        variant: "destructive",
      });
    }
  };

  return (
    <PlatformContext.Provider value={{
      levels,
      user,
      cohortMembers,
      leaderboard: leaderboardData || [],
      selectedLevel,
      setSelectedLevel,
      handleLevelSelect,
      handleLessonComplete,
      handleTaskComplete,
    }}>
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (context === undefined) {
    throw new Error('usePlatform must be used within a PlatformProvider');
  }
  return context;
}
