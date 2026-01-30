import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

// Types for level feedback
export interface LevelFeedbackComment {
  id: string;
  thread_id: string;
  author_id: string;
  content: string;
  likes_count: number;
  is_top_comment: boolean;
  created_at: string;
  updated_at: string;
  author?: {
    full_name: string | null;
    avatar_url: string | null;
    current_level: number | null;
  };
}

export interface LevelFeedbackThread {
  id: string;
  author_id: string;
  type: string;
  title: string | null;
  content: string;
  level_id: number | null;
  is_pinned: boolean;
  comments_count: number;
  reactions_count: number;
  created_at: string;
  updated_at: string;
  author?: {
    full_name: string | null;
    avatar_url: string | null;
    current_level: number | null;
  };
}

/**
 * Hook to fetch the level feedback thread for a specific level
 * Returns the thread and its metadata (comment count, etc.)
 */
export function useLevelFeedbackThread(levelId: number) {
  return useQuery({
    queryKey: ['level-feedback-thread', levelId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('community_threads')
        .select(`
          *,
          author:profiles!community_threads_author_id_fkey(full_name, avatar_url, current_level)
        `)
        .eq('level_id', levelId)
        .eq('type', 'level-feedback')
        .single();

      if (error) {
        // If no thread exists, return null instead of throwing
        if (error.code === 'PGRST116') {
          return null;
        }
        throw error;
      }

      return data as LevelFeedbackThread;
    },
    enabled: !!levelId,
  });
}

/**
 * Hook to fetch comments for a level feedback thread
 * Returns comments with author info, sorted by creation date
 */
export function useLevelFeedbackComments(threadId: string | undefined) {
  return useQuery({
    queryKey: ['level-feedback-comments', threadId],
    queryFn: async () => {
      if (!threadId) return [];

      const { data, error } = await supabase
        .from('thread_comments')
        .select(`
          *,
          author:profiles!thread_comments_author_id_fkey(full_name, avatar_url, current_level)
        `)
        .eq('thread_id', threadId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      return (data || []) as LevelFeedbackComment[];
    },
    enabled: !!threadId,
  });
}

/**
 * Hook to post a comment on a level feedback thread
 * Simplified - no thread types, no parent comments
 */
export function usePostLevelFeedbackComment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      threadId,
      content,
    }: {
      threadId: string;
      content: string;
    }) => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('thread_comments')
        .insert({
          thread_id: threadId,
          author_id: user.id,
          content: content.trim(),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      // Invalidate both comments and thread (to update comment count)
      queryClient.invalidateQueries({
        queryKey: ['level-feedback-comments', variables.threadId]
      });
      queryClient.invalidateQueries({
        queryKey: ['level-feedback-thread']
      });
      toast.success('Feedback posted!');
    },
    onError: (error) => {
      toast.error('Failed to post feedback: ' + error.message);
    },
  });
}
