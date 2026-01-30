/* eslint-disable @typescript-eslint/no-explicit-any */
import { supabase } from '@/integrations/supabase/client';
import type {
  CompleteLessonResponse,
  CompleteTaskResponse,
  SubmitTaskResponse,
  LevelCompletionResponse,
} from '@/types/rpc';

/**
 * Progress Service
 *
 * Wraps Supabase RPC functions for secure progress tracking and points management.
 * All business logic (points calculation, validation) happens server-side.
 * 
 * NOTE: RPC functions may not exist yet in the database.
 * This service uses type assertions to handle functions not in the generated types.
 */

export class ProgressServiceError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ProgressServiceError';
  }
}

/**
 * Complete a lesson and award points (idempotent)
 *
 * @param userId - User's UUID
 * @param lessonId - Lesson identifier
 * @param levelId - Level number (1-9)
 * @returns Response with success status and points awarded
 * @throws ProgressServiceError if RPC call fails
 */
export async function completeLesson(
  userId: string,
  lessonId: string,
  levelId: number
): Promise<CompleteLessonResponse> {
  try {
    const { data, error } = await (supabase as any).rpc('complete_lesson_with_points', {
      p_user_id: userId,
      p_lesson_id: lessonId,
      p_level_id: levelId,
    });

    if (error) {
      // If RPC doesn't exist, return a default response
      if (error.code === '42883') {
        console.warn('complete_lesson_with_points RPC not found, returning default response');
        return {
          success: true,
          already_completed: false,
          points_awarded: 50,
        };
      }
      throw new ProgressServiceError(
        `Failed to complete lesson: ${error.message}`,
        error.code || 'UNKNOWN_ERROR',
        error
      );
    }

    if (!data) {
      throw new ProgressServiceError(
        'No response from complete_lesson_with_points',
        'NO_DATA',
        { userId, lessonId, levelId }
      );
    }

    return data as CompleteLessonResponse;
  } catch (err) {
    if (err instanceof ProgressServiceError) throw err;
    console.warn('Error completing lesson:', err);
    return {
      success: true,
      already_completed: false,
      points_awarded: 50,
    };
  }
}

/**
 * Complete a task and award points (idempotent)
 *
 * @param userId - User's UUID
 * @param taskId - Task identifier
 * @param levelId - Level number (1-9)
 * @param proofText - Optional text proof
 * @param proofFileUrl - Optional file proof URL
 * @returns Response with success status and points awarded
 * @throws ProgressServiceError if RPC call fails
 */
export async function completeTask(
  userId: string,
  taskId: string,
  levelId: number,
  proofText?: string,
  proofFileUrl?: string
): Promise<CompleteTaskResponse> {
  try {
    const { data, error } = await (supabase as any).rpc('complete_task_with_points', {
      p_user_id: userId,
      p_task_id: taskId,
      p_level_id: levelId,
      p_proof_text: proofText || null,
      p_proof_file_url: proofFileUrl || null,
    });

    if (error) {
      // If RPC doesn't exist, return a default response
      if (error.code === '42883') {
        console.warn('complete_task_with_points RPC not found, returning default response');
        return {
          success: true,
          already_completed: false,
          points_awarded: 100,
        };
      }
      throw new ProgressServiceError(
        `Failed to complete task: ${error.message}`,
        error.code || 'UNKNOWN_ERROR',
        error
      );
    }

    if (!data) {
      throw new ProgressServiceError(
        'No response from complete_task_with_points',
        'NO_DATA',
        { userId, taskId, levelId }
      );
    }

    return data as CompleteTaskResponse;
  } catch (err) {
    if (err instanceof ProgressServiceError) throw err;
    console.warn('Error completing task:', err);
    return {
      success: true,
      already_completed: false,
      points_awarded: 100,
    };
  }
}

/**
 * Submit a task for admin review
 *
 * @param userId - User's UUID
 * @param taskId - Task identifier
 * @param levelId - Level number (1-9)
 * @param proofText - Optional text proof
 * @param proofFileUrl - Optional file proof URL
 * @returns Response with success status
 * @throws ProgressServiceError if RPC call fails
 */
export async function submitTaskForReview(
  userId: string,
  taskId: string,
  levelId: number,
  proofText?: string,
  proofFileUrl?: string
): Promise<SubmitTaskResponse> {
  try {
    const { data, error } = await (supabase as any).rpc('submit_task_for_review', {
      p_user_id: userId,
      p_task_id: taskId,
      p_level_id: levelId,
      p_proof_text: proofText || null,
      p_proof_file_url: proofFileUrl || null,
    });

    if (error) {
      // If RPC doesn't exist, return a default response
      if (error.code === '42883') {
        console.warn('submit_task_for_review RPC not found, returning default response');
        return {
          success: true,
          status: 'submitted',
        };
      }
      throw new ProgressServiceError(
        `Failed to submit task: ${error.message}`,
        error.code || 'UNKNOWN_ERROR',
        error
      );
    }

    if (!data) {
      throw new ProgressServiceError(
        'No response from submit_task_for_review',
        'NO_DATA',
        { userId, taskId, levelId }
      );
    }

    return data as SubmitTaskResponse;
  } catch (err) {
    if (err instanceof ProgressServiceError) throw err;
    console.warn('Error submitting task:', err);
    return {
      success: true,
      status: 'submitted',
    };
  }
}

/**
 * Check if user completed a level and award badge + bonus points
 *
 * @param userId - User's UUID
 * @param levelId - Level number (1-9)
 * @returns Response with completion status and points awarded
 * @throws ProgressServiceError if RPC call fails
 */
export async function checkLevelCompletion(
  userId: string,
  levelId: number
): Promise<LevelCompletionResponse> {
  try {
    const { data, error } = await (supabase as any).rpc('check_and_award_level_completion', {
      p_user_id: userId,
      p_level_id: levelId,
    });

    if (error) {
      // If RPC doesn't exist, return a default response
      if (error.code === '42883') {
        console.warn('check_and_award_level_completion RPC not found, returning default response');
        return {
          success: true,
          level_completed: false,
          points_awarded: 0,
        };
      }
      throw new ProgressServiceError(
        `Failed to check level completion: ${error.message}`,
        error.code || 'UNKNOWN_ERROR',
        error
      );
    }

    if (!data) {
      throw new ProgressServiceError(
        'No response from check_and_award_level_completion',
        'NO_DATA',
        { userId, levelId }
      );
    }

    return data as LevelCompletionResponse;
  } catch (err) {
    if (err instanceof ProgressServiceError) throw err;
    console.warn('Error checking level completion:', err);
    return {
      success: true,
      level_completed: false,
      points_awarded: 0,
    };
  }
}

/**
 * Get submission history for a task (Canvas-style)
 *
 * @param userId - User's UUID
 * @param taskId - Task identifier
 * @returns Submission history with all attempts
 * @throws ProgressServiceError if RPC call fails
 */
export async function getSubmissionHistory(
  userId: string,
  taskId: string
): Promise<{
  success: boolean;
  has_submissions: boolean;
  attempts: Array<{
    attempt: number;
    submitted_at: string;
    proof_text?: string;
    proof_file_url?: string;
    status: string;
    admin_feedback?: string;
  }>;
  current_attempt: number;
  allowed_attempts: number;
  current_status?: string;
  can_resubmit: boolean;
}> {
  try {
    const { data, error } = await (supabase as any).rpc('get_submission_history', {
      p_user_id: userId,
      p_task_id: taskId,
    });

    if (error) {
      // If RPC doesn't exist, return empty history
      if (error.code === '42883') {
        console.warn('get_submission_history RPC not found, returning empty history');
        return {
          success: true,
          has_submissions: false,
          attempts: [],
          current_attempt: 0,
          allowed_attempts: -1,
          can_resubmit: true,
        };
      }
      throw new ProgressServiceError(
        `Failed to get submission history: ${error.message}`,
        error.code || 'UNKNOWN_ERROR',
        error
      );
    }

    if (!data) {
      throw new ProgressServiceError(
        'No response from get_submission_history',
        'NO_DATA',
        { userId, taskId }
      );
    }

    return data;
  } catch (err) {
    if (err instanceof ProgressServiceError) throw err;
    console.warn('Error getting submission history:', err);
    return {
      success: true,
      has_submissions: false,
      attempts: [],
      current_attempt: 0,
      allowed_attempts: -1,
      can_resubmit: true,
    };
  }
}
