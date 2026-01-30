import { ImpactProfile } from '@/components/ImpactProfile';
import { usePlatform } from '@/contexts/PlatformContext';

export default function ProfilePage() {
  const { user, levels } = usePlatform();

  return <ImpactProfile user={user} levels={levels} />;
}
