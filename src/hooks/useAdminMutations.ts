/**
 * useAdminMutations Hook
 *
 * Provides mutation methods for admin actions:
 * - Add comment
 * - Approve submission (awards points)
 * - Request revision
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/adminService';
import { useToast } from '@/hooks/use-toast';

export function useAdminMutations() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const addComment = useMutation({
    mutationFn: async ({ submissionId, text }: { submissionId: string; text: string }) => {
      await adminService.addComment(submissionId, text);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['submission-comments', variables.submissionId] });
      toast({
        title: 'Comment Added',
        description: 'Your feedback has been saved',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to add comment',
        variant: 'destructive',
      });
    },
  });

  const approveSubmission = useMutation({
    mutationFn: async (params: {
      submissionId: string;
      userId: string;
      taskId: string;
      levelId: number;
    }) => {
      await adminService.approveSubmission(params);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-submissions'] });
      toast({
        title: 'Task Approved',
        description: 'User awarded 100 points',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to approve submission',
        variant: 'destructive',
      });
    },
  });

  const requestRevision = useMutation({
    mutationFn: async ({ submissionId, comment }: { submissionId: string; comment: string }) => {
      await adminService.requestRevision(submissionId, comment);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-submissions'] });
      toast({
        title: 'Revision Requested',
        description: 'User notified to revise submission',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to request revision',
        variant: 'destructive',
      });
    },
  });

  return {
    addComment,
    approveSubmission,
    requestRevision,
  };
}
