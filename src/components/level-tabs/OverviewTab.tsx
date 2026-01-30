import { Level } from '@/types/platform';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import {
  Play, Target, Lightbulb, ClipboardList, Circle, AlertTriangle, CheckCircle2, X, FileText, ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { getTranscriptWithFallback } from '@/data/transcripts';
import { cn } from '@/lib/utils';
import { LevelFeedbackSection } from './LevelFeedbackSection';

interface OverviewTabProps {
  level: Level;
  completedLessons: number;
  completedTasks: number;
  totalProgress: number;
}

export function OverviewTab({
  level,
  completedLessons,
  completedTasks,
  totalProgress,
}: OverviewTabProps) {
  const navigate = useNavigate();
  const nextLesson = level.lessons.find(l => !l.isCompleted);
  const isComplete = totalProgress === 100;
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isTranscriptExpanded, setIsTranscriptExpanded] = useState(false);

  // Use the orientation video if specified on the level
  const orientationVideoUrl = level.orientationVideo;
  // Navigate to the first lesson when clicking the orientation video
  const firstLesson = level.lessons[0];

  // Extract Cloudflare Stream thumbnail from the orientation video URL
  const getCloudflareStreamThumbnail = (url: string): string | null => {
    try {
      // Extract video ID from Cloudflare Stream URL
      // Format: https://customer-xxx.cloudflarestream.com/{videoId}/iframe?poster=...
      const match = url.match(/cloudflarestream\.com\/([a-f0-9]+)\//);
      if (match && match[1]) {
        const videoId = match[1];
        const accountHash = url.match(/customer-([a-z0-9]+)\.cloudflarestream/)?.[1];
        if (accountHash) {
          return `https://customer-${accountHash}.cloudflarestream.com/${videoId}/thumbnails/thumbnail.jpg?time=5s&height=600`;
        }
      }
      return null;
    } catch {
      return null;
    }
  };

  const orientationThumbnail = orientationVideoUrl
    ? getCloudflareStreamThumbnail(orientationVideoUrl)
    : null;

  return (
    <div className="space-y-8">
      {/* Orientation Video - Inline Player */}
      {orientationVideoUrl && firstLesson && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="relative rounded-lg overflow-hidden border border-border shadow-lg"
        >
          <AnimatePresence mode="wait">
            {!isVideoPlaying ? (
              /* Video Thumbnail */
              <motion.div
                key="thumbnail"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="relative group cursor-pointer"
                onClick={() => setIsVideoPlaying(true)}
              >
                <div className="relative aspect-video bg-muted">
                  {orientationThumbnail ? (
                    <img
                      src={orientationThumbnail}
                      alt={`${level.name} - Orientation`}
                      className="w-full h-full object-cover"
                    />
                  ) : firstLesson.thumbnailUrl ? (
                    <img
                      src={firstLesson.thumbnailUrl}
                      alt={`${level.name} - Orientation`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gold/20 to-gold/5">
                      <Play className="w-20 h-20 text-gold/60" />
                    </div>
                  )}

                  {/* Play Button Overlay */}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-gold/90 group-hover:bg-gold group-hover:scale-110 transition-all flex items-center justify-center shadow-2xl">
                      <Play className="w-10 h-10 text-white ml-1" />
                    </div>
                  </div>

                  {/* Duration Badge */}
                  {firstLesson.duration && (
                    <div className="absolute bottom-4 right-4 px-3 py-1 rounded-md bg-black/70 text-white text-sm font-medium">
                      {firstLesson.duration}
                    </div>
                  )}
                </div>

                {/* Video Info */}
                <div className="p-5 bg-background">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center">
                      <Play className="w-5 h-5 text-gold" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif text-xl font-bold mb-1 group-hover:text-gold transition-colors">
                        {firstLesson.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {firstLesson.description}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* Video Player */
              <motion.div
                key="player"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="relative"
              >
                {/* Close Button */}
                <button
                  onClick={() => setIsVideoPlaying(false)}
                  className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 flex items-center justify-center transition-colors shadow-lg"
                  aria-label="Close video"
                >
                  <X className="w-5 h-5 text-white" />
                </button>

                {/* Cloudflare Stream Iframe */}
                <div className="relative aspect-video bg-black">
                  <iframe
                    src={orientationVideoUrl}
                    className="w-full h-full"
                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                    allowFullScreen
                  />
                </div>

                {/* Video Info Below Player */}
                <div className="p-5 bg-background border-t border-border">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center">
                      <Play className="w-5 h-5 text-gold" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif text-xl font-bold mb-1">
                        {firstLesson.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {firstLesson.description}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Transcript Dropdown - Always visible below video area */}
          {firstLesson.videos && firstLesson.videos.length > 0 && (
            <Collapsible
              open={isTranscriptExpanded}
              onOpenChange={setIsTranscriptExpanded}
              className="border-t border-border"
            >
              <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    {isTranscriptExpanded ? 'Hide transcript' : 'View transcript'}
                  </span>
                </div>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-muted-foreground transition-transform",
                    isTranscriptExpanded && "rotate-180"
                  )}
                />
              </CollapsibleTrigger>
              <CollapsibleContent className="px-4 pb-4">
                <div className="p-4 rounded-md bg-muted/30 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
                  {getTranscriptWithFallback(firstLesson.videos[0].id, 'Transcript coming soon')}
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}
        </motion.div>
      )}

      {/* Hero CTA - Continue to Lesson */}
      {level.lessons.length > 0 && !isComplete && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            variant="gold"
            size="lg"
            onClick={() => {
              const lessonToNavigate = nextLesson || level.lessons[0];
              navigate(`/lesson/${level.id}/${lessonToNavigate.id}`);
            }}
            className="w-full h-14 text-base font-semibold transition-transform hover:scale-[1.02]"
          >
            <Play className="w-5 h-5 mr-2" />
            Continue to Lesson
          </Button>
        </motion.div>
      )}

      {/* Level Complete State */}
      {isComplete && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="p-6 rounded-lg border-2 border-gold/30 bg-gold/5"
        >
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-gold" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold mb-1">Level Complete!</h3>
              <p className="text-muted-foreground text-sm">
                You've completed all lessons and build actions for {level.name}.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Progress Summary Card */}
      <div className="p-5 rounded-lg bg-muted/30 border border-border space-y-3">
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          Progress Summary
        </h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Learning: {completedLessons} of {level.lessons.length} lessons</span>
            <span className="font-medium text-gold">
              {level.lessons.length > 0
                ? Math.round((completedLessons / level.lessons.length) * 100)
                : 0}%
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span>Execution: {completedTasks} of {level.executionTasks.length} tasks</span>
            <span className="font-medium text-gold">
              {level.executionTasks.length > 0
                ? Math.round((completedTasks / level.executionTasks.length) * 100)
                : 0}%
            </span>
          </div>
        </div>
        <Progress value={totalProgress} variant="gold" className="h-2" />
        <p className="text-xs text-muted-foreground">
          Overall: {totalProgress}% complete
        </p>
      </div>

      {/* Blocking Warning */}
      {level.learningProgress < 100 && level.executionProgress > 0 && (
        <div className="flex items-start gap-3 p-4 rounded-lg border-l-4 border-crimson bg-crimson/5">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-crimson" />
          <p className="text-sm text-crimson">
            Complete all lessons before build actions count toward level completion.
          </p>
        </div>
      )}

      {/* What You're Building */}
      {level.whatYoureBuilding && (
        <div className="space-y-3">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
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
        <div className="space-y-3">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-gold" />
            Why This Matters
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            {level.whyThisMatters}
          </p>
        </div>
      )}

      {/* Completion Criteria */}
      <div className="pt-6 border-t border-border space-y-3">
        <h2 className="font-serif text-lg font-bold flex items-center gap-2">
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

        {/* Contextual Terms Link */}
        {(level.id === 4 ||
          level.name.toLowerCase().includes('legal') ||
          level.name.toLowerCase().includes('business structure')) && (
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

      {/* Level Feedback Section */}
      <LevelFeedbackSection levelId={level.id} levelName={level.name} />
    </div>
  );
}
