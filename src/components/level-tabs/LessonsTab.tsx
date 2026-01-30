import { Level } from '@/types/platform';
import { useNavigate } from 'react-router-dom';
import { Play, CheckCircle2, BookOpen, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface LessonsTabProps {
  level: Level;
  completedLessons: number;
}

export function LessonsTab({ level, completedLessons }: LessonsTabProps) {
  const navigate = useNavigate();
  const nextLesson = level.lessons.find(l => !l.isCompleted);

  if (level.lessons.length === 0) {
    return (
      <div className="text-center py-16">
        <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground/20" />
        <p className="text-muted-foreground">Lessons for this level are coming soon.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-muted-foreground">
          {level.lessons.length} {level.lessons.length === 1 ? 'lesson' : 'lessons'} · {completedLessons} completed
        </h2>
      </div>

      {/* Lesson List */}
      <div className="space-y-3">
        {level.lessons.map((lesson, index) => {
          const isComplete = lesson.isCompleted;
          const isNext = !isComplete && lesson.id === nextLesson?.id;

          return (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              onClick={() => navigate(`/lesson/${level.id}/${lesson.id}`)}
              className={cn(
                'group cursor-pointer rounded-lg border transition-all duration-300',
                'hover:shadow-md',
                isComplete
                  ? 'bg-muted/20 border-gold/20 hover:border-gold/40'
                  : isNext
                  ? 'bg-background border-l-4 border-gold hover:border-gold/80'
                  : 'bg-card border-border hover:border-muted-foreground/30'
              )}
            >
              <div className="flex gap-4 p-4">
                {/* Thumbnail */}
                <div className="relative flex-shrink-0 w-40 h-24 rounded-md overflow-hidden bg-muted">
                  {lesson.thumbnailUrl ? (
                    <img
                      src={lesson.thumbnailUrl}
                      alt={lesson.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play
                        className={cn(
                          'w-10 h-10 transition-all duration-300',
                          isComplete
                            ? 'text-gold/40'
                            : 'text-muted-foreground/30 group-hover:text-muted-foreground/50 group-hover:scale-110'
                        )}
                      />
                    </div>
                  )}

                  {/* Duration Badge */}
                  {lesson.duration && (
                    <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-background/90 backdrop-blur-sm rounded text-xs flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {lesson.duration}
                    </div>
                  )}

                  {/* Completion Badge */}
                  {isComplete && (
                    <div className="absolute top-1.5 left-1.5 w-6 h-6 rounded-full bg-gold/90 backdrop-blur-sm flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                  )}

                  {/* Up Next Badge */}
                  {isNext && (
                    <div className="absolute top-1.5 left-1.5 px-2 py-0.5 bg-gold/90 backdrop-blur-sm rounded text-xs font-semibold text-white flex items-center gap-1">
                      <Play className="w-3 h-3" />
                      Up Next
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <h3 className="font-semibold text-base mb-1 line-clamp-1">
                    {lesson.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                    {lesson.description}
                  </p>

                  {/* Progress Indicator (if partially watched) */}
                  {lesson.progress && lesson.progress > 0 && lesson.progress < 100 && (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gold transition-all"
                          style={{ width: `${lesson.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">{lesson.progress}%</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Completion Summary */}
      <div className="pt-6 border-t border-border flex items-center justify-center gap-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-gold" />
          <span>Completed: {completedLessons}</span>
        </div>
        <div className="w-px h-4 bg-border" />
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>Remaining: {level.lessons.length - completedLessons}</span>
        </div>
      </div>
    </div>
  );
}
