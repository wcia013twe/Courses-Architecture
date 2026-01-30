import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export type ThreadType = 'announcement' | 'request-help' | 'share-win' | 'offer-tip' | 'reality-check' | 'progress-update' | 'lesson-reflection' | 'level-feedback';

export interface CommunityComment {
  id: string;
  thread_id: string;
  author_id: string;
  parent_comment_id: string | null;
  content: string;
  likes_count: number;
  is_top_comment: boolean;
  created_at: string;
  author?: {
    full_name: string | null;
    avatar_url: string | null;
    current_level: number | null;
  };
  has_liked?: boolean;
}

export interface CommunityThread {
  id: string;
  author_id: string;
  type: ThreadType;
  title: string | null;
  content: string;
  is_pinned: boolean;
  level_id: number | null;
  task_context: string | null;
  helpful_count: number;
  created_at: string;
  lesson_id?: string | null;
  lesson_title?: string | null;
  author?: {
    full_name: string | null;
    avatar_url: string | null;
    current_level: number | null;
  };
  comments_count?: number;
  comments?: CommunityComment[];
}

// Fetch threads with author info and comment counts
export function useThreads(levelId?: number | null, type?: ThreadType | 'all') {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['community-threads', levelId, type],
    queryFn: async () => {
      let query = supabase
        .from('community_threads')
        .select(`
          *,
          author:profiles!community_threads_author_id_fkey(full_name, avatar_url, current_level)
        `)
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false });

      if (levelId) {
        query = query.eq('level_id', levelId);
      }

      if (type && type !== 'all') {
        query = query.eq('type', type);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Get comment counts for each thread
      const threadsWithCounts = await Promise.all(
        (data || []).map(async (thread) => {
          const { count } = await supabase
            .from('community_comments')
            .select('*', { count: 'exact', head: true })
            .eq('thread_id', thread.id);

          return {
            ...thread,
            comments_count: count || 0,
          };
        })
      );

      return threadsWithCounts as CommunityThread[];
    },
    enabled: !!user,
  });
}

// Fetch comments for a thread
export function useThreadComments(threadId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['community-comments', threadId],
    queryFn: async () => {
      const { data: comments, error } = await supabase
        .from('community_comments')
        .select(`
          *,
          author:profiles!community_comments_author_id_fkey(full_name, avatar_url, current_level)
        `)
        .eq('thread_id', threadId)
        .order('is_top_comment', { ascending: false })
        .order('likes_count', { ascending: false })
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Check if current user has liked each comment
      if (user) {
        const { data: likes } = await supabase
          .from('community_comment_likes')
          .select('comment_id')
          .eq('user_id', user.id);

        const likedCommentIds = new Set((likes || []).map((l) => l.comment_id));

        return (comments || []).map((comment) => ({
          ...comment,
          has_liked: likedCommentIds.has(comment.id),
        })) as CommunityComment[];
      }

      return comments as CommunityComment[];
    },
    enabled: !!threadId && !!user,
  });
}

// Create a new thread
export function useCreateThread() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (thread: {
      type: ThreadType;
      title?: string;
      content: string;
      level_id?: number;
      task_context?: string;
      lesson_id?: string;
      lesson_title?: string;
      is_pinned?: boolean;
    }) => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('community_threads')
        .insert({
          author_id: user.id,
          type: thread.type,
          title: thread.title || null,
          content: thread.content,
          level_id: thread.level_id || null,
          task_context: thread.task_context || null,
          lesson_id: thread.lesson_id || null,
          lesson_title: thread.lesson_title || null,
          is_pinned: thread.is_pinned || false,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-threads'] });
      toast.success('Post shared successfully!');
    },
    onError: (error) => {
      toast.error('Failed to share post: ' + error.message);
    },
  });
}

// Create a new comment
export function useCreateComment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      threadId,
      content,
      parentCommentId,
    }: {
      threadId: string;
      content: string;
      parentCommentId?: string;
    }) => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('community_comments')
        .insert({
          thread_id: threadId,
          author_id: user.id,
          content,
          parent_comment_id: parentCommentId || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['community-comments', variables.threadId] });
      queryClient.invalidateQueries({ queryKey: ['community-threads'] });
      toast.success('Reply posted!');
    },
    onError: (error) => {
      toast.error('Failed to post reply: ' + error.message);
    },
  });
}

// Like/unlike a comment
export function useToggleCommentLike() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      commentId,
      threadId,
      isLiked,
    }: {
      commentId: string;
      threadId: string;
      isLiked: boolean;
    }) => {
      if (!user) throw new Error('Not authenticated');

      if (isLiked) {
        // Unlike - delete the like
        const { error } = await supabase
          .from('community_comment_likes')
          .delete()
          .eq('comment_id', commentId)
          .eq('user_id', user.id);

        if (error) throw error;
      } else {
        // Like - insert the like
        const { error } = await supabase
          .from('community_comment_likes')
          .insert({
            comment_id: commentId,
            user_id: user.id,
          });

        if (error) throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['community-comments', variables.threadId] });
    },
  });
}
