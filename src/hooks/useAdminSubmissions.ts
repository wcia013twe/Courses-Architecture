/**
 * useAdminSubmissions Hook
 *
 * Fetches submission queue with optional status filtering
 * Auto-refreshes every 30 seconds for real-time updates
 *
 * IMPORTANT: Only call this hook when user is confirmed to be an admin
 * Pass enabled: false to prevent unauthorized API calls
 */

import { useQuery } from '@tanstack/react-query';
import { adminService, TaskSubmissionWithUser } from '@/services/adminService';

interface UseAdminSubmissionsOptions {
  status?: 'submitted' | 'needs_revision';
  enabled?: boolean; // Only fetch if user is admin
}

export function useAdminSubmissions(
  statusOrOptions?: 'submitted' | 'needs_revision' | UseAdminSubmissionsOptions
) {
  // Handle both old signature (status string) and new signature (options object)
  const options = typeof statusOrOptions === 'object'
    ? statusOrOptions
    : { status: statusOrOptions, enabled: true };

  const { status, enabled = true } = options;

  return useQuery<TaskSubmissionWithUser[]>({
    queryKey: ['admin-submissions', status],
    queryFn: async () => {
      return await adminService.getSubmissions(status);
    },
    enabled, // Only fetch if enabled (user is admin)
    refetchInterval: enabled ? 30000 : false, // Auto-refresh every 30 seconds (only if enabled)
    staleTime: 10000, // Consider stale after 10 seconds
  });
}
