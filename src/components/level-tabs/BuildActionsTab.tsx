import { Level, ExecutionTask, TaskStatus, TaskSubmission } from '@/types/platform';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Wrench, Circle, CheckCircle2, Clock, AlertCircle, MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface BuildActionsTabProps {
  level: Level;
  completedTasks: number;
  onTaskComplete: (taskId: string, submission?: TaskSubmission) => void;
}

type StatusGroup = 'not_started' | 'submitted' | 'needs_revision' | 'approved';

const getStatusBadge = (status: TaskStatus) => {
  switch (status) {
    case 'not_started':
      return {
        label: 'Not Started',
        color: 'text-muted-foreground border-border',
        icon: Circle,
        iconColor: 'text-muted-foreground',
      };
    case 'submitted':
      return {
        label: 'Submitted',
        color: 'text-blue-600 border-blue-500/30',
        icon: Clock,
        iconColor: 'text-blue-600',
      };
    case 'approved':
      return {
        label: 'Approved',
        color: 'text-gold border-gold/30',
        icon: CheckCircle2,
        iconColor: 'text-gold',
      };
    case 'needs_revision':
      return {
        label: 'Needs Revision',
        color: 'text-orange-600 border-orange-500/30',
        icon: AlertCircle,
        iconColor: 'text-orange-600',
      };
    default:
      return {
        label: 'Not Started',
        color: 'text-muted-foreground border-border',
        icon: Circle,
        iconColor: 'text-muted-foreground',
      };
  }
};

const groupTasksByStatus = (tasks: ExecutionTask[]) => {
  const grouped: Record<StatusGroup, ExecutionTask[]> = {
    not_started: [],
    submitted: [],
    needs_revision: [],
    approved: [],
  };

  tasks.forEach((task) => {
    grouped[task.status as StatusGroup]?.push(task);
  });

  return grouped;
};

export function BuildActionsTab({
  level,
  completedTasks,
  onTaskComplete,
}: BuildActionsTabProps) {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<StatusGroup | null>(null);

  if (level.executionTasks.length === 0) {
    return (
      <div className="text-center py-16">
        <Wrench className="w-16 h-16 mx-auto mb-4 text-muted-foreground/20" />
        <p className="text-muted-foreground">Build actions for this level are coming soon.</p>
      </div>
    );
  }

  const groupedTasks = groupTasksByStatus(level.executionTasks);
  const submittedCount = groupedTasks.submitted.length;
  const needsRevisionCount = groupedTasks.needs_revision.length;
  const approvedCount = groupedTasks.approved.length;
  const notStartedCount = groupedTasks.not_started.length;

  const handleScrollToSection = (section: StatusGroup) => {
    setActiveSection(section);
    const element = document.getElementById(`status-${section}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-muted-foreground">
          {level.executionTasks.length} {level.executionTasks.length === 1 ? 'task' : 'tasks'} · {approvedCount} approved
        </h2>

        {/* Quick Jump Pills */}
        {(notStartedCount > 0 || submittedCount > 0 || needsRevisionCount > 0) && (
          <div className="flex flex-wrap gap-2 text-xs">
            {notStartedCount > 0 && (
              <button
                onClick={() => handleScrollToSection('not_started')}
                className={cn(
                  'px-3 py-1.5 rounded-full border transition-colors',
                  activeSection === 'not_started'
                    ? 'bg-muted border-foreground/30'
                    : 'bg-background border-border hover:border-foreground/30'
                )}
              >
                Not Started ({notStartedCount})
              </button>
            )}
            {submittedCount > 0 && (
              <button
                onClick={() => handleScrollToSection('submitted')}
                className={cn(
                  'px-3 py-1.5 rounded-full border transition-colors',
                  activeSection === 'submitted'
                    ? 'bg-blue-500/10 border-blue-500/30'
                    : 'bg-background border-border hover:border-blue-500/30'
                )}
              >
                Submitted ({submittedCount})
              </button>
            )}
            {needsRevisionCount > 0 && (
              <button
                onClick={() => handleScrollToSection('needs_revision')}
                className={cn(
                  'px-3 py-1.5 rounded-full border transition-colors',
                  activeSection === 'needs_revision'
                    ? 'bg-orange-500/10 border-orange-500/30'
                    : 'bg-background border-border hover:border-orange-500/30'
                )}
              >
                Needs Revision ({needsRevisionCount})
              </button>
            )}
          </div>
        )}
      </div>

      {/* Info Banner */}
      <div className="text-sm text-muted-foreground border-l-2 border-muted pl-4 py-2">
        Submit proof for each action. Submissions are reviewed by an admin. Only approved actions count toward execution progress.
      </div>

      {/* Task Sections */}
      <div className="space-y-8">
        {/* Not Started */}
        {notStartedCount > 0 && (
          <section id="status-not_started" className="space-y-3 scroll-mt-24">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide sticky top-24 bg-background py-2 z-10">
              Not Started
            </h3>
            <div className="space-y-3">
              {groupedTasks.not_started.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  level={level}
                  navigate={navigate}
                  onTaskComplete={onTaskComplete}
                />
              ))}
            </div>
          </section>
        )}

        {/* Submitted */}
        {submittedCount > 0 && (
          <section id="status-submitted" className="space-y-3 scroll-mt-24">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide sticky top-24 bg-background py-2 z-10">
              Submitted (Awaiting Review)
            </h3>
            <div className="space-y-3">
              {groupedTasks.submitted.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  level={level}
                  navigate={navigate}
                  onTaskComplete={onTaskComplete}
                />
              ))}
            </div>
          </section>
        )}

        {/* Needs Revision */}
        {needsRevisionCount > 0 && (
          <section id="status-needs_revision" className="space-y-3 scroll-mt-24">
            <h3 className="text-sm font-semibold text-orange-600 uppercase tracking-wide sticky top-24 bg-background py-2 z-10">
              Needs Revision
            </h3>
            <div className="space-y-3">
              {groupedTasks.needs_revision.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  level={level}
                  navigate={navigate}
                  onTaskComplete={onTaskComplete}
                />
              ))}
            </div>
          </section>
        )}

        {/* Approved */}
        {approvedCount > 0 && (
          <section id="status-approved" className="space-y-3 scroll-mt-24">
            <h3 className="text-sm font-semibold text-gold uppercase tracking-wide sticky top-24 bg-background py-2 z-10">
              Approved
            </h3>
            <div className="space-y-3">
              {groupedTasks.approved.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  level={level}
                  navigate={navigate}
                  onTaskComplete={onTaskComplete}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

// TaskCard Component
function TaskCard({
  task,
  level,
  navigate,
  onTaskComplete,
}: {
  task: ExecutionTask;
  level: Level;
  navigate: ReturnType<typeof useNavigate>;
  onTaskComplete: (taskId: string, submission?: TaskSubmission) => void;
}) {
  const statusBadge = getStatusBadge(task.status);
  const StatusIcon = statusBadge.icon;

  return (
    <div
      className={cn(
        'p-5 rounded-lg border transition-all duration-300',
        task.status === 'approved'
          ? 'border-gold/30 bg-gold/5'
          : task.status === 'needs_revision'
          ? 'border-orange-500/30 bg-orange-500/5'
          : 'border-border hover:border-muted-foreground/30'
      )}
    >
      <div className="flex items-start gap-4">
        {/* Status Icon */}
        <div className="flex-shrink-0 mt-1">
          <StatusIcon className={cn('w-5 h-5', statusBadge.iconColor)} />
        </div>

        <div className="flex-1 min-w-0">
          {/* Title and Status */}
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3
              className={cn(
                'font-semibold text-base',
                task.status === 'approved' && 'text-gold'
              )}
            >
              {task.title}
            </h3>
            <span
              className={cn(
                'text-xs px-2 py-1 rounded border font-medium whitespace-nowrap',
                statusBadge.color
              )}
            >
              {statusBadge.label}
            </span>
          </div>

          <p className="text-sm text-muted-foreground mb-3">{task.description}</p>

          {/* Admin Feedback */}
          {task.status === 'needs_revision' && task.adminFeedback && (
            <div className="mb-3 p-3 rounded-md border-l-4 border-orange-500 bg-orange-500/5">
              <p className="text-xs font-semibold text-orange-700 mb-1">Admin Feedback</p>
              <p className="text-sm text-orange-600">{task.adminFeedback}</p>
            </div>
          )}

          {/* Community Action Badge */}
          {task.isCommunityAction && (
            <div className="flex items-center gap-1.5 text-xs text-purple-600 mb-3">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Community action</span>
            </div>
          )}

          {/* Submission Time */}
          {(task.status === 'submitted' || task.status === 'approved') && task.submittedAt && (
            <p className="text-xs text-muted-foreground mb-3">
              {task.status === 'submitted' ? 'Submitted' : 'Approved'}{' '}
              {new Date(task.submittedAt).toLocaleDateString()}
            </p>
          )}

          {/* Action Button */}
          <div className="flex gap-2">
            {task.status === 'not_started' && task.relatedLessonId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  navigate(`/lesson/${level.id}/${task.relatedLessonId}`)
                }
              >
                Open Lesson
              </Button>
            )}
            {task.status === 'submitted' && (
              <Button variant="outline" size="sm">
                View Submission
              </Button>
            )}
            {task.status === 'needs_revision' && (
              <Button variant="default" size="sm" className="bg-gold hover:bg-gold/90">
                Resubmit
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
