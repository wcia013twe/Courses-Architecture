import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Flame, TrendingUp, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityData {
  activity_date: string;
  total_points: number;
  activity_count: number;
}

interface ContributionGraphProps {
  userId: string;
  className?: string;
}

interface DayData {
  date: Date;
  points: number;
  activityCount: number;
  level: number; // 0-4 intensity
}

// Get contribution intensity level based on points
function getContributionLevel(points: number): number {
  if (points === 0) return 0;
  if (points < 50) return 1;
  if (points < 150) return 2;
  if (points < 300) return 3;
  return 4;
}

// Generate 52 weeks of calendar data
function generateCalendarGrid(activityData: ActivityData[]): DayData[][] {
  const weeks: DayData[][] = [];
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 364); // Last 52 weeks

  // Create a map of activity by date for quick lookup
  const activityMap = new Map<string, ActivityData>();
  activityData.forEach(activity => {
    activityMap.set(activity.activity_date, activity);
  });

  // Adjust start date to nearest Sunday
  const dayOfWeek = startDate.getDay();
  startDate.setDate(startDate.getDate() - dayOfWeek);

  // Generate 52 weeks x 7 days
  for (let week = 0; week < 52; week++) {
    const weekData: DayData[] = [];
    for (let day = 0; day < 7; day++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + (week * 7) + day);

      const dateStr = currentDate.toISOString().split('T')[0];
      const activity = activityMap.get(dateStr);

      weekData.push({
        date: currentDate,
        points: activity?.total_points || 0,
        activityCount: activity?.activity_count || 0,
        level: getContributionLevel(activity?.total_points || 0),
      });
    }
    weeks.push(weekData);
  }

  return weeks;
}

// Calculate current and longest streaks
function calculateStreaks(activityData: ActivityData[]): { current: number; longest: number } {
  if (!activityData.length) return { current: 0, longest: 0 };

  const sortedDates = activityData
    .map(a => new Date(a.activity_date))
    .sort((a, b) => b.getTime() - a.getTime());

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 1;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // Check if there's activity today or yesterday for current streak
  const mostRecent = sortedDates[0];
  mostRecent.setHours(0, 0, 0, 0);

  if (mostRecent.getTime() === today.getTime() || mostRecent.getTime() === yesterday.getTime()) {
    currentStreak = 1;

    // Count consecutive days
    for (let i = 1; i < sortedDates.length; i++) {
      const current = new Date(sortedDates[i]);
      const previous = new Date(sortedDates[i - 1]);
      current.setHours(0, 0, 0, 0);
      previous.setHours(0, 0, 0, 0);

      const diffDays = Math.floor((previous.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  // Calculate longest streak
  for (let i = 1; i < sortedDates.length; i++) {
    const current = new Date(sortedDates[i]);
    const previous = new Date(sortedDates[i - 1]);
    current.setHours(0, 0, 0, 0);
    previous.setHours(0, 0, 0, 0);

    const diffDays = Math.floor((previous.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, currentStreak);

  return { current: currentStreak, longest: longestStreak };
}

export function ContributionGraph({ userId, className }: ContributionGraphProps) {
  const { data: activityData, isLoading } = useQuery({
    queryKey: ['userActivityCalendar', userId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_user_activity_calendar', {
        p_user_id: userId,
        p_days: 365,
      });

      if (error) throw error;
      return data as ActivityData[];
    },
  });

  const calendarGrid = useMemo(() => {
    if (!activityData) return [];
    return generateCalendarGrid(activityData);
  }, [activityData]);

  const streaks = useMemo(() => {
    if (!activityData) return { current: 0, longest: 0 };
    return calculateStreaks(activityData);
  }, [activityData]);

  const stats = useMemo(() => {
    if (!activityData) return { totalContributions: 0, bestDay: 0, avgWeekly: 0 };

    const totalContributions = activityData.reduce((sum, day) => sum + day.activity_count, 0);
    const bestDay = Math.max(...activityData.map(day => day.total_points), 0);
    const avgWeekly = Math.round(totalContributions / 52);

    return { totalContributions, bestDay, avgWeekly };
  }, [activityData]);

  if (isLoading) {
    return (
      <div className={cn('bg-card rounded-xl border border-border p-6', className)}>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-muted rounded w-48" />
          <div className="h-32 bg-muted rounded" />
        </div>
      </div>
    );
  }

  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className={cn('bg-card rounded-xl border border-border p-6 space-y-6', className)}>
      {/* Header with Stats */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg font-bold mb-1">Activity & Consistency</h2>
          <p className="text-sm text-muted-foreground">
            {stats.totalContributions} contributions in the last year
          </p>
        </div>

        <div className="flex gap-6">
          <div className="text-center">
            <div className="flex items-center gap-1.5 text-orange-500 mb-1">
              <Flame className="w-4 h-4" />
              <span className="text-2xl font-bold">{streaks.current}</span>
            </div>
            <p className="text-xs text-muted-foreground">day streak</p>
          </div>
          <div className="text-center">
            <div className="flex items-center gap-1.5 text-gold mb-1">
              <TrendingUp className="w-4 h-4" />
              <span className="text-2xl font-bold">{streaks.longest}</span>
            </div>
            <p className="text-xs text-muted-foreground">best streak</p>
          </div>
        </div>
      </div>

      {/* Contribution Graph */}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          {/* Month labels */}
          <div className="flex gap-[3px] mb-2 ml-8">
            {calendarGrid.map((week, weekIdx) => {
              const firstDay = week[0].date;
              const isFirstWeekOfMonth = firstDay.getDate() <= 7;
              const monthLabel = isFirstWeekOfMonth ? monthLabels[firstDay.getMonth()] : '';

              return (
                <div key={weekIdx} className="w-[11px] text-[10px] text-muted-foreground">
                  {monthLabel}
                </div>
              );
            })}
          </div>

          {/* Day labels + Grid */}
          <div className="flex gap-[3px]">
            {/* Day labels */}
            <div className="flex flex-col gap-[3px] mr-1">
              {dayLabels.map((label, idx) => (
                <div
                  key={idx}
                  className="h-[11px] text-[10px] text-muted-foreground flex items-center"
                  style={{ opacity: idx % 2 === 0 ? 0 : 1 }}
                >
                  {label}
                </div>
              ))}
            </div>

            {/* Grid */}
            <div className="flex gap-[3px]">
              {calendarGrid.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-[3px]">
                  {week.map((day, dayIdx) => {
                    const isToday = day.date.toDateString() === new Date().toDateString();
                    const isFuture = day.date > new Date();

                    return (
                      <div
                        key={dayIdx}
                        className={cn(
                          'w-[11px] h-[11px] rounded-[2px] transition-all hover:ring-2 hover:ring-gold/50 cursor-pointer',
                          isFuture && 'opacity-0 cursor-default',
                          !isFuture && day.level === 0 && 'bg-muted/30',
                          !isFuture && day.level === 1 && 'bg-gold/20',
                          !isFuture && day.level === 2 && 'bg-gold/40',
                          !isFuture && day.level === 3 && 'bg-gold/60',
                          !isFuture && day.level === 4 && 'bg-gold',
                          isToday && 'ring-2 ring-gold'
                        )}
                        title={
                          isFuture
                            ? ''
                            : `${day.date.toLocaleDateString()}\n${day.points} points\n${day.activityCount} activities`
                        }
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-[2px] bg-muted/30" />
            <div className="w-3 h-3 rounded-[2px] bg-gold/20" />
            <div className="w-3 h-3 rounded-[2px] bg-gold/40" />
            <div className="w-3 h-3 rounded-[2px] bg-gold/60" />
            <div className="w-3 h-3 rounded-[2px] bg-gold" />
          </div>
          <span>More</span>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{stats.avgWeekly}/week avg</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{stats.bestDay} pts best day</span>
          </div>
        </div>
      </div>
    </div>
  );
}
