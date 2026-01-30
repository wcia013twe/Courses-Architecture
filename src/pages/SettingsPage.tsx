import { useNavigate } from 'react-router-dom';
import { SettingsView } from '@/components/SettingsView';
import { useProfile } from '@/hooks/useProfile';
import { toast } from 'sonner';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { updateProfile } = useProfile();

  const handleReconfigure = async () => {
    try {
      // Reset onboarding_completed flag to false
      await updateProfile({ onboarding_completed: false });

      // Navigate to the beginning of onboarding flow
      navigate('/onboarding');
    } catch (error) {
      toast.error('Failed to reset onboarding. Please try again.');
    }
  };

  return (
    <SettingsView
      onReconfigure={handleReconfigure}
    />
  );
}
