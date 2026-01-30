import { useQuery } from '@tanstack/react-query';
import { dataSource } from '@/lib/api';
import { useAuth } from './useAuth';

/**
 * Hook to fetch dashboard data from Supabase
 */
export function useDashboard() {
  const { user } = useAuth();
  const userId = user?.id;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['dashboard-data', userId],
    queryFn: async () => {
      if (!userId) {
        throw new Error('User not authenticated');
      }
      return await dataSource.getDashboardData(userId);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  return {
    dashboardData: data,
    isLoading,
    error,
    refetch,
  };
}
