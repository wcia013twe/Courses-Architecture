/**
 * Admin Service
 *
 * Wrapper functions for admin-related Supabase queries.
 * Used internally by admin hooks.
 */

import { supabase } from '@/integrations/supabase/client';

export interface TaskSubmissionWithUser {
  id: string;
  user_id: string;
  task_id: string;
  level_id: number;
  status: 'submitted' | 'approved' | 'needs_revision';
  proof_text?: string;
  proof_url?: string;
  proof_file_url?: string;
  submitted_at: string;
  points_earned: number;
  user_name: string;
  user_email: string;
  user_avatar?: string;
}

export interface SubmissionComment {
  id: string;
  comment_text: string;
  admin_name: string;
  admin_email: string;
  created_at: string;
  updated_at: string;
}

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  total_points: number;
}

interface LessonProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  level_id: number;
  completed_at: string;
}

interface TaskSubmission {
  id: string;
  user_id: string;
  task_id: string;
  level_id: number;
  status: 'submitted' | 'approved' | 'needs_revision';
  proof_text?: string;
  proof_url?: string;
  proof_file_url?: string;
  submitted_at: string;
  points_earned: number;
}

export interface UserDetails {
  profile: UserProfile;
  progress: LessonProgress[];
  submissions: TaskSubmission[];
}

export interface CohortStats {
  totalUsers: number;
  activeUsers: number;
  pendingSubmissions: number;
  needsRevisionCount: number;
  totalSubmissionsThisWeek: number;
  avgResponseTime: number;
  overallCompletionRate: number;
}

export const adminService = {
  /**
   * Check if email is in admin allowlist
   */
  checkAdminStatus: async (email: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.rpc('is_user_admin', { p_email: email });
      if (error) throw error;
      return data ?? false;
    } catch (error) {
      console.error('Error checking admin status:', error);
      return false;
    }
  },

  /**
   * Get submissions with optional status filter
   */
  getSubmissions: async (status?: 'submitted' | 'needs_revision'): Promise<TaskSubmissionWithUser[]> => {
    try {
      const { data, error } = await supabase.rpc('get_admin_submissions', {
        p_status: status || null
      });
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching admin submissions:', error);
      throw error;
    }
  },

  /**
   * Get comment thread for a submission
   */
  getComments: async (submissionId: string): Promise<SubmissionComment[]> => {
    try {
      const { data, error } = await supabase.rpc('get_submission_comments', {
        p_submission_id: submissionId
      });
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching submission comments:', error);
      throw error;
    }
  },

  /**
   * Add a comment to a submission
   */
  addComment: async (submissionId: string, commentText: string): Promise<void> => {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) throw new Error('User not authenticated');

      // Get admin user record
      const { data: adminUser, error: adminError } = await supabase
        .from('admin_users')
        .select('id')
        .eq('email', user.email)
        .single();

      if (adminError || !adminUser) throw new Error('Admin user not found');

      // Insert comment
      const { error } = await supabase
        .from('submission_comments')
        .insert({
          submission_id: submissionId,
          admin_user_id: adminUser.id,
          comment_text: commentText,
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  },

  /**
   * Approve a submission (awards points, marks complete)
   */
  approveSubmission: async (params: {
    submissionId: string;
    userId: string;
    taskId: string;
    levelId: number;
  }): Promise<void> => {
    try {
      // Call existing RPC to award points and mark complete
      const { error } = await supabase.rpc('complete_task_with_points', {
        p_user_id: params.userId,
        p_task_id: params.taskId,
        p_level_id: params.levelId,
      });

      if (error) throw error;
    } catch (error) {
      console.error('Error approving submission:', error);
      throw error;
    }
  },

  /**
   * Request revision on a submission (adds comment, sets status to needs_revision)
   */
  requestRevision: async (submissionId: string, comment: string): Promise<void> => {
    try {
      // Add comment first
      await adminService.addComment(submissionId, comment);

      // Update status to needs_revision
      const { error } = await supabase
        .from('user_task_progress')
        .update({ status: 'needs_revision' })
        .eq('id', submissionId);

      if (error) throw error;
    } catch (error) {
      console.error('Error requesting revision:', error);
      throw error;
    }
  },

  /**
   * Search users by name or email
   */
  searchUsers: async (query: string): Promise<UserProfile[]> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .or(`full_name.ilike.%${query}%,email.ilike.%${query}%`)
        .limit(20);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  },

  /**
   * Get detailed user information (profile + progress + submissions)
   */
  getUserDetails: async (userId: string): Promise<UserDetails> => {
    try {
      const [profileResult, progressResult, submissionsResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase.from('user_lesson_progress').select('*').eq('user_id', userId),
        supabase.from('user_task_progress').select('*').eq('user_id', userId),
      ]);

      if (profileResult.error) throw profileResult.error;

      return {
        profile: profileResult.data,
        progress: progressResult.data || [],
        submissions: submissionsResult.data || [],
      };
    } catch (error) {
      console.error('Error fetching user details:', error);
      throw error;
    }
  },

  /**
   * Get cohort-level statistics
   */
  getStats: async (): Promise<CohortStats> => {
    try {
      // Total users
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true });

      // Active users (with activity in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const { count: activeUsers } = await supabase
        .from('user_lesson_progress')
        .select('user_id', { count: 'exact', head: true })
        .gte('completed_at', thirtyDaysAgo.toISOString());

      // Pending submissions
      const { count: pendingSubmissions } = await supabase
        .from('user_task_progress')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'submitted');

      // Needs revision count
      const { count: needsRevisionCount } = await supabase
        .from('user_task_progress')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'needs_revision');

      // Total submissions this week
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const { count: totalSubmissionsThisWeek } = await supabase
        .from('user_task_progress')
        .select('id', { count: 'exact', head: true })
        .gte('submitted_at', oneWeekAgo.toISOString());

      // Overall completion rate
      const { data: allTasks } = await supabase
        .from('user_task_progress')
        .select('status');

      const completedTasks = allTasks?.filter(t => t.status === 'approved').length || 0;
      const totalTasks = allTasks?.length || 1; // Avoid division by zero
      const overallCompletionRate = (completedTasks / totalTasks) * 100;

      return {
        totalUsers: totalUsers || 0,
        activeUsers: activeUsers || 0,
        pendingSubmissions: pendingSubmissions || 0,
        needsRevisionCount: needsRevisionCount || 0,
        totalSubmissionsThisWeek: totalSubmissionsThisWeek || 0,
        avgResponseTime: 0, // TODO: Calculate from submission timestamps
        overallCompletionRate: Math.round(overallCompletionRate),
      };
    } catch (error) {
      console.error('Error fetching admin stats:', error);
      throw error;
    }
  },
};
