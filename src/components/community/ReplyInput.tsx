import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';
import { useCreateComment } from '@/hooks/useCommunity';
import { cn } from '@/lib/utils';

interface ReplyInputProps {
  threadId: string;
  parentCommentId?: string;
  placeholder?: string;
  onSuccess?: () => void;
  compact?: boolean;
}

export function ReplyInput({ 
  threadId, 
  parentCommentId, 
  placeholder = "Write a reply...",
  onSuccess,
  compact = false
}: ReplyInputProps) {
  const [content, setContent] = useState('');
  const { mutate: createComment, isPending } = useCreateComment();

  const handleSubmit = () => {
    if (!content.trim()) return;

    createComment(
      {
        threadId,
        content: content.trim(),
        parentCommentId,
      },
      {
        onSuccess: () => {
          setContent('');
          onSuccess?.();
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

  return (
    <div className={cn(
      "flex items-end gap-2",
      compact ? "mt-2" : "mt-3"
    )}>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={isPending}
        className={cn(
          "flex-1 p-2 rounded-lg border border-input bg-background text-xs md:text-sm resize-none focus:outline-none focus:ring-2 focus:ring-gold",
          compact ? "h-10 min-h-[40px]" : "h-16 min-h-[64px]"
        )}
      />
      <Button
        variant="gold"
        size="sm"
        onClick={handleSubmit}
        disabled={!content.trim() || isPending}
        className="h-8 w-8 md:h-9 md:w-9 p-0 flex-shrink-0"
      >
        <Send className="w-3.5 h-3.5 md:w-4 md:h-4" />
      </Button>
    </div>
  );
}
