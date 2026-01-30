import { useState } from 'react';
import { Thread, ContributionType } from '@/types/community';
import { CommunityThread } from '@/hooks/useCommunity';
import { CONTRIBUTION_TYPES } from '@/data/community';
import { cn } from '@/lib/utils';
import { Pin, ChevronDown, ChevronUp, Megaphone, BookOpen } from 'lucide-react';
import { CommentsSection } from './CommentsSection';
import { formatDistanceToNow } from 'date-fns';

interface ThreadCardProps {
  thread: Thread | CommunityThread;
  currentUserId: string;
  showLevelBadge?: boolean;
}

export function ThreadCard({ thread, currentUserId, showLevelBadge = false }: ThreadCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Support both mock Thread and DB CommunityThread
  const isDbThread = 'author_id' in thread;
  const authorId = isDbThread ? thread.author_id : thread.authorId;
  const authorName = isDbThread ? (thread.author?.full_name || 'Anonymous') : thread.authorName;
  const isPinned = isDbThread ? thread.is_pinned : thread.isPinned;
  const levelId = isDbThread ? thread.level_id : thread.levelId;
  const taskContext = isDbThread ? thread.task_context : thread.taskContext;
  const commentsCount = isDbThread ? (thread.comments_count || 0) : thread.commentsCount;
  const timestamp = isDbThread ? new Date(thread.created_at) : thread.timestamp;
  const threadId = thread.id;
  
  // Lesson context for reflections
  const lessonId = isDbThread ? thread.lesson_id : thread.lessonId;
  const lessonTitle = isDbThread ? thread.lesson_title : thread.lessonTitle;
  const isReflection = thread.type === 'lesson-reflection';
  
  const isAnnouncement = thread.type === 'announcement';
  const typeConfig = !isAnnouncement 
    ? CONTRIBUTION_TYPES.find(t => t.id === thread.type as ContributionType) 
    : null;
  
  const initials = authorName.split(' ').map(n => n[0]).join('');
  const isCurrentUser = authorId === currentUserId;
  const authorRole = isDbThread ? 'member' : thread.authorRole;
  
  const formatTime = (date: Date) => {
    return formatDistanceToNow(date, { addSuffix: true });
  };

  return (
    <div 
      className={cn(
        "p-3 md:p-5 rounded-xl glass-card-solid transition-all duration-200",
        isPinned && "border-l-4 border-l-gold shadow-[0_0_20px_-5px_hsl(var(--gold)/0.2)]",
        !isPinned && "border border-border"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 md:gap-3 mb-2 md:mb-3">
        <div className="flex items-start gap-2 md:gap-3 flex-1 min-w-0">
          {/* Avatar */}
          <div className={cn(
            "w-9 h-9 md:w-11 md:h-11 rounded-lg md:rounded-xl flex items-center justify-center text-xs md:text-sm font-bold flex-shrink-0",
            isAnnouncement 
              ? "gradient-gold text-white" 
              : isCurrentUser 
                ? "gradient-gold text-white" 
                : "bg-muted text-muted-foreground"
          )}>
            {isAnnouncement ? <Megaphone className="w-4 h-4 md:w-5 md:h-5" /> : initials}
          </div>
          
          {/* Author Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 md:gap-2 flex-wrap">
              <p className="font-semibold text-xs md:text-sm">{authorName}</p>
              {authorRole === 'admin' && (
                <span className="px-1.5 md:px-2 py-0.5 rounded bg-gold/20 text-gold text-[9px] md:text-[10px] font-medium uppercase tracking-wide">
                  Admin
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-xs text-muted-foreground">
              {showLevelBadge && levelId && (
                <>
                  <span>Phase {levelId}</span>
                  <span>•</span>
                </>
              )}
              <span>{formatTime(timestamp)}</span>
            </div>
          </div>
        </div>

        {/* Right side badges - simplified on mobile */}
        <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
          {isPinned && (
            <div className="flex items-center gap-1 px-1.5 md:px-2 py-0.5 md:py-1 rounded-lg bg-gold/10 text-gold text-[10px] md:text-xs font-medium">
              <Pin className="w-2.5 h-2.5 md:w-3 md:h-3" />
              <span className="hidden md:inline">Pinned</span>
            </div>
          )}
          {typeConfig && (
            <div className={cn(
              "px-2 md:px-2.5 py-0.5 md:py-1 rounded-lg text-[10px] md:text-xs font-medium flex items-center gap-1 md:gap-1.5",
              typeConfig.bg, typeConfig.color
            )}>
              <typeConfig.icon className="w-2.5 h-2.5 md:w-3 md:h-3" />
              <span className="hidden sm:inline">{typeConfig.label}</span>
            </div>
          )}
        </div>
      </div>

      {/* Title (for announcements) */}
      {thread.title && (
        <h3 className="font-serif text-base md:text-lg font-semibold mb-1.5 md:mb-2">{thread.title}</h3>
      )}

      {/* Lesson Badge (for reflections) */}
      {isReflection && lessonId && lessonTitle && (
        <div className="mb-2 md:mb-3 px-2 md:px-3 py-1.5 md:py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <div className="flex items-center gap-1.5 text-emerald-600">
            <BookOpen className="w-3 h-3 md:w-3.5 md:h-3.5" />
            <span className="text-[10px] md:text-xs font-medium">
              Lesson {lessonId}: {lessonTitle}
            </span>
          </div>
        </div>
      )}

      {/* Task Context */}
      {taskContext && (
        <div className="mb-2 md:mb-3 px-2 md:px-3 py-1.5 md:py-2 rounded-lg bg-muted/50 border border-border">
          <span className="text-[10px] md:text-xs text-muted-foreground">
            {isReflection ? 'Prompt: ' : 'Related to: '}
          </span>
          <span className="text-[10px] md:text-xs font-medium">{taskContext}</span>
        </div>
      )}

      {/* Content */}
      <p className={cn(
        "text-xs md:text-sm leading-relaxed",
        !isExpanded && thread.content.length > 150 && "line-clamp-2 md:line-clamp-3"
      )}>
        {thread.content}
      </p>
      
      {thread.content.length > 150 && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-1.5 md:mt-2 text-[10px] md:text-xs text-gold hover:text-gold/80 flex items-center gap-1"
        >
          {isExpanded ? (
            <>Show less <ChevronUp className="w-2.5 h-2.5 md:w-3 md:h-3" /></>
          ) : (
            <>Read more <ChevronDown className="w-2.5 h-2.5 md:w-3 md:h-3" /></>
          )}
        </button>
      )}

      {/* Comments Section - Interactive replies */}
      <CommentsSection 
        threadId={threadId}
        commentsCount={commentsCount}
        currentUserId={currentUserId}
      />
    </div>
  );
}
