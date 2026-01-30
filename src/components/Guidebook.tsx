import { Level, ExecutionTask, CohortMember, TaskStatus, TaskSubmission } from '@/types/platform';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  BookOpen, Wrench, Play, CheckCircle2, Circle,
  ArrowLeft, AlertTriangle,
  Target, Lightbulb, ClipboardList,
  Clock, AlertCircle, MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

interface GuidebookProps {
  level: Level;
  onBack: () => void;
  onLessonComplete: (lessonId: string) => void;
  onTaskComplete: (taskId: string, submission?: TaskSubmission) => void;
  buildersAtLevel?: CohortMember[];
  onEnterCommunity?: () => void;
}

export function Guidebook({
  level,
  onBack,
  onLessonComplete,
  onTaskComplete,
  buildersAtLevel = [],
  onEnterCommunity
}: GuidebookProps) {
  const navigate = useNavigate();

  const completedLessons = level.lessons.filter(l => l.isCompleted).length;
  const completedTasks = level.executionTasks.filter(t => t.isCompleted).length;
  const nextLesson = level.lessons.find(l => !l.isCompleted);
  const totalProgress = Math.round((completedLessons + completedTasks) / (level.lessons.length + level.executionTasks.length) * 100);

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'not_started':
        return { label: 'Not Started', color: 'text-muted-foreground border-border' };
      case 'submitted':
        return { label: 'Submitted', color: 'text-blue-600 border-blue-500/30' };
      case 'approved':
        return { label: 'Approved', color: 'text-gold border-gold/30' };
      case 'needs_revision':
        return { label: 'Needs Revision', color: 'text-orange-600 border-orange-500/30' };
      default:
        return { label: 'Not Started', color: 'text-muted-foreground border-border' };
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="mt-1 transition-colors hover:bg-muted">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <p className="text-xs font-medium text-gold mb-2">
            Level {level.id}
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">{level.name}</h1>
          <p className="text-muted-foreground text-base">{level.description}</p>
        </div>
      </div>

      {/* Progress Bar - Single Unified View */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {completedLessons + completedTasks} of {level.lessons.length + level.executionTasks.length} complete
          </span>
          <span className="font-medium">{totalProgress}%</span>
        </div>
        <Progress value={totalProgress} variant="gold" className="h-2" />
      </div>

      {/* Primary CTA - Next Lesson */}
      {nextLesson && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            variant="gold"
            size="lg"
            onClick={() => navigate(`/lesson/${level.id}/${nextLesson.id}`)}
            className="w-full h-14 text-base font-semibold transition-transform hover:scale-[1.02]"
          >
            <Play className="w-5 h-5 mr-2" />
            Continue Learning
          </Button>
        </motion.div>
      )}

      {/* Blocking Warning */}
      {level.learningProgress < 100 && level.executionProgress > 0 && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-crimson/30 text-crimson bg-crimson/5">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p className="text-sm">
            Complete all lessons before you can advance. Both learning and execution are required.
          </p>
        </div>
      )}

      {/* Overview Section */}
      <div className="space-y-5">
        {/* What You're Building */}
        {level.whatYoureBuilding && (
          <div>
            <h2 className="font-serif text-xl font-bold mb-3 flex items-center gap-2">
              <Target className="w-5 h-5 text-gold" />
              What You're Building
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              {level.whatYoureBuilding}
            </p>
          </div>
        )}

        {/* Why This Matters */}
        {level.whyThisMatters && (
          <div>
            <h2 className="font-serif text-xl font-bold mb-3 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-gold" />
              Why This Matters
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              {level.whyThisMatters}
            </p>
          </div>
        )}

        {/* Completion Criteria */}
        <div className="pt-4 border-t border-border">
          <h2 className="font-serif text-lg font-bold mb-3 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-muted-foreground" />
            Completion Criteria
          </h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {level.completionCriteria && level.completionCriteria.length > 0 ? (
              level.completionCriteria.map((criteria, index) => (
                <li key={index} className="flex items-start gap-2">
                  <Circle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{criteria}</span>
                </li>
              ))
            ) : (
              <>
                <li className="flex items-start gap-2">
                  <Circle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>Complete all {level.lessons.length} lessons</span>
                </li>
                <li className="flex items-start gap-2">
                  <Circle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>Complete all {level.executionTasks.length} build actions</span>
                </li>
              </>
            )}
          </ul>

          {/* Contextual Terms Link for Legal-related levels */}
          {(level.id === 4 || level.name.toLowerCase().includes('legal') || level.name.toLowerCase().includes('business structure')) && (
            <p className="mt-3 text-xs text-muted-foreground/70">
              Review our{' '}
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Read our Terms of Service regarding business data"
                className="underline hover:text-foreground transition-colors"
              >
                Terms of Service
              </a>{' '}
              regarding business data.
            </p>
          )}
        </div>
      </div>

      {/* Lessons Section */}
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-gold" />
          Lessons
          <span className="text-base text-muted-foreground font-normal ml-1">
            ({completedLessons}/{level.lessons.length})
          </span>
        </h2>

        {level.lessons.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>Lessons for this phase are coming soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {level.lessons.map((lesson, index) => (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                onClick={() => navigate(`/lesson/${level.id}/${lesson.id}`)}
                className={cn(
                  "group cursor-pointer rounded-lg border overflow-hidden transition-all duration-300",
                  lesson.isCompleted
                    ? "bg-muted/30 border-gold/20 hover:border-gold/40 hover:shadow-md"
                    : "bg-card border-border hover:border-muted-foreground/30 hover:shadow-md"
                )}
              >
                {/* Thumbnail */}
                <div className="aspect-video bg-muted relative overflow-hidden">
                  {lesson.thumbnailUrl ? (
                    <img
                      src={lesson.thumbnailUrl}
                      alt={lesson.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play className={cn(
                        "w-12 h-12 transition-all duration-300",
                        lesson.isCompleted ? "text-gold/40" : "text-muted-foreground/30 group-hover:text-muted-foreground/50 group-hover:scale-110"
                      )} />
                    </div>
                  )}
                  {/* Duration */}
                  <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-background/80 backdrop-blur-sm rounded text-xs">
                    {lesson.duration}
                  </div>
                  {/* Completed indicator */}
                  {lesson.isCompleted && (
                    <div className="absolute top-2 left-2">
                      <CheckCircle2 className="w-5 h-5 text-gold" />
                    </div>
                  )}
                </div>
                {/* Card Content */}
                <div className="p-4">
                  <h3 className="font-semibold text-sm line-clamp-2 mb-1 transition-colors duration-300">
                    {lesson.title}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {lesson.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Execution Tasks Section */}
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
          <Wrench className="w-6 h-6 text-gold" />
          Build Actions
          <span className="text-base text-muted-foreground font-normal ml-1">
            ({completedTasks}/{level.executionTasks.length})
          </span>
        </h2>

        <div className="text-sm text-muted-foreground border-l-2 border-muted pl-4">
          Submit proof for each action. Submissions are reviewed by an admin.
          Only approved actions count toward execution progress.
        </div>

        {level.executionTasks.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Wrench className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>Build actions for this phase are coming soon.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {level.executionTasks.map((task, index) => {
              const statusBadge = getStatusBadge(task.status);

              return (
                <div
                  key={task.id}
                  className={cn(
                    "p-5 rounded-lg border transition-all duration-300",
                    task.status === 'approved'
                      ? "border-gold/30 bg-gold/5"
                      : "border-border hover:border-muted-foreground/30"
                  )}
                >
                  <div className="flex items-start gap-4">
                    {/* Status Icon */}
                    <div className="flex-shrink-0 mt-1">
                      {task.status === 'approved' ? (
                        <CheckCircle2 className="w-5 h-5 text-gold" />
                      ) : task.status === 'submitted' ? (
                        <Clock className="w-5 h-5 text-blue-600" />
                      ) : task.status === 'needs_revision' ? (
                        <AlertCircle className="w-5 h-5 text-orange-600" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Title and Status */}
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h3 className={cn(
                          "font-semibold text-base",
                          task.status === 'approved' && "text-gold"
                        )}>
                          {task.title}
                        </h3>
                        <span className={cn(
                          "text-xs px-2 py-1 rounded border font-medium whitespace-nowrap",
                          statusBadge.color
                        )}>
                          {statusBadge.label}
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground mb-3">
                        {task.description}
                      </p>

                      {/* Admin Feedback */}
                      {task.status === 'needs_revision' && task.adminFeedback && (
                        <div className="mb-3 p-3 rounded border border-orange-500/30 bg-orange-500/5">
                          <p className="text-xs font-medium text-orange-700 mb-1">
                            Admin Feedback
                          </p>
                          <p className="text-sm text-orange-600">
                            {task.adminFeedback}
                          </p>
                        </div>
                      )}

                      {/* Community Action Badge */}
                      {task.isCommunityAction && (
                        <div className="flex items-center gap-1 text-xs text-purple-600 mb-3">
                          <MessageSquare className="w-3 h-3" />
                          <span>Community action</span>
                        </div>
                      )}

                      {/* Action Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/lesson/${level.id}/${task.linkedLessonId}`)}
                        className="gap-2 transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Open Lesson
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

