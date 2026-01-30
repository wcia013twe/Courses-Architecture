import { UserProfile, Level, LeaderboardEntry, CohortMember, UserTaskProgress } from '@/types/platform';
import { Button } from '@/components/ui/button';
import {
  TrendingUp, Target, ArrowRight, BookOpen, Wrench,
  ChevronRight, Users, Trophy,
  ArrowUpRight, ArrowDownRight, Minus, Clock, CheckCircle2, AlertCircle
} from 'lucide-react';
import { cn, getFirstName, getInitials } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface DashboardViewProps {
  user: UserProfile;
  levels: Level[];
  leaderboard: LeaderboardEntry[];
  cohortMembers: CohortMember[];
  taskProgress: UserTaskProgress[];
  impactStats?: {
    totalPoints: number;
    executionPoints: number;
    consistencyPoints: number;
    contributionPoints: number;
  };
  activityFeed?: Array<{
    userName: string;
    activityType: string;
    title?: string;
    timestamp: Date;
  }>;
  onNavigate: (view: string) => void;
  onLevelSelect: (level: Level) => void;
  onNavigateToTask: (levelId: number, taskId: string) => void;
  onNavigateToLesson?: (levelId: number, lessonId: string) => void;
}

export function DashboardView({
  user,
  levels,
  leaderboard,
  cohortMembers,
  taskProgress,
  impactStats,
  activityFeed = [],
  onNavigate,
  onLevelSelect,
  onNavigateToTask,
  onNavigateToLesson
}: DashboardViewProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLevel = levels.find(l => l.id === user.currentLevel);
  const nextTask = currentLevel?.executionTasks.find(t => !t.isCompleted);
  const nextLesson = currentLevel?.lessons.find(l => !l.isCompleted);

  // Peers at same level
  const peersAtLevel = cohortMembers.filter(m =>
    m.currentLevel === user.currentLevel && m.id !== user.id
  );

  // Calculate what's blocking progress
  const learningRemaining = currentLevel ? currentLevel.lessons.filter(l => !l.isCompleted).length : 0;
  const executionRemaining = currentLevel ? currentLevel.executionTasks.filter(t => !t.isCompleted).length : 0;
  const totalProgress = currentLevel
    ? Math.round((currentLevel.learningProgress + currentLevel.executionProgress) / 2)
    : 0;

  // Use real impact stats from API or fallback to defaults
  const weeklyImpact = impactStats ? {
    total: impactStats.totalPoints,
    // BACKEND TASK: Add weekly points calculation to getImpactStats
    // Need to query points_ledger for current week vs previous week
    // For now, using total points for both (no change calculation)
    lastWeek: impactStats.totalPoints,
    breakdown: {
      execution: impactStats.executionPoints,
      consistency: impactStats.consistencyPoints,
      contribution: impactStats.contributionPoints
    }
  } : {
    total: 0,
    lastWeek: 0,
    breakdown: { execution: 0, consistency: 0, contribution: 0 }
  };
  const impactChange = weeklyImpact.total - weeklyImpact.lastWeek;
  const impactDirection = impactChange > 0 ? 'up' : impactChange < 0 ? 'down' : 'same';

  // Use real activity feed from API or empty array
  const recentActivity = activityFeed.slice(0, 3).map(activity => {
    const timeAgo = Math.floor((Date.now() - activity.timestamp.getTime()) / 60000);
    const timeStr = timeAgo < 60 ? `${timeAgo}m ago` :
                    timeAgo < 1440 ? `${Math.floor(timeAgo / 60)}h ago` :
                    `${Math.floor(timeAgo / 1440)}d ago`;

    return {
      name: activity.userName,
      action: activity.title || activity.activityType.replace('_', ' '),
      time: timeStr
    };
  });

  // Filter tasks by status for submission progress
  const submittedTasks = taskProgress.filter(t => t.status === 'submitted');
  const needsRevisionTasks = taskProgress.filter(t => t.status === 'needs_revision');
  const recentlyApprovedTasks = taskProgress
    .filter(t => t.status === 'approved' && t.completed_at)
    .sort((a, b) => new Date(b.completed_at!).getTime() - new Date(a.completed_at!).getTime())
    .slice(0, 3);

  const hasSubmissionActivity = submittedTasks.length > 0 || needsRevisionTasks.length > 0 || recentlyApprovedTasks.length > 0;

  // Helper to get task title from task ID with lesson number format (e.g., "2.1: The Camera Test")
  const getTaskTitle = (levelId: number, taskId: string) => {
    const level = levels.find(l => l.id === levelId);
    const task = level?.executionTasks.find(t => t.id === taskId);

    if (!task) return 'Unknown Task';

    // If task has a linked lesson, format as "levelId.lessonNum: Build Action Title"
    if (task.linkedLessonId) {
      const lesson = level?.lessons.find(l => l.id === task.linkedLessonId);
      if (lesson?.buildAction?.title) {
        // Extract lesson number from lesson ID (e.g., "2-1" -> "1")
        const lessonNum = task.linkedLessonId.split('-')[1];
        return `${levelId}.${lessonNum}: ${lesson.buildAction.title}`;
      }
    }

    // Fallback to task title if no linked lesson or build action
    return task.title;
  };

  // Helper to get linked lesson ID for a task
  const getLinkedLessonId = (levelId: number, taskId: string) => {
    const level = levels.find(l => l.id === levelId);
    const task = level?.executionTasks.find(t => t.id === taskId);
    return task?.linkedLessonId;
  };

  // Handler to navigate to task's linked lesson or fall back to task view
  const handleTaskClick = (levelId: number, taskId: string) => {
    const linkedLessonId = getLinkedLessonId(levelId, taskId);
    if (linkedLessonId && onNavigateToLesson) {
      onNavigateToLesson(levelId, linkedLessonId);
    } else {
      onNavigateToTask(levelId, taskId);
    }
  };

  return (
    <div className="relative">
      {/* Paper grain texture overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.015] mix-blend-multiply"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative space-y-6 md:space-y-8 pb-12 px-4 md:px-0">
        {/* Welcome Header - Editorial Style */}
        <div
          className={cn(
            "transition-all duration-700",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
          )}
          style={{ transitionDelay: '100ms' }}
        >

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#1a1d2e] leading-tight tracking-tight">
            {getFirstName(user.name) || 'Guest'}
          </h1>
          <p className="text-[#1a1d2e]/50 mt-2 text-sm md:text-base font-medium tracking-wide">
            Level {user.currentLevel} · {user.totalPoints} points earned
          </p>
        </div>

        {/* Hero: Active Build Zone - Dramatic diagonal card */}
        {currentLevel && (
          <div
            className={cn(
              "relative transition-all duration-700",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
            style={{ transitionDelay: '200ms' }}
          >
            <div className="relative overflow-hidden rounded-2xl bg-[#1c1e24] p-6 sm:p-8 md:p-10 shadow-2xl border-l-4 border-l-[#b8860b] border-y border-r border-white/5 hover:shadow-3xl transition-all duration-500 hover:scale-[1.01] hover:border-l-[#d4a942]">
              <div className="relative z-10">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-1 h-6 sm:h-8 bg-[#b8860b] rounded-full" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b8860b] mb-1">
                          Active Build
                        </p>
                        <h2 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight">
                          Level {currentLevel.id}
                        </h2>
                      </div>
                    </div>
                    <p className="text-white/70 text-base sm:text-lg font-medium mt-2">
                      {currentLevel.name}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="inline-flex flex-col items-end p-3 sm:p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <span className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#b8860b] tabular-nums tracking-tight">
                        {totalProgress}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-white/50 mt-1">
                        Progress
                      </span>
                    </div>
                  </div>
                </div>

                {/* Custom editorial progress bar */}
                <div className="relative mb-6">
                  <div className="h-3 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
                    <div
                      className="h-full bg-gradient-to-r from-[#b8860b] to-[#d4a942] transition-all duration-1000 ease-out relative"
                      style={{
                        width: `${totalProgress}%`,
                        transitionDelay: '400ms'
                      }}
                    >
                      <div className="absolute inset-0 bg-white/20 animate-pulse" />
                    </div>
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-white/40">
                      In Progress
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-white/40">
                      Unlock Next
                    </span>
                  </div>
                </div>

                {/* Blocking Task - Editorial callout */}
                {nextTask && currentLevel.learningProgress === 100 && (
                  <div className="relative p-5 rounded-xl bg-[#b8860b]/10 border border-[#b8860b]/20 backdrop-blur-sm mb-4">
                    <div className="absolute top-3 left-3 w-2 h-2 rounded-full bg-[#b8860b] animate-pulse" />
                    <div className="pl-6">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b8860b] mb-2">
                        Requires Attention
                      </p>
                      <p className="font-semibold text-white mb-1">{nextTask.title}</p>
                      <p className="text-sm text-white/60 leading-relaxed">{nextTask.description}</p>
                    </div>
                  </div>
                )}

                {/* Learning required */}
                {nextLesson && currentLevel.learningProgress < 100 && (
                  <div className="relative p-5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm mb-4">
                    <div className="flex items-start gap-3">
                      <BookOpen className="w-5 h-5 text-[#b8860b] flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b8860b] mb-2">
                          Next Lesson
                        </p>
                        <p className="font-semibold text-white">{nextLesson.title}</p>
                      </div>
                    </div>
                  </div>
                )}

                <Button
                  className="w-full bg-[#b8860b] hover:bg-[#d4a942] text-white font-semibold py-5 sm:py-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02] hover:-translate-y-0.5 border-0 group"
                  onClick={() => onLevelSelect(currentLevel)}
                >
                  <Wrench className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform duration-300" />
                  <span className="text-xs sm:text-sm uppercase tracking-wider">Enter Build Zone</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Two-column asymmetric grid */}
        <div className="grid md:grid-cols-5 gap-4 md:gap-6">
          {/* Left column - 3/5 width */}
          <div
            className={cn(
              "md:col-span-3 space-y-4 md:space-y-6 transition-all duration-700",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
            style={{ transitionDelay: '300ms' }}
          >
            {/* Unlock Progress - Editorial infographic style */}
            {currentLevel && (
              <div className="relative p-4 sm:p-6 rounded-2xl bg-[#faf8f5] border-l-4 border-l-[#6b8e6b] border-y border-r border-[#1a1d2e]/10 shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-l-[#8cb38c]">
                {/* Decorative diagonal element */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#b8860b]/5 rounded-full blur-3xl" />

                <div className="relative">
                  <div className="flex items-center gap-2 mb-6">
                    <Target className="w-4 h-4 text-[#b8860b]" />
                    <h3 className="font-serif text-xl font-bold text-[#1a1d2e]">
                      Path to Level {currentLevel.id + 1}
                    </h3>
                  </div>

                  <div className="space-y-5">
                    {/* Learning Track */}
                    <div className="relative">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center",
                            currentLevel.learningProgress === 100
                              ? "bg-[#6b8e6b] text-white"
                              : "bg-[#1a1d2e]/5 text-[#1a1d2e]/60"
                          )}>
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-semibold text-[#1a1d2e]">Learning</p>
                            <p className="text-xs text-[#1a1d2e]/50">
                              {currentLevel.learningProgress === 100
                                ? 'Complete'
                                : `${learningRemaining} remaining`}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-bold text-[#1a1d2e] tabular-nums">
                            {currentLevel.learningProgress}
                          </span>
                          <span className="text-sm text-[#1a1d2e]/50">%</span>
                        </div>
                      </div>
                      <div className="h-2 bg-[#1a1d2e]/5 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full transition-all duration-1000 ease-out rounded-full",
                            currentLevel.learningProgress === 100
                              ? "bg-[#6b8e6b]"
                              : "bg-gradient-to-r from-[#b8860b] to-[#d4a942]"
                          )}
                          style={{
                            width: `${currentLevel.learningProgress}%`,
                            transitionDelay: '200ms'
                          }}
                        />
                      </div>
                    </div>

                    {/* Execution Track */}
                    <div className="relative">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center",
                            currentLevel.executionProgress === 100
                              ? "bg-[#6b8e6b] text-white"
                              : "bg-[#1a1d2e]/5 text-[#1a1d2e]/60"
                          )}>
                            <Wrench className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-semibold text-[#1a1d2e]">Execution</p>
                            <p className="text-xs text-[#1a1d2e]/50">
                              {currentLevel.executionProgress === 100
                                ? 'Complete'
                                : `${executionRemaining} remaining`}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-bold text-[#1a1d2e] tabular-nums">
                            {currentLevel.executionProgress}
                          </span>
                          <span className="text-sm text-[#1a1d2e]/50">%</span>
                        </div>
                      </div>
                      <div className="h-2 bg-[#1a1d2e]/5 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full transition-all duration-1000 ease-out rounded-full",
                            currentLevel.executionProgress === 100
                              ? "bg-[#6b8e6b]"
                              : "bg-gradient-to-r from-[#b8860b] to-[#d4a942]"
                          )}
                          style={{
                            width: `${currentLevel.executionProgress}%`,
                            transitionDelay: '300ms'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {currentLevel.learningProgress < 100 && (
                    <div className="mt-5 pt-5 border-t border-[#1a1d2e]/10">
                      <p className="text-xs text-[#1a1d2e]/60 leading-relaxed">
                        Complete all lessons before execution tasks count toward unlock.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Impact This Week - Data visualization style */}
            <div className="relative p-4 sm:p-6 rounded-2xl bg-white border-l-4 border-l-[#b8860b] border-y border-r border-[#1a1d2e]/10 shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-l-[#d4a942]">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#b8860b]/5 rounded-full blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between mb-4 sm:mb-6">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#b8860b]" />
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-[#1a1d2e]">
                      Impact This Week
                    </h3>
                  </div>
                  <div className={cn(
                    "flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider",
                    impactDirection === 'up' && "bg-[#6b8e6b]/10 text-[#6b8e6b]",
                    impactDirection === 'down' && "bg-red-500/10 text-red-600",
                    impactDirection === 'same' && "bg-[#1a1d2e]/5 text-[#1a1d2e]/50"
                  )}>
                    {impactDirection === 'up' && <ArrowUpRight className="w-3 h-3" />}
                    {impactDirection === 'down' && <ArrowDownRight className="w-3 h-3" />}
                    {impactDirection === 'same' && <Minus className="w-3 h-3" />}
                    {impactDirection === 'up' && `+${impactChange}`}
                    {impactDirection === 'down' && impactChange}
                    {impactDirection === 'same' && 'Same'}
                  </div>
                </div>

                <div className="mb-4 sm:mb-6">
                  <span className="text-4xl sm:text-5xl font-bold text-[#b8860b] tabular-nums tracking-tight">
                    {weeklyImpact.total}
                  </span>
                  <span className="text-base sm:text-lg text-[#1a1d2e]/40 ml-2">points</span>
                </div>

                {/* Breakdown bars */}
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-[#1a1d2e]/60">Execution</span>
                      <span className="text-sm font-bold text-[#1a1d2e] tabular-nums">
                        {weeklyImpact.breakdown.execution}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#1a1d2e]/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#b8860b] to-[#d4a942] rounded-full transition-all duration-1000 ease-out"
                        style={{
                          width: `${weeklyImpact.total > 0 ? (weeklyImpact.breakdown.execution / weeklyImpact.total) * 100 : 0}%`,
                          transitionDelay: '400ms'
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-[#1a1d2e]/60">Consistency</span>
                      <span className="text-sm font-bold text-[#1a1d2e] tabular-nums">
                        {weeklyImpact.breakdown.consistency}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#1a1d2e]/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#b8860b] to-[#d4a942] rounded-full transition-all duration-1000 ease-out"
                        style={{
                          width: `${weeklyImpact.total > 0 ? (weeklyImpact.breakdown.consistency / weeklyImpact.total) * 100 : 0}%`,
                          transitionDelay: '500ms'
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-[#1a1d2e]/60">Contribution</span>
                      <span className="text-sm font-bold text-[#1a1d2e] tabular-nums">
                        {weeklyImpact.breakdown.contribution}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#1a1d2e]/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#b8860b] to-[#d4a942] rounded-full transition-all duration-1000 ease-out"
                        style={{
                          width: `${weeklyImpact.total > 0 ? (weeklyImpact.breakdown.contribution / weeklyImpact.total) * 100 : 0}%`,
                          transitionDelay: '600ms'
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-[#1a1d2e]/10">
                  <p className="text-xs text-[#1a1d2e]/60 leading-relaxed">
                    Impact is earned through real-world execution, not passive consumption.
                  </p>
                </div>
              </div>
            </div>

            {/* Submission Progress */}
            {hasSubmissionActivity && (
              <div className="relative p-4 sm:p-6 rounded-2xl bg-[#faf8f5] border-l-4 border-l-[#b8860b] border-y border-r border-[#1a1d2e]/10 shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-l-[#d4a942]">
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#b8860b]/5 rounded-full blur-3xl" />

                <div className="relative">
                  <div className="flex items-center gap-2 mb-6">
                    <Wrench className="w-4 h-4 text-[#b8860b]" />
                    <h3 className="font-serif text-xl font-bold text-[#1a1d2e]">
                      Submission Status
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {/* Tasks awaiting review */}
                    {submittedTasks.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 mb-3">
                          <Clock className="w-4 h-4 text-[#b8860b]" />
                          <p className="text-sm font-semibold text-[#1a1d2e]">
                            Awaiting Review ({submittedTasks.length})
                          </p>
                        </div>
                        {submittedTasks.slice(0, 3).map((task) => (
                          <div
                            key={task.id}
                            className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#b8860b]/10 hover:border-[#b8860b]/30 transition-all cursor-pointer"
                            onClick={() => handleTaskClick(task.level_id, task.task_id)}
                          >
                            <div className="w-2 h-2 rounded-full bg-[#b8860b] mt-2 flex-shrink-0 animate-pulse" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-[#1a1d2e] mb-1">
                                {getTaskTitle(task.level_id, task.task_id)}
                              </p>
                              <p className="text-xs text-[#1a1d2e]/50">
                                Level {task.level_id} · Submitted {task.submitted_at ? new Date(task.submitted_at).toLocaleDateString() : 'recently'}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Tasks needing revision */}
                    {needsRevisionTasks.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 mb-3">
                          <AlertCircle className="w-4 h-4 text-red-600" />
                          <p className="text-sm font-semibold text-[#1a1d2e]">
                            Needs Revision ({needsRevisionTasks.length})
                          </p>
                        </div>
                        {needsRevisionTasks.map((task) => (
                          <div
                            key={task.id}
                            className="flex items-start gap-3 p-3 rounded-xl bg-red-50 border border-red-200 hover:border-red-300 transition-all cursor-pointer"
                            onClick={() => handleTaskClick(task.level_id, task.task_id)}
                          >
                            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-[#1a1d2e] mb-1">
                                {getTaskTitle(task.level_id, task.task_id)}
                              </p>
                              {task.admin_feedback && (
                                <p className="text-xs text-red-700 mb-2 leading-relaxed">
                                  {task.admin_feedback}
                                </p>
                              )}
                              <p className="text-xs text-[#1a1d2e]/50">
                                Level {task.level_id} · Click to revise
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Recently approved tasks */}
                    {recentlyApprovedTasks.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 mb-3">
                          <CheckCircle2 className="w-4 h-4 text-[#6b8e6b]" />
                          <p className="text-sm font-semibold text-[#1a1d2e]">
                            Recently Approved
                          </p>
                        </div>
                        {recentlyApprovedTasks.map((task) => (
                          <div
                            key={task.id}
                            className="flex items-start gap-3 p-3 rounded-xl bg-[#6b8e6b]/5 border border-[#6b8e6b]/20"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#6b8e6b] mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-[#1a1d2e] mb-1">
                                {getTaskTitle(task.level_id, task.task_id)}
                              </p>
                              <p className="text-xs text-[#1a1d2e]/50">
                                Level {task.level_id} · +{task.points_earned} points · {new Date(task.completed_at!).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right column - 2/5 width */}
          <div
            className={cn(
              "md:col-span-2 space-y-4 md:space-y-6 transition-all duration-700",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
            style={{ transitionDelay: '400ms' }}
          >
            {/* Peer Momentum - Overlapping card effect */}
            <div className="relative p-4 sm:p-6 rounded-2xl bg-[#faf8f5] border-l-4 border-l-[#b8860b] border-y border-r border-[#1a1d2e]/10 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-l-[#d4a942]">
              <div className="flex items-center gap-2 mb-5">
                <Users className="w-4 h-4 text-[#b8860b]" />
                <h3 className="font-serif text-lg font-bold text-[#1a1d2e]">
                  Building With You
                </h3>
              </div>

              <div className="mb-5">
                <span className="text-3xl font-bold text-[#1a1d2e] tabular-nums">
                  {peersAtLevel.length}
                </span>
                <span className="text-sm text-[#1a1d2e]/50 ml-2">at Level {user.currentLevel}</span>
              </div>

              {/* Peer avatars with overlap */}
              <div className="flex items-center mb-6">
                <div className="flex -space-x-3">
                  {peersAtLevel.slice(0, 5).map((peer) => (
                    <div
                      key={peer.id}
                      className="w-11 h-11 rounded-full bg-gradient-to-br from-[#b8860b] to-[#d4a942] border-3 border-[#faf8f5] flex items-center justify-center text-xs font-bold text-white shadow-lg hover:scale-110 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
                      title={peer.name}
                    >
                      {getInitials(peer.name)}
                    </div>
                  ))}
                  {peersAtLevel.length > 5 && (
                    <div className="w-11 h-11 rounded-full bg-[#1a1d2e]/10 border-3 border-[#faf8f5] flex items-center justify-center text-xs font-bold text-[#1a1d2e]/60">
                      +{peersAtLevel.length - 5}
                    </div>
                  )}
                </div>
              </div>

              {/* Activity feed */}
              {recentActivity.length > 0 && (
                <div className="space-y-3 pt-5 border-t border-[#1a1d2e]/10">
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#1a1d2e]/40 mb-3">
                    Recent Activity
                  </p>
                  {recentActivity.map((activity, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#b8860b] mt-2 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#1a1d2e] leading-tight">
                          <span className="font-semibold">{activity.name}</span>
                          <span className="text-[#1a1d2e]/50"> {activity.action}</span>
                        </p>
                        <p className="text-xs text-[#1a1d2e]/40 mt-0.5">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {peersAtLevel.length === 0 && (
                <p className="text-sm text-[#1a1d2e]/50 italic">Coming Soon</p>
              )}
            </div>

            {/* Cohort Rankings - Compact badge style */}
            <div className="relative p-4 sm:p-6 rounded-2xl bg-white border-l-4 border-l-[#b8860b] border-y border-r border-[#1a1d2e]/10 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-l-[#d4a942]">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#b8860b]" />
                  <h3 className="font-serif text-lg font-bold text-[#1a1d2e]">
                    Your Position
                  </h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate('leaderboard')}
                  className="text-xs font-semibold uppercase tracking-wider text-[#b8860b] hover:text-[#d4a942] hover:bg-[#b8860b]/5"
                >
                  View All
                  <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </div>

              <div className="space-y-3">
                {leaderboard.slice(0, 5).map((entry) => {
                  const isCurrentUser = entry.user.id === user.id;
                  const initials = getInitials(entry.user.name);

                  return (
                    <div
                      key={entry.user.id}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl transition-all duration-300 hover:scale-[1.02]",
                        isCurrentUser && "bg-[#b8860b]/10 border border-[#b8860b]/20"
                      )}
                    >
                      <div className="relative">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold",
                          isCurrentUser
                            ? "bg-gradient-to-br from-[#b8860b] to-[#d4a942] text-white"
                            : "bg-[#1a1d2e]/5 text-[#1a1d2e]/60"
                        )}>
                          {initials}
                        </div>
                        <span className={cn(
                          "absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold border-2 border-white",
                          entry.rank === 1 && "bg-[#b8860b] text-white",
                          entry.rank === 2 && "bg-gray-300 text-gray-700",
                          entry.rank === 3 && "bg-amber-600 text-white",
                          entry.rank > 3 && "bg-[#1a1d2e]/20 text-[#1a1d2e]/60"
                        )}>
                          {entry.rank}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "text-sm font-semibold truncate",
                          isCurrentUser ? "text-[#1a1d2e]" : "text-[#1a1d2e]/70"
                        )}>
                          {isCurrentUser ? 'You' : entry.user.name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-[#1a1d2e] tabular-nums">
                          {entry.user.points}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-[#1a1d2e]/50 mt-4 pt-4 border-t border-[#1a1d2e]/10 italic">
                Coming Soon
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
