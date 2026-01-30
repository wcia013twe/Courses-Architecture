import { useMemo } from 'react';
import { AlertCircle, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn, formatTimeAgo } from '@/lib/utils';
import { UserTaskProgress, Level } from '@/types/platform';

interface ActionItemsCardProps {
  taskProgress: UserTaskProgress[];
  levels: Level[];
  onNavigateToTask: (levelId: number, taskId: string) => void;
}

export function ActionItemsCard({ taskProgress, levels, onNavigateToTask }: ActionItemsCardProps) {
  // Filter and organize tasks
  const { needsRevision, submitted } = useMemo(() => {
    const needsRevision = taskProgress
      .filter(tp => tp.status === 'needs_revision')
      .sort((a, b) => {
        const aTime = new Date(a.updated_at || a.created_at).getTime();
        const bTime = new Date(b.updated_at || b.created_at).getTime();
        return bTime - aTime; // Newest first
      });

    const submitted = taskProgress
      .filter(tp => tp.status === 'submitted')
      .sort((a, b) => {
        const aTime = new Date(a.submitted_at || a.created_at).getTime();
        const bTime = new Date(b.submitted_at || b.created_at).getTime();
        return bTime - aTime; // Newest first
      });

    return { needsRevision, submitted };
  }, [taskProgress]);

  // Get task metadata from levels data
  const getTaskInfo = (levelId: number, taskId: string) => {
    const level = levels.find(l => l.id === levelId);
    if (!level) {
      return null;
    }

    const task = level.executionTasks.find(t => t.id === taskId);
    if (!task) {
      return null;
    }

    return {
      title: task.title,
      levelName: level.name,
      levelId: level.id
    };
  };

  // Total action items count
  const totalActionItems = needsRevision.length + submitted.length;

  // Empty state - all caught up!
  if (totalActionItems === 0) {
    return (
      <div className="p-5 rounded-xl bg-card border border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5 text-gold" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">Action Items</h3>
            <p className="text-sm text-muted-foreground">All caught up!</p>
          </div>
        </div>
      </div>
    );
  }

  // Critical state - needs revision exists
  const hasCriticalItems = needsRevision.length > 0;
  const hasSubmittedItems = submitted.length > 0;

  return (
    <div className={cn(
      "p-5 rounded-xl border-2 transition-colors",
      hasCriticalItems
        ? "bg-orange-500/5 border-orange-500/40"
        : "bg-blue-500/5 border-blue-500/30"
    )}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
            hasCriticalItems ? "bg-orange-500/10" : "bg-blue-500/10"
          )}>
            {hasCriticalItems ? (
              <AlertCircle className="w-5 h-5 text-orange-600" />
            ) : (
              <Clock className="w-5 h-5 text-blue-600" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-sm">Action Items</h3>
            <p className="text-xs text-muted-foreground">
              {totalActionItems} item{totalActionItems !== 1 ? 's' : ''} need{totalActionItems === 1 ? 's' : ''} attention
            </p>
          </div>
        </div>
      </div>

      {/* Needs Revision Section (Priority #1) */}
      {needsRevision.length > 0 && (
        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="h-px bg-orange-500/20 flex-1" />
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
              Needs Revision
            </p>
            <div className="h-px bg-orange-500/20 flex-1" />
          </div>

          {needsRevision.slice(0, 2).map((tp) => {
            const taskInfo = getTaskInfo(tp.level_id, tp.task_id);
            if (!taskInfo) return null;

            return (
              <div
                key={tp.id}
                className="p-3 rounded-lg bg-background border border-orange-500/20"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{taskInfo.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Level {taskInfo.levelId}: {taskInfo.levelName}
                    </p>
                  </div>
                </div>

                {/* Admin Feedback */}
                {tp.admin_feedback && (
                  <div className="p-2 rounded bg-orange-500/5 border border-orange-500/10 mb-2">
                    <p className="text-xs text-orange-900 dark:text-orange-100 line-clamp-2">
                      {tp.admin_feedback}
                    </p>
                  </div>
                )}

                {/* Resubmit Button */}
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-orange-600 border-orange-500/30 hover:bg-orange-500/10"
                  onClick={() => onNavigateToTask(tp.level_id, tp.task_id)}
                >
                  Resubmit <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            );
          })}

          {needsRevision.length > 2 && (
            <p className="text-xs text-center text-muted-foreground">
              +{needsRevision.length - 2} more revision{needsRevision.length - 2 !== 1 ? 's' : ''} needed
            </p>
          )}
        </div>
      )}

      {/* Submitted Section (Priority #2) */}
      {hasSubmittedItems && (
        <div className="space-y-3">
          {needsRevision.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="h-px bg-blue-500/20 flex-1" />
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Awaiting Review
              </p>
              <div className="h-px bg-blue-500/20 flex-1" />
            </div>
          )}

          {submitted.slice(0, 2).map((tp) => {
            const taskInfo = getTaskInfo(tp.level_id, tp.task_id);
            if (!taskInfo) return null;

            return (
              <div
                key={tp.id}
                className="p-3 rounded-lg bg-background border border-blue-500/20 cursor-pointer hover:bg-blue-500/5 transition-colors"
                onClick={() => onNavigateToTask(tp.level_id, tp.task_id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{taskInfo.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Level {taskInfo.levelId}: {taskInfo.levelName}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-blue-600 font-medium">
                      {formatTimeAgo(tp.submitted_at)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          {submitted.length > 2 && (
            <p className="text-xs text-center text-muted-foreground">
              +{submitted.length - 2} more submission{submitted.length - 2 !== 1 ? 's' : ''} pending
            </p>
          )}
        </div>
      )}
    </div>
  );
}
