import { Comment } from '@/types/community';
import { MessageCircle, ThumbsUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CommentsPreviewProps {
  comments: Comment[];
  totalCount: number;
  maxPreview?: number;
}

export function CommentsPreview({ comments, totalCount, maxPreview = 2 }: CommentsPreviewProps) {
  const topComments = comments
    .filter(c => c.isTopComment)
    .slice(0, maxPreview);
  
  const displayComments = topComments.length > 0 
    ? topComments 
    : comments.slice(0, maxPreview);

  return (
    <div className="space-y-2 md:space-y-3">
      {/* Comment count */}
      <div className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-xs text-muted-foreground">
        <MessageCircle className="w-3 h-3 md:w-3.5 md:h-3.5" />
        <span>{totalCount} {totalCount === 1 ? 'comment' : 'comments'}</span>
      </div>

      {/* Top comments preview */}
      {displayComments.length > 0 && (
        <div className="space-y-1.5 md:space-y-2">
          {displayComments.map((comment) => (
            <div 
              key={comment.id}
              className={cn(
                "p-2 md:p-3 rounded-lg bg-muted/30 border border-border/50",
                comment.isTopComment && "border-l-2 border-l-gold/50"
              )}
            >
              <div className="flex items-center gap-1.5 md:gap-2 mb-0.5 md:mb-1">
                <span className="text-[10px] md:text-xs font-medium">{comment.authorName}</span>
                {comment.isTopComment && (
                  <span className="px-1 md:px-1.5 py-0.5 rounded bg-gold/10 text-gold text-[9px] md:text-[10px] font-medium">
                    Top
                  </span>
                )}
                {comment.likes > 0 && (
                  <span className="flex items-center gap-0.5 md:gap-1 text-[9px] md:text-[10px] text-muted-foreground">
                    <ThumbsUp className="w-2 h-2 md:w-2.5 md:h-2.5" />
                    {comment.likes}
                  </span>
                )}
              </div>
              <p className="text-[10px] md:text-xs text-muted-foreground line-clamp-2">
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* View all link */}
      {totalCount > displayComments.length && (
        <button className="text-[10px] md:text-xs text-gold hover:text-gold/80 font-medium">
          View all {totalCount} comments
        </button>
      )}
    </div>
  );
}
