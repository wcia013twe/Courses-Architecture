/**
 * useSubmissionComments Hook
 *
 * Fetches comment thread for a specific submission
 * Used by both admins and students to view feedback
 */

import { useQuery } from '@tanstack/react-query';
import { adminService, SubmissionComment } from '@/services/adminService';

export function useSubmissionComments(submissionId: string) {
  return useQuery<SubmissionComment[]>({
    queryKey: ['submission-comments', submissionId],
    queryFn: async () => {
      return await adminService.getComments(submissionId);
    },
    enabled: !!submissionId,
    staleTime: 10000, // Consider stale after 10 seconds for active conversations
  });
}
