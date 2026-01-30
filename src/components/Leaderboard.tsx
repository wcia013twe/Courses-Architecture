import { LeaderboardEntry } from '@/types/platform';
import { Trophy, Flame, Target } from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
}

export function Leaderboard({ entries, currentUserId }: LeaderboardProps) {
  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden">
      <div className="p-6 border-b border-border">
        <h3 className="font-serif text-xl font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5 text-gold" />
          Cohort Leaderboard
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Rankings based on execution and consistency
        </p>
      </div>

      <div className="divide-y divide-border">
        {entries.map((entry) => {
          const isCurrentUser = entry.user.id === currentUserId;
          const initials = getInitials(entry.user.name);
          
          return (
            <div
              key={entry.user.id}
              className={cn(
                "flex items-center gap-4 p-4 transition-colors",
                isCurrentUser && "bg-gold/5"
              )}
            >
              {/* Rank */}
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                entry.rank === 1 && "bg-gold text-white",
                entry.rank === 2 && "bg-gray-300 text-gray-700",
                entry.rank === 3 && "bg-amber-600 text-white",
                entry.rank > 3 && "bg-muted text-muted-foreground"
              )}>
                {entry.rank}
              </div>

              {/* Avatar */}
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold",
                isCurrentUser ? "gradient-gold text-white" : "bg-muted text-muted-foreground"
              )}>
                {initials}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "font-semibold truncate",
                  isCurrentUser && "text-gold"
                )}>
                  {entry.user.name}
                  {isCurrentUser && <span className="text-xs ml-2">(You)</span>}
                </p>
                <p className="text-xs text-muted-foreground">
                  Level {entry.user.currentLevel} • {entry.user.executionTasksCompleted} tasks
                </p>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span>{entry.streak}d</span>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gold">{entry.user.points.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">+{entry.weeklyPoints} this week</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
