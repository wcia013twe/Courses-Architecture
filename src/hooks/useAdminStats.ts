/**
 * useAdminStats Hook
 *
 * Fetches cohort-level analytics and statistics
 * Used in Admin Stats page
 */

import { useQuery } from '@tanstack/react-query';
import { adminService, CohortStats } from '@/services/adminService';

export function useAdminStats() {
  return useQuery<CohortStats>({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      return await adminService.getStats();
    },
    staleTime: 60000, // Cache stats for 1 minute
    refetchInterval: 60000, // Auto-refresh every minute
  });
}
