import { useState } from 'react';
import { Thread } from '@/types/community';
import { ThreadCard } from './ThreadCard';
import { Pin, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PinnedSectionProps {
  threads: Thread[];
  currentUserId: string;
  defaultVisible?: number;
  showLevelBadge?: boolean;
}

export function PinnedSection({ 
  threads, 
  currentUserId, 
  defaultVisible = 2,
  showLevelBadge = false 
}: PinnedSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const pinnedThreads = threads.filter(t => t.isPinned);
  
  if (pinnedThreads.length === 0) return null;

  const visibleThreads = isExpanded 
    ? pinnedThreads 
    : pinnedThreads.slice(0, defaultVisible);
  
  const hasMore = pinnedThreads.length > defaultVisible;

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Section header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 md:gap-2 min-w-0">
          <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0">
            <Pin className="w-3.5 h-3.5 md:w-4 md:h-4 text-gold" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-xs md:text-sm truncate">Pinned</h3>
            <p className="text-[10px] md:text-xs text-muted-foreground">{pinnedThreads.length} important {pinnedThreads.length === 1 ? 'post' : 'posts'}</p>
          </div>
        </div>

        {hasMore && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[10px] md:text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 flex-shrink-0 whitespace-nowrap"
          >
            {isExpanded ? (
              <>
                <span className="hidden xs:inline">Show less</span>
                <ChevronUp className="w-3 h-3" />
              </>
            ) : (
              <>
                <span className="hidden xs:inline">Show all</span>
                <span className="xs:hidden">+{pinnedThreads.length - defaultVisible}</span>
                <ChevronDown className="w-3 h-3" />
              </>
            )}
          </button>
        )}
      </div>

      {/* Pinned threads */}
      <div className="space-y-3 md:space-y-4">
        {visibleThreads.map((thread) => (
          <ThreadCard
            key={thread.id}
            thread={thread}
            currentUserId={currentUserId}
            showLevelBadge={showLevelBadge}
          />
        ))}
      </div>
    </div>
  );
}
