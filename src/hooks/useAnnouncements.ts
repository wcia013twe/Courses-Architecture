import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  CreateAnnouncementData,
  UpdateAnnouncementData,
  Announcement,
} from '@/services/announcementService';
import { toast } from 'sonner';

const ANNOUNCEMENTS_QUERY_KEY = ['announcements'];

/**
 * Hook to fetch all announcements
 */
export function useAnnouncements() {
  return useQuery({
    queryKey: ANNOUNCEMENTS_QUERY_KEY,
    queryFn: getAnnouncements,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to create a new announcement
 */
export function useCreateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAnnouncementData) => createAnnouncement(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ANNOUNCEMENTS_QUERY_KEY });
      toast.success('Announcement created successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to create announcement:', error);
      toast.error('Failed to create announcement');
    },
  });
}

/**
 * Hook to update an existing announcement
 */
export function useUpdateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAnnouncementData }) =>
      updateAnnouncement(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ANNOUNCEMENTS_QUERY_KEY });
      toast.success('Announcement updated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to update announcement:', error);
      toast.error('Failed to update announcement');
    },
  });
}

/**
 * Hook to delete an announcement
 */
export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteAnnouncement(id),
    onMutate: async (id: string) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ANNOUNCEMENTS_QUERY_KEY });

      // Snapshot previous value
      const previousAnnouncements = queryClient.getQueryData<Announcement[]>(
        ANNOUNCEMENTS_QUERY_KEY
      );

      // Optimistically update
      if (previousAnnouncements) {
        queryClient.setQueryData<Announcement[]>(
          ANNOUNCEMENTS_QUERY_KEY,
          previousAnnouncements.filter((announcement) => announcement.id !== id)
        );
      }

      return { previousAnnouncements };
    },
    onSuccess: () => {
      toast.success('Announcement deleted successfully');
    },
    onError: (error: Error, _id, context) => {
      // Rollback on error
      if (context?.previousAnnouncements) {
        queryClient.setQueryData(ANNOUNCEMENTS_QUERY_KEY, context.previousAnnouncements);
      }
      console.error('Failed to delete announcement:', error);
      toast.error('Failed to delete announcement');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ANNOUNCEMENTS_QUERY_KEY });
    },
  });
}
