import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import {
  useLevelFeedbackThread,
  useLevelFeedbackComments,
  usePostLevelFeedbackComment,
} from '@/hooks/useLevelFeedback';

interface LevelFeedbackSectionProps {
  levelId: number;
  levelName: string;
}

export function LevelFeedbackSection({ levelId, levelName }: LevelFeedbackSectionProps) {
  const { user } = useAuth();
  const [content, setContent] = useState('');

  const { data: thread, isLoading: threadLoading } = useLevelFeedbackThread(levelId);
  const { data: comments = [], isLoading: commentsLoading } = useLevelFeedbackComments(thread?.id);
  const { mutate: postComment, isPending: isPosting } = usePostLevelFeedbackComment();

  const handleSubmit = () => {
    if (!content.trim() || !thread?.id) return;

    postComment(
      {
        threadId: thread.id,
        content: content.trim(),
      },
      {
        onSuccess: () => {
          setContent('');
        },
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  if (threadLoading) {
    return (
      <div className="mt-8 pt-8 border-t">
        <div className="animate-pulse">
          <div className="h-6 bg-muted rounded w-48 mb-4"></div>
          <div className="h-20 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (!thread) {
    return null; // Thread not found - graceful degradation
  }

  return (
    <div className="mt-8 pt-8 border-t">
      {/* Section Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0">
          <MessageSquare className="w-5 h-5 text-gold" />
        </div>
        <div className="flex-1">
          <h3 className="font-serif text-xl font-bold mb-1">Level Feedback</h3>
          <p className="text-sm text-muted-foreground">
            Share your experience with {levelName}. What worked well? What could be improved?
          </p>
        </div>
      </div>

      {/* Comment Input */}
      {user ? (
        <div className="mb-6">
          <div className="flex items-end gap-2">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Share your thoughts on this level..."
              disabled={isPosting}
              className="flex-1 p-3 rounded-lg border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-gold min-h-[80px]"
            />
            <Button
              variant="gold"
              size="sm"
              onClick={handleSubmit}
              disabled={!content.trim() || isPosting}
              className="h-10 w-10 p-0 flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="mb-6 p-4 rounded-lg bg-muted/30 text-center">
          <p className="text-sm text-muted-foreground">
            Sign in to share your feedback on this level
          </p>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-3">
        {commentsLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse p-4 rounded-lg bg-muted/30">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-muted"></div>
                  <div className="h-4 bg-muted rounded w-32"></div>
                </div>
                <div className="h-4 bg-muted rounded w-full mb-2"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">
              No feedback yet. Be the first to share your thoughts.
            </p>
          </div>
        ) : (
          comments.map((comment) => {
            const initials = (comment.author?.full_name || 'U')
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase();

            const isCurrentUser = comment.author_id === user?.id;

            return (
              <div
                key={comment.id}
                className="p-4 rounded-lg bg-muted/30 hover:bg-muted/40 transition-colors"
              >
                {/* Comment Header */}
                <div className="flex items-center gap-2 mb-2">
                  {/* Avatar */}
                  <div
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',
                      isCurrentUser ? 'bg-gold/20 text-gold' : 'bg-muted text-muted-foreground'
                    )}
                  >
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

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-medium truncate">
                        {comment.author?.full_name || 'Anonymous'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(comment.created_at), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Comment Content */}
                <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            );
          })
        )}
      </div>

      {/* Comment Count */}
      {comments.length > 0 && (
        <div className="mt-4 text-center">
          <p className="text-xs text-muted-foreground">
            {comments.length} {comments.length === 1 ? 'response' : 'responses'}
          </p>
        </div>
      )}
    </div>
  );
}
