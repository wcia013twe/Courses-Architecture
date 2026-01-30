import { useSearchParams } from 'react-router-dom';
import { CommunityFeed } from '@/components/CommunityFeed';
import { usePlatform } from '@/contexts/PlatformContext';
import { ContributionType } from '@/types/community';

export default function FeedPage() {
  const [searchParams] = useSearchParams();
  const levelFilter = searchParams.get('level');
  const typeFilter = searchParams.get('type') as ContributionType | null;
  const { levels, user, cohortMembers } = usePlatform();

  return (
    <CommunityFeed
      levels={levels}
      currentUserId={user.id}
      cohortMembers={cohortMembers}
      initialLevelFilter={levelFilter ? parseInt(levelFilter) : null}
      initialTypeFilter={typeFilter || undefined}
    />
  );
}
