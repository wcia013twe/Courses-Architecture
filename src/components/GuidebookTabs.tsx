import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Level, TaskSubmission } from '@/types/platform';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { OverviewTab } from '@/components/level-tabs/OverviewTab';
import { LessonsTab } from '@/components/level-tabs/LessonsTab';
import { BuildActionsTab } from '@/components/level-tabs/BuildActionsTab';

interface GuidebookTabsProps {
  level: Level;
  onBack: () => void;
  onLessonComplete: (lessonId: string) => void;
  onTaskComplete: (taskId: string, submission?: TaskSubmission) => void;
}

type TabType = 'overview' | 'lessons' | 'build-actions';

const tabs: { id: TabType; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'build-actions', label: 'Build Actions' },
];

export function GuidebookTabs({
  level,
  onBack,
  onLessonComplete,
  onTaskComplete,
}: GuidebookTabsProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as TabType) || 'overview';

  const completedLessons = level.lessons.filter(l => l.isCompleted).length;
  const completedTasks = level.executionTasks.filter(t => t.isCompleted).length;
  const totalProgress = Math.round(
    ((completedLessons + completedTasks) / (level.lessons.length + level.executionTasks.length)) * 100
  );

  const handleTabChange = (tabId: TabType) => {
    setSearchParams({ tab: tabId });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 bg-background border-b border-border">
        {/* Level Title Bar */}
        <div className="container max-w-5xl px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="transition-colors hover:bg-muted"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gold mb-1">Level {level.id}</p>
            <h1 className="font-serif text-2xl md:text-3xl font-bold truncate">{level.name}</h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">
              {completedLessons + completedTasks} of {level.lessons.length + level.executionTasks.length}
            </span>
            <span className="font-semibold text-gold">{totalProgress}%</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="container max-w-5xl px-4 pb-3">
          <Progress value={totalProgress} variant="gold" className="h-1" />
        </div>

        {/* Tab Navigation - Desktop */}
        <div className="hidden sm:block container max-w-5xl px-4">
          <div className="flex gap-1 border-b border-border/40">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const count =
                tab.id === 'lessons'
                  ? `${completedLessons}/${level.lessons.length}`
                  : tab.id === 'build-actions'
                  ? `${completedTasks}/${level.executionTasks.length}`
                  : null;

              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    'relative px-6 py-3 text-sm font-medium transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 rounded-t-md',
                    isActive
                      ? 'text-foreground bg-background'
                      : 'text-foreground/70 hover:text-foreground hover:bg-muted/30'
                  )}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`${tab.id}-panel`}
                >
                  <span>{tab.label}</span>
                  {count && (
                    <span
                      className={cn(
                        'ml-2 text-xs',
                        isActive ? 'text-gold' : 'text-muted-foreground'
                      )}
                    >
                      {count}
                    </span>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Navigation - Mobile Dropdown */}
        <div className="sm:hidden container max-w-5xl px-4 pb-3">
          <select
            value={activeTab}
            onChange={(e) => handleTabChange(e.target.value as TabType)}
            className="w-full px-4 py-2 rounded-md border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-gold"
          >
            {tabs.map((tab) => {
              const count =
                tab.id === 'lessons'
                  ? ` (${completedLessons}/${level.lessons.length})`
                  : tab.id === 'build-actions'
                  ? ` (${completedTasks}/${level.executionTasks.length})`
                  : '';
              return (
                <option key={tab.id} value={tab.id}>
                  {tab.label}{count}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 container max-w-5xl px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            role="tabpanel"
            id={`${activeTab}-panel`}
            aria-labelledby={`${activeTab}-tab`}
          >
            {activeTab === 'overview' && (
              <OverviewTab
                level={level}
                completedLessons={completedLessons}
                completedTasks={completedTasks}
                totalProgress={totalProgress}
              />
            )}
            {activeTab === 'lessons' && (
              <LessonsTab
                level={level}
                completedLessons={completedLessons}
              />
            )}
            {activeTab === 'build-actions' && (
              <BuildActionsTab
                level={level}
                completedTasks={completedTasks}
                onTaskComplete={onTaskComplete}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
