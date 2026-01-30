import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { dataSource } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { ToniGuide } from '@/components/ToniGuide';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  ArrowLeft, CheckCircle2, Circle, Download, FileText,
  ChevronLeft, ChevronRight, BookOpen, Loader2,
  ExternalLink, Clock, Mic, MicOff, AlertCircle, MessageSquare, Users, Send, Check, Upload, ChevronDown,
  Wrench, PenLine, Lightbulb
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useProgressV2 as useProgress } from '@/hooks/useProgressV2';
import { useToast } from '@/hooks/use-toast';
import { useCreateThread } from '@/hooks/useCommunity';
import { useJournal } from '@/hooks/useJournal';
import { Resource } from '@/types/platform';
import { getTranscriptWithFallback } from '@/data/transcripts';
import { TutorialOverlay } from '@/components/tutorial';
import { useTutorial } from '@/hooks/useTutorial';
import { tutorialSteps } from '@/components/tutorial/tutorialSteps';

// Type definitions for Web Speech API
interface SpeechRecognitionResultItem {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionResultItem;
  length: number;
  isFinal: boolean;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionInterface extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: Event) => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionConstructor {
  new(): SpeechRecognitionInterface;
}

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

// Helper to extract YouTube video ID from various URL formats
const getYouTubeId = (url: string): string | null => {
  const patterns = [
    /youtu\.be\/([a-zA-Z0-9_-]+)/,
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

// Helper to detect and extract Cloudflare Stream video ID
const getCloudflareStreamId = (url: string): { videoId: string; customerId: string } | null => {
  // Pattern: https://customer-[customerId].cloudflarestream.com/[videoId]/watch
  const pattern = /customer-([a-zA-Z0-9]+)\.cloudflarestream\.com\/([a-zA-Z0-9]+)/;
  const match = url.match(pattern);
  if (match) {
    return {
      customerId: match[1],
      videoId: match[2],
    };
  }
  return null;
};

export default function Lesson() {
  const { levelId, lessonId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { completeLesson, isLessonCompleted, checkLevelCompletion, lessonProgress, submitTask } = useProgress();
  const createThread = useCreateThread();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // Tutorial integration
  const { isActive: tutorialActive, currentStep, nextStep, skipTutorial, completeTutorial, totalSteps } = useTutorial();

  // Track watched videos
  const [watchedVideos, setWatchedVideos] = useState<Set<string>>(new Set());

  // Apply section state
  const [applyResponse, setApplyResponse] = useState('');
  const [applyChecked, setApplyChecked] = useState(false);
  const [reflectionPosted, setReflectionPosted] = useState(false);
  const [isPostingReflection, setIsPostingReflection] = useState(false);

  // Journal entry state (for orientation) - using database-backed journal hook
  const [orientationJournalText, setOrientationJournalText] = useState('');

  // Build action state
  const [buildActionType, setBuildActionType] = useState<'text' | 'voice' | 'file'>('text');
  const [buildActionText, setBuildActionText] = useState('');
  const [buildActionSubmitted, setBuildActionSubmitted] = useState(false);
  const [isSubmittingBuildAction, setIsSubmittingBuildAction] = useState(false);

  // Journal prompt state
  const [openJournalPrompt, setOpenJournalPrompt] = useState<number | null>(null);
  const [currentJournalText, setCurrentJournalText] = useState('');
  const [showFullJournal, setShowFullJournal] = useState(false);

  // Video panel state (text or transcript)
  const [expandedPanel, setExpandedPanel] = useState<{ videoId: string; type: 'text' | 'transcript' } | null>(null);
  const [isDictating, setIsDictating] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);

  // Fetch user profile
  const { data: userProfile } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => dataSource.getCurrentUser(),
    enabled: !!user,
  });

  // Fetch lesson from database
  const { data: lesson, isLoading: lessonLoading } = useQuery({
    queryKey: ['lesson', levelId, lessonId],
    queryFn: () => dataSource.getLesson(Number(levelId), lessonId || ''),
    enabled: !!levelId && !!lessonId,
  });

  // Use journal hook for database-backed journal entries (MUST be after lesson is fetched)
  const {
    saveEntry,
    getEntryText,
    hasEntry: hasJournalEntry,
    entriesMap,
    isSaving,
  } = useJournal(lesson?.id || '');

  // Fetch level for navigation and progress tracking
  const { data: level } = useQuery({
    queryKey: ['level', levelId],
    queryFn: () => dataSource.getLevel(Number(levelId)),
    enabled: !!levelId,
  });

  // Fetch all lessons in this level for navigation
  const { data: allLessons = [] } = useQuery({
    queryKey: ['lessons', levelId],
    queryFn: () => dataSource.getLessons(Number(levelId)),
    enabled: !!levelId,
  });

  const lessonIndex = allLessons.findIndex(l => l.id === lessonId);

  // Navigation helpers
  const prevLesson = allLessons[lessonIndex - 1];
  const nextLesson = allLessons[lessonIndex + 1];

  // Load saved progress
  useEffect(() => {
    if (lesson && lessonProgress) {
      const progress = lessonProgress.find(lp => lp.lesson_id === lesson.id);
      if (progress) {
        // Load watched videos from progress
        if (progress.videos_watched) {
          try {
            const watched = JSON.parse(progress.videos_watched as string);
            setWatchedVideos(new Set(watched));
          } catch {
            // Ignore parse errors
          }
        }
        // Load apply response
        if (progress.apply_response) {
          setApplyResponse(progress.apply_response);
        }
        if (progress.apply_completed) {
          setApplyChecked(true);
        }
      }
    }
  }, [lesson, lessonProgress]);

  // Load orientation journal entry from database
  useEffect(() => {
    if (lesson?.useJournalEntry) {
      // Use prompt index 0 for the single orientation journal entry
      const savedEntry = getEntryText(0);
      setOrientationJournalText(savedEntry);
    }
  }, [lesson?.useJournalEntry, getEntryText]);

  // Set default build action type based on lesson's submission types
  useEffect(() => {
    if (lesson?.buildAction?.submissionTypes) {
      const types = lesson.buildAction.submissionTypes;
      // Set to first available type
      if (types.includes('text')) {
        setBuildActionType('text');
      } else if (types.includes('file')) {
        setBuildActionType('file');
      } else if (types.includes('voice')) {
        setBuildActionType('voice');
      }
    }
  }, [lesson?.buildAction?.submissionTypes]);

  // Journal handlers
  const handleOpenJournalPrompt = (promptIndex: number) => {
    setOpenJournalPrompt(promptIndex);
    setCurrentJournalText(getEntryText(promptIndex));
  };

  const handleSaveJournalEntry = () => {
    if (!lesson || openJournalPrompt === null) return;

    // Get the question text from the current prompt to use as title
    const question = lesson.journalPrompts?.prompts[openJournalPrompt]?.question;

    saveEntry({
      promptIndex: openJournalPrompt,
      entryText: currentJournalText,
      title: question,
    });

    setOpenJournalPrompt(null);
  };

  const handleCloseJournalPrompt = () => {
    setOpenJournalPrompt(null);
    setCurrentJournalText('');
  };

  if (lessonLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 mx-auto mb-4 text-gold animate-spin" />
          <h1 className="text-2xl font-bold mb-2">Loading Lesson...</h1>
        </div>
      </div>
    );
  }

  if (!level || !lesson) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
          <h1 className="text-2xl font-bold mb-2">Lesson Not Found</h1>
          <p className="text-muted-foreground mb-4">This lesson doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // Check completion status from database
  const lessonCompleted = isLessonCompleted(lesson.id);

  const completedCount = allLessons.filter(l => isLessonCompleted(l.id)).length;
  const progressPercent = allLessons.length > 0 ? (completedCount / allLessons.length) * 100 : 0;

  // Check if all videos are watched
  const allVideosWatched = lesson.videos.length === 0 || lesson.videos.every(v => watchedVideos.has(v.id));

  // Check if apply section is complete (data-driven)
  // If no applyPrompt, consider it automatically complete
  // Lessons with useJournalEntry flag use journal entry (saved to database), others use apply response + checkbox
  const applyComplete = !lesson.applyPrompt
    ? true
    : lesson.useJournalEntry
      ? hasJournalEntry(0)  // Check if journal entry exists in database (prompt index 0)
      : applyResponse.trim().length > 0 && applyChecked;

  // Check if build action is complete
  const buildActionComplete = !lesson.buildAction?.required
    ? true
    : buildActionSubmitted;

  // Can complete lesson?
  const canComplete = allVideosWatched && applyComplete && buildActionComplete && !lessonCompleted;

  const handleVideoInteraction = (videoId: string) => {
    // Mark as watched when user interacts with the video area
    setWatchedVideos(prev => new Set([...prev, videoId]));
  };

  const togglePanel = (videoId: string, type: 'text' | 'transcript') => {
    if (expandedPanel?.videoId === videoId && expandedPanel?.type === type) {
      setExpandedPanel(null);
    } else {
      setExpandedPanel({ videoId, type });
    }
  };

  const handleResourceClick = (resource: Resource) => {
    if (resource.url === '#coming-soon' || resource.url.includes('coming-soon')) {
      toast({
        title: "Coming Soon",
        description: "This resource is being finalized. If you need access now, contact support at info@bsovereigngroup.com",
      });
    } else {
      window.open(resource.url, '_blank');
    }
  };

  const toggleDictation = () => {
    const windowWithSpeech = window as WindowWithSpeechRecognition;

    if (!windowWithSpeech.webkitSpeechRecognition && !windowWithSpeech.SpeechRecognition) {
      toast({
        title: "Not Supported",
        description: "Speech recognition is not supported in your browser.",
        variant: "destructive",
      });
      return;
    }

    if (isDictating) {
      setIsDictating(false);
      return;
    }

    const SpeechRecognition = windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => setIsDictating(true);
    recognition.onend = () => setIsDictating(false);
    recognition.onerror = () => setIsDictating(false);

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setApplyResponse(prev => prev + transcript);
    };

    recognition.start();
  };

  const handlePostReflection = async () => {
    if (!applyResponse.trim() || !lesson || !level) return;
    
    setIsPostingReflection(true);
    try {
      await createThread.mutateAsync({
        type: 'lesson-reflection',
        content: applyResponse.trim(),
        level_id: level.id,
        task_context: lesson.applyPrompt,
        lesson_id: lesson.id,
        lesson_title: lesson.title,
        is_pinned: true,
      });
      setReflectionPosted(true);
      toast({
        title: "Reflection shared!",
        description: "Your reflection was posted to the Level Commons.",
      });
    } catch (error) {
      console.error('Failed to post reflection:', error);
      toast({
        title: "Error",
        description: "Failed to share reflection. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPostingReflection(false);
    }
  };

  const handleBuildActionSubmit = async () => {
    // Validate submission based on type
    if (buildActionType === 'text' && !buildActionText.trim()) return;

    // FILE AND VOICE UPLOADS ARE DISABLED FOR NOW
    if (buildActionType === 'file') {
      toast({
        title: "File uploads coming soon",
        description: "Please use the text submission option for now.",
        variant: "destructive",
      });
      return;
    }
    if (buildActionType === 'voice') {
      toast({
        title: "Voice recording coming soon",
        description: "Please use the text submission option for now.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmittingBuildAction(true);
    try {
      // TEXT-ONLY SUBMISSIONS: Use the new Canvas-style submission system
      if (buildActionType === 'text' && lesson && levelId) {
        // Create a unique task ID for this build action
        const taskId = `build-${lesson.id}`;

        await submitTask({
          taskId,
          levelId: Number(levelId),
          proofText: buildActionText,
        });

        setBuildActionSubmitted(true);

        toast({
          title: "Build Action Submitted!",
          description: "Your submission has been recorded and is pending review.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit build action. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingBuildAction(false);
    }
  };

  const handleCompleteLesson = async () => {
    if (!canComplete) return;
    
    setIsCompleting(true);
    try {
      await completeLesson({ lessonId: lesson.id, levelId: level.id });
      await checkLevelCompletion(level.id);
      
      toast({
        title: "Lesson completed!",
        description: `You earned 50 points.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark lesson as complete. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCompleting(false);
    }
  };

  // Show loading if user profile isn't loaded yet
  if (!userProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 mx-auto mb-4 text-gold animate-spin" />
          <h1 className="text-2xl font-bold mb-2">Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar
        user={userProfile}
        levels={[]}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content with sidebar offset */}
      <div className="lg:pl-72">
        <Header user={userProfile} onMenuClick={() => setSidebarOpen(true)} />

        {/* Lesson Header Bar */}
        <div className="sticky top-14 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="max-w-5xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard')}
                className="gap-1 sm:gap-2 px-2 sm:px-3"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Back to Guidebook</span>
              </Button>
              <div className="hidden md:block h-6 w-px bg-border" />
              <div className="hidden md:flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Phase {level?.id}:</span>
                <span className="font-medium">{level?.name}</span>
              </div>
            </div>

            {/* Progress indicator */}
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-xs sm:text-sm text-muted-foreground hidden sm:inline">
                {completedCount}/{allLessons.length} complete
              </span>
              <div className="w-16 sm:w-24 md:w-32">
                <Progress value={progressPercent} className="h-2" />
              </div>
            </div>
          </div>
        </div>

        <main className="max-w-5xl mx-auto" data-tutorial-id="lesson-container">
          <div className="px-4 sm:px-6 md:px-8 py-6 sm:py-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 sm:space-y-8"
            >
              {/* Title and Description */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs sm:text-sm font-semibold text-gold uppercase tracking-wide">
                    Lesson {lessonIndex + 1} of {allLessons.length}
                  </span>
                  {lessonCompleted && (
                    <span className="flex items-center gap-1 text-xs sm:text-sm text-gold">
                      <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4" />
                      Completed
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3">
                  {lesson.title}
                </h1>
                <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
                  {lesson.description}
                </p>
              </div>

              {/* Videos Section */}
              {lesson.videos.length > 0 && (
                <div className="space-y-4" data-tutorial-id="lesson-videos">
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-0">
                    <h2 className="text-lg sm:text-xl font-semibold">Videos</h2>
                    <span className="text-xs sm:text-sm text-muted-foreground">
                      {watchedVideos.size} of {lesson.videos.length} watched
                    </span>
                  </div>
                  <div className="space-y-4 sm:space-y-6">
                    {lesson.videos.map((video, i) => {
                      const isWatched = watchedVideos.has(video.id);
                      const youtubeId = getYouTubeId(video.url);
                      const cloudflareStream = getCloudflareStreamId(video.url);
                      const isTranscriptExpanded = expandedPanel?.videoId === video.id && expandedPanel?.type === 'transcript';

                      return (
                        <motion.div
                          key={video.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: i * 0.1 }}
                          className="rounded-lg border border-border bg-card overflow-hidden"
                        >
                          {/* Video Embed */}
                          <div
                            className="aspect-video w-full bg-black"
                            onClick={() => handleVideoInteraction(video.id)}
                          >
                            {youtubeId ? (
                              <iframe
                                src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                                title={video.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full h-full"
                              />
                            ) : cloudflareStream ? (
                              <iframe
                                src={`https://customer-${cloudflareStream.customerId}.cloudflarestream.com/${cloudflareStream.videoId}/iframe?poster=https%3A%2F%2Fcustomer-${cloudflareStream.customerId}.cloudflarestream.com%2F${cloudflareStream.videoId}%2Fthumbnails%2Fthumbnail.jpg%3Ftime%3D%26height%3D600`}
                                title={video.title}
                                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                                allowFullScreen
                                className="w-full h-full"
                                style={{ border: 'none' }}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                <p>Video unavailable</p>
                              </div>
                            )}
                          </div>

                          {/* Video Info & Controls */}
                          <div className="p-4 space-y-3 border-t border-border">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <p className="font-medium">{video.title}</p>
                                  {isWatched && (
                                    <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0" />
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {video.duration}
                                </p>
                              </div>
                            </div>

                            {/* Transcript Button */}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => togglePanel(video.id, 'transcript')}
                              className="w-full justify-start h-9"
                            >
                              <MessageSquare className="w-4 h-4 mr-2" />
                              {isTranscriptExpanded ? 'Hide transcript' : 'View transcript'}
                            </Button>

                            {/* Expandable Panel */}
                            <AnimatePresence>
                              {isTranscriptExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2, ease: "easeOut" }}
                                  className="overflow-hidden"
                                >
                                  <div className="p-4 rounded-md bg-muted/30 text-sm leading-relaxed whitespace-pre-wrap">
                                    {getTranscriptWithFallback(video.id, 'Transcript coming soon')}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Resources Section - Collapsible */}
              {lesson.resources.length > 0 && (
                <Collapsible
                  open={resourcesOpen}
                  onOpenChange={setResourcesOpen}
                  className="rounded-lg border border-border bg-card"
                  data-tutorial-id="lesson-resources"
                >
                  <CollapsibleTrigger asChild>
                    <button className="w-full p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-3">
                        <Download className="w-5 h-5 text-gold" />
                        <h2 className="text-lg sm:text-xl font-semibold">Resources </h2>
                        <span className="text-sm text-muted-foreground">
  ({lesson.resources.length} resources · Interactive Lesson Coming Soon)
</span>
                      </div>
                      <ChevronDown
                        className={cn(
                          "w-5 h-5 text-muted-foreground transition-transform duration-200",
                          resourcesOpen && "rotate-180"
                        )}
                      />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="px-4 pb-4 pt-2 space-y-4">
                      {lesson.resources.map((res) => {
                        const isComingSoon = res.url === '#coming-soon' || res.url.includes('coming-soon');
                        const isVideo = res.type === 'video';
                        const youtubeId = isVideo ? getYouTubeId(res.url) : null;

                        // Render video resources as full-width embeds
                        if (isVideo && youtubeId) {
                          return (
                            <div key={res.id} className="space-y-2">
                              <h3 className="font-medium text-sm">{res.title}</h3>
                              <div className="aspect-video w-full bg-black rounded-lg overflow-hidden">
                                <iframe
                                  src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                                  title={res.title}
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                  className="w-full h-full"
                                />
                              </div>
                            </div>
                          );
                        }

                        // Render non-video resources as clickable cards
                        return (
                          <div key={res.id} className="grid gap-3 sm:grid-cols-2">
                            <button
                              onClick={() => handleResourceClick(res)}
                              disabled={isComingSoon}
                              className={cn(
                                "group p-4 rounded-lg border border-border bg-background text-left transition-all",
                                isComingSoon
                                  ? "opacity-50 cursor-not-allowed"
                                  : "hover:border-foreground/20 hover:shadow-sm"
                              )}
                            >
                              <div className="flex items-start gap-3">
                                <div className="pt-0.5">
                                  {isComingSoon ? (
                                    <Clock className="w-4 h-4 text-muted-foreground" />
                                  ) : (
                                    <Download className="w-4 h-4 text-gold" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-medium text-sm line-clamp-1">
                                      {res.title}
                                    </h3>
                                    {!isComingSoon && (
                                      <ExternalLink className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground uppercase tracking-wide">
                                    {isComingSoon ? 'Coming soon' : res.type}
                                  </p>
                                </div>
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              )}

              {/* Content Grid - Objectives & Takeaways */}
              {(lesson.objectives || lesson.keyTakeaways) && (
                <div className={cn(
                  "grid gap-4 sm:gap-6",
                  lesson.objectives && lesson.keyTakeaways ? "lg:grid-cols-2" : "lg:grid-cols-1"
                )}>
                  {/* Objectives */}
                  {lesson.objectives && lesson.objectives.length > 0 && (
                    <div className="p-4 sm:p-6 rounded-lg bg-card border border-border" data-tutorial-id="lesson-objectives">
                      <h2 className="text-base sm:text-lg font-semibold mb-4">Learning Objectives</h2>
                      <ul className="space-y-3">
                        {lesson.objectives.map((obj, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm">
                            <span className="text-muted-foreground flex-shrink-0 font-medium">{i + 1}.</span>
                            <span className="text-foreground leading-relaxed">{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Key Takeaways */}
                  {lesson.keyTakeaways && lesson.keyTakeaways.length > 0 && (
                    <div className="p-4 sm:p-6 rounded-lg bg-card border border-border">
                      <h2 className="text-base sm:text-lg font-semibold mb-4">Key Takeaways</h2>
                      <ul className="space-y-3">
                        {lesson.keyTakeaways.map((take, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                            <span className="text-foreground leading-relaxed">{take}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Completion Checklist */}
              {lesson.completionChecklist && (
                <div className="p-4 sm:p-6 rounded-lg bg-card border border-border">
                  <h2 className="text-base sm:text-lg font-semibold mb-4">
                    {lesson.completionChecklist.heading || "Before Moving Forward"}
                  </h2>
                  <div className="space-y-2.5 mb-5">
                    {lesson.completionChecklist.items.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 text-sm">
                        <Check className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                        <span className="text-foreground leading-relaxed">{item}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-border">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                      {lesson.completionChecklist.readyWhenLabel || "You are ready when"}
                    </p>
                    <p className="text-sm text-foreground leading-relaxed">{lesson.completionChecklist.readyWhen}</p>
                  </div>
                </div>
              )}

              {/* Journal Entry Section */}
              {lesson.applyPrompt && lesson.useJournalEntry && (
                <div className="p-4 sm:p-6 rounded-lg bg-card border-l-4 border-l-purple-500 border-y border-r border-border hover:border-l-purple-600 transition-all duration-300" data-tutorial-id="lesson-activities">
                  <div className="mb-5">
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpen className="w-5 h-5 text-purple-500" />
                      <h2 className="text-base sm:text-lg font-semibold">Add This To Your Operator Journal</h2>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">
                      {lesson.applyPrompt}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <textarea
                      value={orientationJournalText}
                      onChange={(e) => setOrientationJournalText(e.target.value)}
                      placeholder="This entry becomes part of your living Builder Journal. It compounds across levels and can be reviewed, exported, or printed as your work evolves."
                      className="w-full p-4 rounded-md border border-input bg-background resize-none h-32 text-sm focus:outline-none focus:ring-2 focus:ring-gold transition-shadow"
                      disabled={lessonCompleted}
                    />

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!orientationJournalText.trim() || isSaving}
                      onClick={() => {
                        if (orientationJournalText.trim()) {
                          saveEntry({
                            promptIndex: 0,
                            entryText: orientationJournalText,
                            title: lesson.applyPrompt || 'Operator Journal Entry',
                          });
                        }
                      }}
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving
                        </>
                      ) : hasJournalEntry(0) ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Saved
                        </>
                      ) : (
                        <>
                          <BookOpen className="w-4 h-4 mr-2" />
                          Save to Operator Journal
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {/* Apply This Now Section */}
              {lesson.applyPrompt && !lesson.useJournalEntry && (
                <div className="p-4 sm:p-6 rounded-lg bg-card border-l-4 border-l-blue-500 border-y border-r border-border hover:border-l-blue-600 transition-all duration-300" data-tutorial-id="lesson-activities">
                  <div className="mb-5">
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="w-5 h-5 text-blue-500" />
                      <h2 className="text-base sm:text-lg font-semibold">Apply This Now</h2>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">
                      {lesson.applyPrompt}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="relative">
                      <textarea
                        value={applyResponse}
                        onChange={(e) => setApplyResponse(e.target.value)}
                        placeholder="Type your response here..."
                        className="w-full p-4 rounded-md border border-input bg-background resize-none h-32 text-sm focus:outline-none focus:ring-2 focus:ring-gold pr-12 transition-shadow"
                        disabled={lessonCompleted}
                      />
                      <button
                        onClick={toggleDictation}
                        className={cn(
                          "absolute right-3 top-3 p-2 rounded-md transition-colors",
                          isDictating
                            ? "bg-crimson text-white"
                            : "bg-muted hover:bg-muted/80 text-muted-foreground"
                        )}
                        title={isDictating ? "Stop dictation" : "Start dictation"}
                        disabled={lessonCompleted}
                      >
                        {isDictating ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <Checkbox
                        id="apply-checkbox"
                        checked={applyChecked}
                        onCheckedChange={(checked) => setApplyChecked(checked === true)}
                        disabled={lessonCompleted || reflectionPosted}
                      />
                      <label
                        htmlFor="apply-checkbox"
                        className="text-sm text-muted-foreground cursor-pointer select-none"
                      >
                        Mark as complete
                      </label>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-border">
                      <Button
                        onClick={handlePostReflection}
                        disabled={!applyResponse.trim() || reflectionPosted || isPostingReflection}
                        variant="ghost"
                        size="sm"
                      >
                        {isPostingReflection ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Sharing
                          </>
                        ) : reflectionPosted ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Shared
                          </>
                        ) : (
                          <>
                            <Users className="w-4 h-4 mr-2" />
                            Share to Commons
                          </>
                        )}
                      </Button>
                      <span className="text-xs text-muted-foreground">Optional</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Journal Prompts Section */}
              {lesson.journalPrompts && (
                <div className="p-4 sm:p-6 rounded-lg bg-card border-l-4 border-l-purple-500 border-y border-r border-border hover:border-l-purple-600 transition-all duration-300">
                  <div className="mb-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <PenLine className="w-5 h-5 text-purple-500" />
                        <h2 className="text-base sm:text-lg font-semibold">
                          {lesson.journalPrompts.title || "Journal Prompts - Optional"}
                        </h2>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowFullJournal(true)}
                      >
                        <BookOpen className="w-4 h-4 mr-2" />
                        View All
                      </Button>
                    </div>
                    {lesson.journalPrompts.introduction && (
                      <p className="text-sm text-muted-foreground">
                        {lesson.journalPrompts.introduction}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3">
                    {lesson.journalPrompts.prompts.map((prompt, index) => {
                      const hasEntry = hasJournalEntry(index);

                      return (
                        <div key={index} className="p-4 rounded-md bg-muted/30 border border-border">
                          <p className="font-medium text-sm mb-1">{prompt.question}</p>
                          {prompt.context && (
                            <p className="text-xs text-muted-foreground mb-3">{prompt.context}</p>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenJournalPrompt(index)}
                            className="h-8 -ml-2"
                          >
                            {hasEntry ? (
                              <>
                                <CheckCircle2 className="w-4 h-4 mr-2 text-gold" />
                                Edit Entry
                              </>
                            ) : (
                              <>
                                <BookOpen className="w-4 h-4 mr-2" />
                                Write Entry
                              </>
                            )}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Build Action Section */}
              {lesson.buildAction && (
                <div className="p-4 sm:p-6 rounded-lg bg-card border-l-4 border-l-[#b8860b] border-y border-r border-border hover:border-l-[#d4a942] transition-all duration-300">
                  <div className="mb-5">
                    <div className="flex items-center gap-2 mb-2">
                      <Wrench className="w-5 h-5 text-[#b8860b]" />
                      <h2 className="text-base sm:text-lg font-semibold">
                        {lesson.buildAction.title || "Build Action"}
                      </h2>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">
                      {lesson.buildAction.instructions}
                    </p>
                    {lesson.buildAction.required && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Required to complete this lesson
                      </p>
                    )}
                  </div>

                  <div className="space-y-3">
                    {/* Submission Type Selector */}
                    {lesson.buildAction.submissionTypes.length > 1 && (
                      <div className="flex gap-2">
                        {lesson.buildAction.submissionTypes.includes('text') && (
                          <Button
                            variant={buildActionType === 'text' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setBuildActionType('text')}
                          >
                            <FileText className="w-4 h-4 mr-2" />
                            Write
                          </Button>
                        )}
                        {lesson.buildAction.submissionTypes.includes('voice') && (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={true}
                            className="opacity-50"
                          >
                            <Mic className="w-4 h-4 mr-2" />
                            Record (Coming Soon)
                          </Button>
                        )}
                        {lesson.buildAction.submissionTypes.includes('file') && (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={true}
                            className="opacity-50"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Upload (Coming Soon)
                          </Button>
                        )}
                      </div>
                    )}

                    {/* Text Input */}
                    {buildActionType === 'text' && (
                      <textarea
                        value={buildActionText}
                        onChange={(e) => setBuildActionText(e.target.value)}
                        placeholder={lesson.buildAction.placeholder || "Type your response here..."}
                        className="w-full p-4 rounded-md border border-input bg-background resize-none h-32 text-sm focus:outline-none focus:ring-2 focus:ring-gold transition-shadow"
                      />
                    )}

                    {/* Voice Recording (disabled) */}
                    {buildActionType === 'voice' && (
                      <div className="p-8 rounded-md border border-dashed border-border bg-muted/30 text-center">
                        <Mic className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Voice recording coming soon</p>
                      </div>
                    )}

                    {/* File Upload (disabled) */}
                    {buildActionType === 'file' && (
                      <div className="p-8 rounded-md border border-dashed border-border bg-muted/30 text-center">
                        <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">File upload coming soon</p>
                      </div>
                    )}

                    {/* Submit Buttons */}
                    <div className="flex items-center gap-3">
                      <Button
                        onClick={handleBuildActionSubmit}
                        disabled={
                          (buildActionType === 'text' && !buildActionText.trim()) ||
                          buildActionType === 'file' ||
                          buildActionType === 'voice' ||
                          isSubmittingBuildAction
                        }
                        variant="outline"
                        size="sm"
                      >
                        {isSubmittingBuildAction ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Submitting
                          </>
                        ) : buildActionSubmitted ? (
                          <>
                            <Send className="w-4 h-4 mr-2" />
                            Submit Another
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4 mr-2" />
                            Submit
                          </>
                        )}
                      </Button>

                      {buildActionSubmitted && (
                        <Button
                          onClick={() => {
                            setBuildActionText('');
                            setBuildActionSubmitted(false);
                          }}
                          variant="ghost"
                          size="sm"
                        >
                          <AlertCircle className="w-4 h-4 mr-2" />
                          New Attempt
                        </Button>
                      )}

                      {buildActionSubmitted && (
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CheckCircle2 className="w-4 h-4 text-gold" />
                          Submission recorded
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Lesson Navigation - Prev/Next at bottom of content */}
              <div className="flex items-center justify-between pt-6 pb-20 sm:pb-24 border-t border-border">
                {prevLesson ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/lesson/${levelId}/${prevLesson.id}`)}
                    className="gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Previous Lesson</span>
                    <span className="sm:hidden">Previous</span>
                  </Button>
                ) : (
                  <div />
                )}

                {nextLesson ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/lesson/${levelId}/${nextLesson.id}`)}
                    className="gap-1"
                  >
                    <span className="hidden sm:inline">Next Lesson</span>
                    <span className="sm:hidden">Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <div />
                )}
              </div>
            </motion.div>
          </div>
        </main>

        {/* Sticky Completion Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="fixed bottom-0 left-0 right-0 lg:left-72 z-40 bg-background/95 backdrop-blur-sm border-t border-border"
        >
          <div className="max-w-5xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              <div className="flex-1 min-w-0 w-full sm:w-auto">
                {!canComplete && !lessonCompleted && (
                  <div className="flex flex-col gap-1">
                    <p className="text-xs sm:text-sm font-medium">Complete the following to finish:</p>
                    <div className="flex flex-wrap gap-1.5 sm:gap-2 text-xs text-muted-foreground">
                      {!allVideosWatched && lesson.videos.length > 0 && (
                        <span className="flex items-center gap-1">
                          <Circle className="w-3 h-3" />
                          Watch all videos
                        </span>
                      )}
                      {!applyComplete && lesson.applyPrompt && (
                        <span className="flex items-center gap-1">
                          <Circle className="w-3 h-3" />
                          {lesson.useJournalEntry ? 'Add journal entry' : 'Complete reflection'}
                        </span>
                      )}
                      {!buildActionComplete && lesson.buildAction?.required && (
                        <span className="flex items-center gap-1">
                          <Circle className="w-3 h-3" />
                          Submit build action
                        </span>
                      )}
                    </div>
                  </div>
                )}
                {lessonCompleted && (
                  <p className="text-xs sm:text-sm font-medium text-gold flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4" />
                    Lesson completed
                  </p>
                )}
              </div>

              <Button
                variant={lessonCompleted ? "outline" : "gold"}
                size="lg"
                onClick={handleCompleteLesson}
                disabled={!canComplete || isCompleting}
                className="flex-shrink-0 w-full sm:w-auto"
              >
                {isCompleting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Completing
                  </>
                ) : lessonCompleted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Completed
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Complete Lesson
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </div>

      {level && <ToniGuide currentLevel={level} user={userProfile} />}

      {/* Journal Prompt Entry Modal */}
      <Dialog open={openJournalPrompt !== null} onOpenChange={(open) => !open && handleCloseJournalPrompt()}>
        <DialogContent className="max-w-3xl max-h-[85vh] sm:max-h-[80vh] overflow-y-auto mx-4">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {lesson?.journalPrompts?.prompts[openJournalPrompt ?? 0]?.question}
            </DialogTitle>
            {lesson?.journalPrompts?.prompts[openJournalPrompt ?? 0]?.context && (
              <DialogDescription className="text-base">
                {lesson.journalPrompts.prompts[openJournalPrompt ?? 0].context}
              </DialogDescription>
            )}
          </DialogHeader>

          <div className="space-y-4">
            {lesson?.journalPrompts?.prompts[openJournalPrompt ?? 0]?.guidance && (
              <p className="text-sm text-muted-foreground italic">
                {lesson.journalPrompts.prompts[openJournalPrompt ?? 0].guidance}
              </p>
            )}

            <textarea
              value={currentJournalText}
              onChange={(e) => setCurrentJournalText(e.target.value)}
              placeholder="Write your reflection here..."
              className="w-full p-4 rounded-lg border border-input bg-background resize-none min-h-[300px] focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCloseJournalPrompt}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                handleSaveJournalEntry();
                handleCloseJournalPrompt();
              }}
              className="bg-purple-500 hover:bg-purple-600"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Save Entry
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Full Journal Modal */}
      <Dialog open={showFullJournal} onOpenChange={setShowFullJournal}>
        <DialogContent className="max-w-4xl max-h-[85vh] sm:max-h-[80vh] overflow-y-auto mx-4">
          <DialogHeader>
            <DialogTitle className="text-2xl">Your Journal Entries</DialogTitle>
            <DialogDescription>
              All saved reflections for {lesson?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {lesson?.journalPrompts?.prompts.map((prompt, index) => {
              const entry = getEntryText(index);

              return (
                <div key={index} className="p-5 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <h3 className="font-semibold text-base">Prompt {index + 1}: {prompt.question}</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowFullJournal(false);
                        handleOpenJournalPrompt(index);
                      }}
                      className="flex-shrink-0"
                    >
                      Edit
                    </Button>
                  </div>
                  {entry ? (
                    <p className="text-foreground whitespace-pre-wrap">{entry}</p>
                  ) : (
                    <p className="text-muted-foreground italic">No entry yet</p>
                  )}
                </div>
              );
            })}

            {Object.keys(entriesMap).length === 0 && (
              <div className="text-center py-8">
                <BookOpen className="w-16 h-16 mx-auto mb-3 text-muted-foreground/50" />
                <p className="text-muted-foreground">No journal entries yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Click "Open Journal" on any prompt to start writing
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button onClick={() => setShowFullJournal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tutorial Overlay - renders when tutorial is active */}
      {tutorialActive && (
        <TutorialOverlay
          step={tutorialSteps[currentStep]}
          currentStepNumber={currentStep + 1}
          totalSteps={totalSteps}
          onNext={nextStep}
          onSkip={skipTutorial}
          onClose={completeTutorial}
        />
      )}
    </div>
  );
}
