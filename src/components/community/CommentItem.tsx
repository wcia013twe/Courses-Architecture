import { useState } from 'react';
import { CommunityComment, useToggleCommentLike } from '@/hooks/useCommunity';
import { ThumbsUp, Reply, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ReplyInput } from './ReplyInput';

interface CommentItemProps {
  comment: CommunityComment;
  threadId: string;
  currentUserId?: string;
  replies?: CommunityComment[];
  depth?: number;
}

export function CommentItem({ 
  comment, 
  threadId, 
  currentUserId,
  replies = [],
  depth = 0
}: CommentItemProps) {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [showReplies, setShowReplies] = useState(true);
  const { mutate: toggleLike, isPending: isLiking } = useToggleCommentLike();

  const initials = (comment.author?.full_name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const isCurrentUser = comment.author_id === currentUserId;
  const hasReplies = replies.length > 0;

  const handleLike = () => {
    if (isLiking) return;
    toggleLike({
      commentId: comment.id,
      threadId,
      isLiked: comment.has_liked || false,
    });
  };

  return (
    <div className={cn(
      "relative",
      depth > 0 && "ml-4 md:ml-6 pl-3 md:pl-4 border-l-2 border-border/50"
    )}>
      <div className={cn(
        "p-2 md:p-3 rounded-lg",
        comment.is_top_comment && "bg-gold/5 border border-gold/20",
        !comment.is_top_comment && "bg-muted/30"
      )}>
        {/* Header */}
        <div className="flex items-center gap-1.5 md:gap-2 mb-1">
          {/* Avatar */}
          <div className={cn(
            "w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center text-[9px] md:text-[10px] font-bold flex-shrink-0",
            isCurrentUser ? "bg-gold/20 text-gold" : "bg-muted text-muted-foreground"
          )}>
            {comment.author?.avatar_url ? (
              <img 
                src={comment.author.avatar_url} 
                alt="" 
                className="w-full h-full rounded-full object-cover" 
              />
            ) : (
              initials
            )}
          </div>

          <span className="text-[10px] md:text-xs font-medium truncate">
            {comment.author?.full_name || 'Anonymous'}
          </span>

          {comment.is_top_comment && (
            <span className="px-1 md:px-1.5 py-0.5 rounded bg-gold/10 text-gold text-[8px] md:text-[9px] font-medium">
              Top
            </span>
          )}

          <span className="text-[9px] md:text-[10px] text-muted-foreground">
            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
          </span>
        </div>

        {/* Content */}
        <p className="text-[10px] md:text-xs text-foreground leading-relaxed">
          {comment.content}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-2 md:gap-3 mt-2">
          <button
            onClick={handleLike}
            disabled={isLiking}
            className={cn(
              "flex items-center gap-1 text-[9px] md:text-[10px] transition-colors",
              comment.has_liked 
                ? "text-gold" 
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <ThumbsUp className={cn(
              "w-3 h-3",
              comment.has_liked && "fill-current"
            )} />
            {comment.likes_count > 0 && <span>{comment.likes_count}</span>}
          </button>

          <button
            onClick={() => setShowReplyInput(!showReplyInput)}
            className="flex items-center gap-1 text-[9px] md:text-[10px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <Reply className="w-3 h-3" />
            <span>Reply</span>
          </button>

          {hasReplies && (
            <button
              onClick={() => setShowReplies(!showReplies)}
              className="flex items-center gap-1 text-[9px] md:text-[10px] text-muted-foreground hover:text-foreground transition-colors"
            >
              {showReplies ? (
                <>
                  <ChevronUp className="w-3 h-3" />
                  <span>Hide {replies.length}</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3 h-3" />
                  <span>Show {replies.length}</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Reply Input */}
        {showReplyInput && (
          <ReplyInput
            threadId={threadId}
            parentCommentId={comment.id}
            placeholder={`Reply to ${comment.author?.full_name || 'this comment'}...`}
            onSuccess={() => setShowReplyInput(false)}
            compact
          />
        )}
      </div>

      {/* Nested Replies */}
      {showReplies && hasReplies && (
        <div className="mt-2 space-y-2">
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              threadId={threadId}
              currentUserId={currentUserId}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
