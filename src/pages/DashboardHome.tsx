import { useNavigate } from 'react-router-dom';
import { DashboardView } from '@/components/DashboardView';
import { usePlatform } from '@/contexts/PlatformContext';
import { useDashboard } from '@/hooks/useDashboard';
import { useProgressV2 } from '@/hooks/useProgressV2';

export default function DashboardHome() {
  const navigate = useNavigate();
  const { setSelectedLevel } = usePlatform();
  const { dashboardData, isLoading } = useDashboard();
  const { taskProgress } = useProgressV2();

  const user = dashboardData?.userProfile;
  const cohortMembers = dashboardData?.topRankings?.map(r => ({
    id: r.userId,
    name: r.name,
    avatar: r.avatar,
    currentLevel: 1, // NOTE: Backend doesn't include currentLevel in topRankings yet
    points: r.points,
    executionTasksCompleted: 0, // NOTE: Backend doesn't include executionTasksCompleted in topRankings yet
  })) || [];
  const leaderboard = dashboardData?.topRankings?.map((r) => ({
    rank: r.rank,
    user: {
      id: r.userId,
      name: r.name,
      avatar: r.avatar,
      currentLevel: 1,
      points: r.points,
      executionTasksCompleted: 0,
    },
    weeklyPoints: 0, // NOTE: Backend doesn't calculate weeklyPoints yet - see supabase.ts:351
    streak: r.streak,
  })) || [];

  // Still get levels from PlatformContext (static data)
  const { levels } = usePlatform();

  if (isLoading || !user) {
    return <div className="flex items-center justify-center h-screen">Loading dashboard...</div>;
  }

  const handleNavigate = (view: string) => {
    navigate(`/${view}`);
  };

  const handleLevelSelect = (level: typeof levels[0]) => {
    if (level.isUnlocked) {
      setSelectedLevel(level);
      navigate(`/level/${level.id}`);
    }
  };

  const handleNavigateToTask = (levelId: number, taskId: string) => {
    const level = levels.find(l => l.id === levelId);
    if (level) {
      setSelectedLevel(level);
      navigate(`/level/${levelId}?tab=execution&highlight=${taskId}`);
    }
  };

  const handleNavigateToLesson = (levelId: number, lessonId: string) => {
    const level = levels.find(l => l.id === levelId);
    if (level) {
      setSelectedLevel(level);
      navigate(`/lesson/${levelId}/${lessonId}`);
    }
  };

  return (
    <DashboardView
      user={user}
      levels={levels}
      leaderboard={leaderboard}
      cohortMembers={cohortMembers}
      taskProgress={taskProgress}
      impactStats={dashboardData?.impactStats}
      activityFeed={dashboardData?.activityFeed || []}
      onNavigate={handleNavigate}
      onLevelSelect={handleLevelSelect}
      onNavigateToTask={handleNavigateToTask}
      onNavigateToLesson={handleNavigateToLesson}
    />
  );
}
