import { useState } from 'react';
import { CommunityComment, useThreadComments } from '@/hooks/useCommunity';
import { CommentItem } from './CommentItem';
import { ReplyInput } from './ReplyInput';
import { MessageCircle, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

interface CommentsSectionProps {
  threadId: string;
  commentsCount: number;
  currentUserId?: string;
}

// Check if string is a valid UUID (database threads have UUIDs, mock threads have IDs like "t1")
const isValidUUID = (id: string) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

export function CommentsSection({ threadId, commentsCount, currentUserId }: CommentsSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isDbThread = isValidUUID(threadId);
  
  // Only query if expanded AND it's a real database thread (not mock data)
  const { data: comments, isLoading } = useThreadComments(
    isExpanded && isDbThread ? threadId : ''
  );

  // Organize comments into parent/child structure
  const organizeComments = (allComments: CommunityComment[]) => {
    const topLevel: CommunityComment[] = [];
    const repliesMap: Record<string, CommunityComment[]> = {};

    allComments.forEach((comment) => {
      if (comment.parent_comment_id) {
        if (!repliesMap[comment.parent_comment_id]) {
          repliesMap[comment.parent_comment_id] = [];
        }
        repliesMap[comment.parent_comment_id].push(comment);
      } else {
        topLevel.push(comment);
      }
    });

    return { topLevel, repliesMap };
  };

  const { topLevel, repliesMap } = organizeComments(comments || []);

  return (
    <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-border">
      {/* Toggle button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-xs text-muted-foreground hover:text-foreground transition-colors w-full"
      >
        <MessageCircle className="w-3 h-3 md:w-3.5 md:h-3.5" />
        <span>
          {commentsCount} {commentsCount === 1 ? 'reply' : 'replies'}
        </span>
        {isExpanded ? (
          <ChevronUp className="w-3 h-3 ml-auto" />
        ) : (
          <ChevronDown className="w-3 h-3 ml-auto" />
        )}
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="mt-3 space-y-3">
          {/* Show mock data notice for non-DB threads */}
          {!isDbThread && (
            <p className="text-center text-[10px] md:text-xs text-muted-foreground py-2 bg-muted/30 rounded-lg">
              Replies available for new posts only
            </p>
          )}

          {/* Reply input - only for DB threads */}
          {isDbThread && (
            <ReplyInput threadId={threadId} placeholder="Add a reply..." />
          )}

          {/* Loading state */}
          {isDbThread && isLoading && (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            </div>
          )}

          {/* Comments list */}
          {isDbThread && !isLoading && topLevel.length > 0 && (
            <div className="space-y-2">
              {topLevel.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  threadId={threadId}
                  currentUserId={currentUserId}
                  replies={repliesMap[comment.id] || []}
                />
              ))}
            </div>
          )}

          {/* Empty state */}
          {isDbThread && !isLoading && topLevel.length === 0 && (
            <p className="text-center text-[10px] md:text-xs text-muted-foreground py-2">
              No replies yet. Be the first to respond!
            </p>
          )}
        </div>
      )}
    </div>
  );
}
