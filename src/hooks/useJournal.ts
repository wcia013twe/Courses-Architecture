import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';
import {
  getLessonJournalEntries,
  saveJournalEntry,
  deleteJournalEntry,
} from '@/services/journalService';
import type { UserJournalEntry } from '@/types/platform';

/**
 * useJournal - Hook for managing journal entries
 *
 * Database-backed journal storage with React Query state management.
 *
 * @param lessonId - The lesson ID to fetch entries for
 * @returns Journal entries and mutation functions
 */
export function useJournal(lessonId: string) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // ========================================
  // QUERY - Fetch journal entries for lesson
  // ========================================

  const {
    data: entries = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['journal-entries', user?.id, lessonId],
    queryFn: async () => {
      if (!user?.id || !lessonId) return [];
      try {
        return await getLessonJournalEntries(user.id, lessonId);
      } catch {
        // Return empty array if table doesn't exist yet
        return [];
      }
    },
    enabled: !!user?.id && !!lessonId,
    retry: false, // Don't retry if table doesn't exist
  });

  // ========================================
  // MUTATION - Save journal entry
  // ========================================

  const saveEntryMutation = useMutation({
    mutationFn: async ({
      promptIndex,
      entryText,
      title,
    }: {
      promptIndex: number;
      entryText: string;
      title?: string;
    }) => {
      if (!user?.id || !lessonId) {
        throw new Error('User ID or lesson ID is missing');
      }
      return await saveJournalEntry(user.id, lessonId, promptIndex, entryText, title);
    },
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({
        queryKey: ['journal-entries', user?.id, lessonId],
      });
      toast({
        title: 'Journal entry saved',
        description: 'Your reflection has been saved.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save journal entry.',
        variant: 'destructive',
      });
    },
  });

  // ========================================
  // MUTATION - Delete journal entry
  // ========================================

  const deleteEntryMutation = useMutation({
    mutationFn: async (promptIndex: number) => {
      if (!user?.id || !lessonId) {
        throw new Error('User ID or lesson ID is missing');
      }
      return await deleteJournalEntry(user.id, lessonId, promptIndex);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['journal-entries', user?.id, lessonId],
      });
      toast({
        title: 'Entry deleted',
        description: 'Your journal entry has been removed.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete journal entry.',
        variant: 'destructive',
      });
    },
  });

  // ========================================
  // HELPER FUNCTIONS
  // ========================================

  /**
   * Get entry text for a specific prompt index
   */
  const getEntryText = (promptIndex: number): string => {
    const entry = entries.find((e) => e.prompt_index === promptIndex);
    return entry?.entry_text || '';
  };

  /**
   * Check if an entry exists for a specific prompt index
   */
  const hasEntry = (promptIndex: number): boolean => {
    return entries.some(
      (e) => e.prompt_index === promptIndex && e.entry_text.trim().length > 0
    );
  };

  /**
   * Get all entries as a map (prompt_index -> entry_text)
   */
  const entriesMap = entries.reduce((acc, entry) => {
    acc[entry.prompt_index] = entry.entry_text;
    return acc;
  }, {} as Record<number, string>);

  return {
    entries,
    entriesMap,
    isLoading,
    error,
    saveEntry: saveEntryMutation.mutate,
    isSaving: saveEntryMutation.isPending,
    deleteEntry: deleteEntryMutation.mutate,
    isDeleting: deleteEntryMutation.isPending,
    getEntryText,
    hasEntry,
  };
}
