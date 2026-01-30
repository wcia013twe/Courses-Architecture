import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  location: string | null;
  operator_status: 'preparing' | 'operating' | null;
  experience_level: 'beginner' | 'some' | 'experienced' | null;
  pace_commitment: 'casual' | 'regular' | 'intensive' | null;
  motivation: string | null;
  bio: string | null;
  notifications_enabled: boolean;
  starting_level: number;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
  // Progress fields
  current_level: number;
  total_points: number;
  weekly_points: number;
  streak_days: number;
  last_activity_date: string | null;
  execution_tasks_completed: number;
  community_contributions: number;
  cohort_id: string | null;
  // Social links
  linkedin_url: string | null;
  twitter_url: string | null;
  facebook_url: string | null;
  github_url: string | null;
  website_url: string | null;
  email_contact: string | null;
  // Terms acceptance and SSO tracking
  auto_created_via_sso: boolean;
  terms_accepted_at: string | null;
  privacy_accepted_at: string | null;
  email: string | null;
}

export function useProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;

      // Auto-create profile if it doesn't exist
      if (!data) {
        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert({ id: user.id })
          .select()
          .single();

        if (insertError) throw insertError;
        return newProfile as Profile;
      }

      return data as Profile;
    },
    enabled: !!user?.id,
    retry: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes - prevent duplicate fetches
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (updates: Partial<Omit<Profile, 'id' | 'created_at' | 'updated_at'>>) => {
      if (!user?.id) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Profile;
    },
    onSuccess: (data) => {
      // Set the cache immediately with the updated data to avoid stale reads
      queryClient.setQueryData(['profile', user?.id], data);
    },
  });

  const uploadAvatar = async (file: File): Promise<string> => {
    if (!user?.id) throw new Error('Not authenticated');
    
    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}/avatar.${fileExt}`;
    
    // Upload to storage
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });
    
    if (uploadError) throw uploadError;
    
    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);
    
    // Update profile with avatar URL
    await updateProfileMutation.mutateAsync({ avatar_url: publicUrl });
    
    return publicUrl;
  };

  return {
    profile,
    isLoading,
    error,
    updateProfile: updateProfileMutation.mutateAsync,
    isUpdating: updateProfileMutation.isPending,
    uploadAvatar,
  };
}
