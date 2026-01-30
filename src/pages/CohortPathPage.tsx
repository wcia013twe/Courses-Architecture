import { useNavigate } from 'react-router-dom';
import { CohortPath } from '@/components/CohortPath';
import { usePlatform } from '@/contexts/PlatformContext';

export default function CohortPathPage() {
  const navigate = useNavigate();
  const { levels, cohortMembers, user, setSelectedLevel } = usePlatform();

  const handleLevelClick = (level: typeof levels[0]) => {
    setSelectedLevel(level);
    navigate(`/level/${level.id}`);
  };

  const handleProfileClick = (memberId: string) => {
    navigate('/profile');
  };

  return (
    <CohortPath
      levels={levels}
      cohortMembers={cohortMembers}
      currentUser={user}
      onLevelClick={handleLevelClick}
      onProfileClick={handleProfileClick}
    />
  );
}
