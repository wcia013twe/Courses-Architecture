import { supabase } from '@/integrations/supabase/client';

export interface Announcement {
  id: string;
  title: string;
  message: string;
  created_at: string;
  created_by: string | null;
  updated_at: string;
  creator_name?: string; // Joined from profiles
}

export interface CreateAnnouncementData {
  title: string;
  message: string;
}

export interface UpdateAnnouncementData {
  title?: string;
  message?: string;
}

/**
 * Fetch all announcements, ordered by newest first
 * Joins with profiles to get creator name
 */
export async function getAnnouncements(): Promise<Announcement[]> {
  const { data, error } = await supabase
    .from('announcements')
    .select(`
      id,
      title,
      message,
      created_at,
      created_by,
      updated_at,
      profiles:created_by (
        full_name
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching announcements:', error);
    throw error;
  }

  // Transform the joined data
  return (data || []).map((announcement) => ({
    ...announcement,
    creator_name: announcement.profiles?.full_name || 'Unknown',
    profiles: undefined, // Remove the joined object
  }));
}

/**
 * Create a new announcement (admin only)
 */
export async function createAnnouncement(
  announcementData: CreateAnnouncementData
): Promise<Announcement> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('User not authenticated');
  }

  const { data, error } = await supabase
    .from('announcements')
    .insert({
      title: announcementData.title,
      message: announcementData.message,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating announcement:', error);
    throw error;
  }

  return data;
}

/**
 * Update an existing announcement (admin only)
 */
export async function updateAnnouncement(
  id: string,
  announcementData: UpdateAnnouncementData
): Promise<Announcement> {
  const { data, error } = await supabase
    .from('announcements')
    .update(announcementData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating announcement:', error);
    throw error;
  }

  return data;
}

/**
 * Delete an announcement (admin only)
 */
export async function deleteAnnouncement(id: string): Promise<void> {
  const { error } = await supabase
    .from('announcements')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting announcement:', error);
    throw error;
  }
}
