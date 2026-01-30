/**
 * useAdminAuth Hook
 *
 * Checks if current user has admin privileges
 * Uses React Query for caching and automatic refetching
 */

import { useQuery } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { adminService } from '@/services/adminService';

export function useAdminAuth() {
  const { user, loading: authLoading } = useAuth();

  return useQuery({
    queryKey: ['admin-auth', user?.email],
    queryFn: async () => {
      if (!user?.email) {
        return false;
      }
      return await adminService.checkAdminStatus(user.email);
    },
    enabled: !!user?.email && !authLoading, // Wait for auth to load AND have a user
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: false, // Don't retry on auth checks
  });
}
