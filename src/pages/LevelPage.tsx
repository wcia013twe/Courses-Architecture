import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { GuidebookTabs } from '@/components/GuidebookTabs';
import { usePlatform } from '@/contexts/PlatformContext';
import { dataSource } from '@/lib/api';

export default function LevelPage() {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const {
    levels,
    selectedLevel,
    setSelectedLevel,
    handleLessonComplete,
    handleTaskComplete
  } = usePlatform();

  // Set selected level from URL param
  useEffect(() => {
    if (levelId) {
      const level = levels.find(l => l.id === parseInt(levelId));
      if (level && level.isUnlocked) {
        setSelectedLevel(level);
      } else {
        navigate('/journey');
      }
    }
  }, [levelId, levels, setSelectedLevel, navigate]);

  // Fetch lessons for this level
  const { data: lessons = [] } = useQuery({
    queryKey: ['level-lessons', levelId],
    queryFn: () => dataSource.getLessons(Number(levelId)),
    enabled: !!levelId,
  });

  // Fetch tasks for this level
  const { data: executionTasks = [] } = useQuery({
    queryKey: ['level-tasks', levelId],
    queryFn: () => dataSource.getExecutionTasks(Number(levelId)),
    enabled: !!levelId,
  });

  // Get fresh level data from levels array and merge with fetched lessons/tasks
  const level = selectedLevel ? {
    ...levels.find(l => l.id === selectedLevel.id),
    lessons,
    executionTasks,
  } : null;

  if (!level) {
    return null;
  }

  return (
    <GuidebookTabs
      level={level}
      onBack={() => navigate('/journey')}
      onLessonComplete={handleLessonComplete}
      onTaskComplete={handleTaskComplete}
    />
  );
}
