/* eslint-disable @typescript-eslint/no-explicit-any */
import { supabase } from '@/integrations/supabase/client';
import type { UserJournalEntry, JournalEntryType } from '@/types/platform';

/**
 * Journal Service
 *
 * Handles database operations for user journal entries.
 * Replaces localStorage-based journal storage with database persistence.
 *
 * NOTE: The user_journal_entries table may not exist yet in the database.
 * This service will gracefully handle errors until the table is created.
 */

export class JournalServiceError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'JournalServiceError';
  }
}

/**
 * Fetch all journal entries for a specific user
 *
 * @param userId - User's UUID
 * @returns Array of journal entries
 */
export async function getUserJournalEntries(
  userId: string
): Promise<UserJournalEntry[]> {
  // Use type assertion for table that may not exist in generated types
  const { data, error } = await (supabase as any)
    .from('user_journal_entries')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) {
    // If table doesn't exist, return empty array
    if (error.code === '42P01') {
      console.warn('[JournalService] user_journal_entries table does not exist');
      return [];
    }
    throw new JournalServiceError(
      'Failed to fetch user journal entries',
      'FETCH_ERROR',
      error
    );
  }

  return (data || []) as UserJournalEntry[];
}

/**
 * Fetch journal entries for a specific lesson
 *
 * @param userId - User's UUID
 * @param lessonId - Lesson identifier (e.g., "1-1")
 * @returns Array of journal entries for the lesson
 */
export async function getLessonJournalEntries(
  userId: string,
  lessonId: string
): Promise<UserJournalEntry[]> {
  // Use type assertion for table that may not exist in generated types
  const { data, error } = await (supabase as any)
    .from('user_journal_entries')
    .select('*')
    .eq('user_id', userId)
    .eq('lesson_id', lessonId)
    .order('prompt_index', { ascending: true });

  if (error) {
    // If table doesn't exist, return empty array
    if (error.code === '42P01') {
      console.warn('[JournalService] user_journal_entries table does not exist');
      return [];
    }
    throw new JournalServiceError(
      'Failed to fetch lesson journal entries',
      'FETCH_ERROR',
      error
    );
  }

  return (data || []) as UserJournalEntry[];
}

/**
 * Save or update a reflection entry (upsert)
 *
 * @param userId - User's UUID
 * @param lessonId - Lesson identifier
 * @param promptIndex - Index of the prompt (0-based)
 * @param entryText - Journal entry text
 * @param title - Entry title (question text for reflections)
 * @returns The saved journal entry
 */
export async function saveJournalEntry(
  userId: string,
  lessonId: string,
  promptIndex: number,
  entryText: string,
  title?: string
): Promise<UserJournalEntry> {
  // Use type assertion for table that may not exist in generated types
  const { data, error } = await (supabase as any)
    .from('user_journal_entries')
    .upsert(
      {
        user_id: userId,
        lesson_id: lessonId,
        prompt_index: promptIndex,
        entry_text: entryText,
        title: title,
        entry_type: 'reflection',
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,lesson_id,prompt_index',
      }
    )
    .select()
    .single();

  if (error) {
    throw new JournalServiceError(
      'Failed to save journal entry',
      'SAVE_ERROR',
      error
    );
  }

  if (!data) {
    throw new JournalServiceError(
      'No data returned after save',
      'NO_DATA',
      {}
    );
  }

  return data as UserJournalEntry;
}

/**
 * Create a custom journal entry
 *
 * @param userId - User's UUID
 * @param title - Entry title
 * @param entryText - Journal entry text
 * @returns The saved journal entry
 */
export async function createCustomEntry(
  userId: string,
  title: string,
  entryText: string
): Promise<UserJournalEntry> {
  // Use type assertion for table that may not exist in generated types
  const { data, error } = await (supabase as any)
    .from('user_journal_entries')
    .insert({
      user_id: userId,
      title: title,
      entry_text: entryText,
      entry_type: 'custom',
      lesson_id: null,
      prompt_index: null,
    })
    .select()
    .single();

  if (error) {
    throw new JournalServiceError(
      'Failed to create custom entry',
      'CREATE_ERROR',
      error
    );
  }

  if (!data) {
    throw new JournalServiceError(
      'No data returned after create',
      'NO_DATA',
      {}
    );
  }

  return data as UserJournalEntry;
}

/**
 * Update a custom journal entry
 *
 * @param entryId - Entry UUID
 * @param title - Entry title
 * @param entryText - Journal entry text
 * @returns The updated journal entry
 */
export async function updateCustomEntry(
  entryId: string,
  title: string,
  entryText: string
): Promise<UserJournalEntry> {
  const { data, error } = await (supabase as any)
    .from('user_journal_entries')
    .update({
      title: title,
      entry_text: entryText,
      updated_at: new Date().toISOString(),
    })
    .eq('id', entryId)
    .eq('entry_type', 'custom') // Only allow updating custom entries
    .select()
    .single();

  if (error) {
    throw new JournalServiceError(
      'Failed to update custom entry',
      'UPDATE_ERROR',
      error
    );
  }

  if (!data) {
    throw new JournalServiceError(
      'No data returned after update',
      'NO_DATA',
      {}
    );
  }

  return data as UserJournalEntry;
}

/**
 * Delete a journal entry (by lesson/prompt for reflections)
 *
 * @param userId - User's UUID
 * @param lessonId - Lesson identifier
 * @param promptIndex - Index of the prompt (0-based)
 * @returns Success status
 */
export async function deleteJournalEntry(
  userId: string,
  lessonId: string,
  promptIndex: number
): Promise<void> {
  // Use type assertion for table that may not exist in generated types
  const { error } = await (supabase as any)
    .from('user_journal_entries')
    .delete()
    .eq('user_id', userId)
    .eq('lesson_id', lessonId)
    .eq('prompt_index', promptIndex);

  if (error) {
    throw new JournalServiceError(
      'Failed to delete journal entry',
      'DELETE_ERROR',
      error
    );
  }
}

/**
 * Delete a journal entry by ID (for custom entries)
 *
 * @param userId - User's UUID
 * @param entryId - Entry UUID
 * @returns Success status
 */
export async function deleteJournalEntryById(
  userId: string,
  entryId: string
): Promise<void> {
  const { error } = await (supabase as any)
    .from('user_journal_entries')
    .delete()
    .eq('user_id', userId)
    .eq('id', entryId);

  if (error) {
    throw new JournalServiceError(
      'Failed to delete journal entry',
      'DELETE_ERROR',
      error
    );
  }
}
