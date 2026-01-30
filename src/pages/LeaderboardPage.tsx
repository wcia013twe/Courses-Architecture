import { usePlatform } from '@/contexts/PlatformContext';
import { Trophy, Flame, Target, Users, TrendingUp, Award, ChevronRight } from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export default function LeaderboardPage() {
  const { leaderboard, user, levels, cohortMembers } = usePlatform();
  
  const initials = getInitials(user.name);
  const currentLevel = levels.find(l => l.id === user.currentLevel);
  
  // Find user's leaderboard entry for rank and streak
  const userLeaderboardEntry = leaderboard.find(e => e.user.id === user.id);
  const userRank = userLeaderboardEntry?.rank || 0;
  const userStreak = userLeaderboardEntry?.streak || 0;
  
  // Cohort stats
  const totalMembers = cohortMembers.length;
  const sameLevel = cohortMembers.filter(m => m.currentLevel === user.currentLevel).length;
  const totalTasksCompleted = cohortMembers.reduce((sum, m) => sum + m.executionTasksCompleted, 0);
  const averagePoints = Math.round(cohortMembers.reduce((sum, m) => sum + m.points, 0) / totalMembers);

  return (
    <div className="space-y-6 px-4 md:px-0">
      {/* Page Header */}
      <div>
        <h1 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold mb-1">Leaderboard</h1>
        <p className="text-muted-foreground text-sm sm:text-base md:text-lg">
          Track your progress and see how you stack up against your cohort
        </p>
      </div>

      {/* User Profile Summary - Horizontal Box */}
      <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 md:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Avatar */}
          <div className="w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 rounded-xl gradient-gold flex items-center justify-center text-xl md:text-2xl font-bold text-white shadow-gold flex-shrink-0">
            {initials}
          </div>

          {/* User Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="font-serif text-lg sm:text-xl md:text-2xl font-bold">{user.name}</h2>
              <Badge variant="secondary" className="bg-gold/10 text-gold border-gold/20 text-xs">
                #{userRank}
              </Badge>
            </div>
            <p className="text-muted-foreground text-xs sm:text-sm md:text-base">
              Level {user.currentLevel} • {currentLevel?.name || 'Getting Started'}
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 sm:flex sm:items-center gap-3 sm:gap-4 md:gap-6 w-full sm:w-auto">
            <div className="text-center flex-1 sm:flex-none">
              <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gold">{user.totalPoints.toLocaleString()}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Total Points</p>
            </div>
            <div className="hidden sm:block h-10 w-px bg-border" />
            <div className="text-center flex-1 sm:flex-none">
              <p className="text-xl sm:text-2xl md:text-3xl font-bold">{user.executionTasksCompleted}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Tasks Done</p>
            </div>
            <div className="hidden sm:block h-10 w-px bg-border" />
            <div className="text-center flex-1 sm:flex-none">
              <div className="flex items-center justify-center gap-1">
                <Flame className="w-4 sm:w-5 h-4 sm:h-5 text-orange-500" />
                <p className="text-xl sm:text-2xl md:text-3xl font-bold">{userStreak}</p>
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Day Streak</p>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-5 gap-4 md:gap-6">
        {/* Left Column - Leaderboard (3/5 width) */}
        <div className="lg:col-span-3">
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="p-4 sm:p-5 md:p-6 border-b border-border">
              <h3 className="font-serif text-base sm:text-lg md:text-xl font-bold flex items-center gap-2">
                <Trophy className="w-4 sm:w-5 h-4 sm:h-5 text-gold" />
                Cohort Rankings
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Based on execution and consistency
              </p>
            </div>

            <div className="divide-y divide-border">
              {leaderboard.map((entry) => {
                const isCurrentUser = entry.user.id === user.id;
                const entryInitials = entry.user.name.split(' ').map(n => n[0]).join('');
                
                return (
                  <div
                    key={entry.user.id}
                    className={cn(
                      "flex items-center gap-2 sm:gap-3 md:gap-4 p-3 sm:p-3.5 md:p-4 transition-colors",
                      isCurrentUser && "bg-gold/5"
                    )}
                  >
                    {/* Rank */}
                    <div className={cn(
                      "w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-xs md:text-sm font-bold flex-shrink-0",
                      entry.rank === 1 && "bg-gold text-white",
                      entry.rank === 2 && "bg-gray-300 text-gray-700",
                      entry.rank === 3 && "bg-amber-600 text-white",
                      entry.rank > 3 && "bg-muted text-muted-foreground"
                    )}>
                      {entry.rank}
                    </div>

                    {/* Avatar */}
                    <div className={cn(
                      "w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center text-xs md:text-sm font-bold flex-shrink-0",
                      isCurrentUser ? "gradient-gold text-white" : "bg-muted text-muted-foreground"
                    )}>
                      {entryInitials}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "font-semibold truncate text-xs sm:text-sm md:text-base",
                        isCurrentUser && "text-gold"
                      )}>
                        {entry.user.name}
                        {isCurrentUser && <span className="text-[10px] sm:text-xs ml-1 sm:ml-2 opacity-70">(You)</span>}
                      </p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground">
                        Level {entry.user.currentLevel} • {entry.user.executionTasksCompleted} tasks
                      </p>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-2 sm:gap-3 md:gap-4 text-sm">
                      <div className="hidden sm:flex items-center gap-1 text-muted-foreground">
                        <Flame className="w-3 sm:w-4 h-3 sm:h-4 text-orange-500" />
                        <span className="text-xs sm:text-sm">{entry.streak}d</span>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gold text-xs sm:text-sm md:text-base">{entry.user.points.toLocaleString()}</p>
                        <p className="text-[10px] sm:text-xs text-muted-foreground hidden sm:block">+{entry.weeklyPoints}/wk</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column - Cohort Stats (2/5 width) */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          {/* Cohort Overview */}
          <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 md:p-6">
            <h3 className="font-serif text-base sm:text-lg font-bold flex items-center gap-2 mb-4">
              <Users className="w-4 sm:w-5 h-4 sm:h-5 text-muted-foreground" />
              Cohort Stats
            </h3>

            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-muted/50">
                <span className="text-xs sm:text-sm text-muted-foreground">Total Members</span>
                <span className="text-lg sm:text-xl font-bold">{totalMembers}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-gold/5 border border-gold/20">
                <span className="text-xs sm:text-sm text-muted-foreground">At Your Level</span>
                <span className="text-lg sm:text-xl font-bold text-gold">{sameLevel}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-muted/50">
                <span className="text-xs sm:text-sm text-muted-foreground">Total Tasks Done</span>
                <span className="text-lg sm:text-xl font-bold">{totalTasksCompleted}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-muted/50">
                <span className="text-xs sm:text-sm text-muted-foreground">Avg. Points</span>
                <span className="text-lg sm:text-xl font-bold">{averagePoints.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Your Position */}
          <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 md:p-6">
            <h3 className="font-serif text-base sm:text-lg font-bold flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 sm:w-5 h-4 sm:h-5 text-gold" />
              Your Position
            </h3>
            
            <div className="space-y-4">
              {/* Rank indicator */}
              <div className="text-center py-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold/10 border-2 border-gold mb-2">
                  <span className="text-2xl font-bold text-gold">#{userRank}</span>
                </div>
                <p className="text-sm text-muted-foreground">of {totalMembers} operators</p>
              </div>

              {/* Progress to next rank */}
              {userRank > 1 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Points to #{userRank - 1}</span>
                    <span className="font-medium">
                      {(() => {
                        const nextRankUser = leaderboard.find(e => e.rank === userRank - 1);
                        return nextRankUser ? (nextRankUser.user.points - user.totalPoints).toLocaleString() : '—';
                      })()}
                    </span>
                  </div>
                  <Progress 
                    value={(() => {
                      const nextRankUser = leaderboard.find(e => e.rank === userRank - 1);
                      if (!nextRankUser) return 100;
                      const diff = nextRankUser.user.points - user.totalPoints;
                      const progress = Math.max(0, 100 - (diff / 100));
                      return Math.min(progress, 95);
                    })()}
                    className="h-2"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Level Distribution */}
          <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 md:p-6">
            <h3 className="font-serif text-base sm:text-lg font-bold flex items-center gap-2 mb-4">
              <Award className="w-4 sm:w-5 h-4 sm:h-5 text-muted-foreground" />
              Level Distribution
            </h3>

            <div className="space-y-3">
              {levels.slice(0, 5).map(level => {
                const count = cohortMembers.filter(m => m.currentLevel === level.id).length;
                const percentage = Math.round((count / totalMembers) * 100);
                const isUserLevel = level.id === user.currentLevel;

                return (
                  <div key={level.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className={cn(
                        "truncate",
                        isUserLevel ? "text-gold font-medium" : "text-muted-foreground"
                      )}>
                        L{level.id}: {level.name}
                      </span>
                      <span className={cn(
                        "font-medium ml-2",
                        isUserLevel && "text-gold"
                      )}>
                        {count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          isUserLevel ? "bg-gold" : "bg-muted-foreground/30"
                        )}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}