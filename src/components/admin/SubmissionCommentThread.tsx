/**
 * SubmissionCommentThread Component
 *
 * Displays comment thread for a task submission
 * Used by both admins (with reply ability) and students (read-only)
 */

import { useEffect, useRef } from 'react';
import { useSubmissionComments } from '@/hooks/useSubmissionComments';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, MessageCircle } from 'lucide-react';

interface SubmissionCommentThreadProps {
  submissionId: string;
  readOnly?: boolean;
}

export function SubmissionCommentThread({
  submissionId,
  readOnly = false,
}: SubmissionCommentThreadProps) {
  const { data: comments, isLoading } = useSubmissionComments(submissionId);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to newest comment
  useEffect(() => {
    if (comments && comments.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comments]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!comments || comments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
        <MessageCircle className="w-8 h-8 mb-2 opacity-50" />
        <p className="text-sm">No comments yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <div
          key={comment.id}
          className="flex gap-3 p-3 bg-muted/50 rounded-lg border"
        >
          <Avatar className="h-8 w-8 flex-shrink-0">
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              {comment.admin_name?.substring(0, 2).toUpperCase() || 'AD'}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-medium text-sm">{comment.admin_name}</span>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
              </span>
            </div>

            <p className="text-sm text-foreground whitespace-pre-wrap break-words">
              {comment.comment_text}
            </p>

            {comment.updated_at !== comment.created_at && (
              <span className="text-xs text-muted-foreground italic mt-1 block">
                (edited)
              </span>
            )}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
