/**
 * useAdminUsers Hook
 *
 * Search and fetch detailed user information
 * Used in Admin Users page for user lookup
 */

import { useQuery } from '@tanstack/react-query';
import { adminService, UserDetails } from '@/services/adminService';

export function useAdminUsers() {
  /**
   * Search users by name or email
   */
  const useSearchUsers = (query: string) => {
    return useQuery({
      queryKey: ['admin-users-search', query],
      queryFn: async () => {
        return await adminService.searchUsers(query);
      },
      enabled: query.length > 2, // Only search if query is 3+ characters
      staleTime: 30000, // Cache search results for 30 seconds
    });
  };

  /**
   * Get detailed user information
   */
  const useUserDetails = (userId: string) => {
    return useQuery<UserDetails>({
      queryKey: ['admin-user-details', userId],
      queryFn: async () => {
        return await adminService.getUserDetails(userId);
      },
      enabled: !!userId,
      staleTime: 60000, // Cache user details for 1 minute
    });
  };

  return {
    useSearchUsers,
    useUserDetails,
  };
}
