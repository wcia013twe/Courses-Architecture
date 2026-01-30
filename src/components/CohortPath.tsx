import { Level, CohortMember, UserProfile } from '@/types/platform';
import { motion } from 'framer-motion';
import { LevelStation } from './cohort-path/LevelStation';
import { MomentumSnapshot } from './cohort-path/MomentumSnapshot';
import { DomainZone } from './cohort-path/DomainZone';

interface CohortPathProps {
  levels: Level[];
  cohortMembers: CohortMember[];
  currentUser: UserProfile;
  onLevelClick: (level: Level) => void;
  onProfileClick: (memberId: string) => void;
}

// Domain groupings for levels
const DOMAINS = [
  {
    name: 'Foundation Phase',
    description: 'Vision, outcomes, and core structure',
    levelIds: [1, 2, 3, 4, 5, 6]
  },
  {
    name: 'Infrastructure Phase',
    description: 'Legal, location, compliance, and operational systems',
    levelIds: [7, 8, 9, 10, 11, 12, 13]
  },
  {
    name: 'Growth Phase',
    description: 'Marketing, resident experience, and long-term sustainability',
    levelIds: [14]
  },
];

export function CohortPath({ 
  levels, 
  cohortMembers, 
  currentUser, 
  onLevelClick,
  onProfileClick,
}: CohortPathProps) {
  // Group members by level
  const membersByLevel = levels.reduce((acc, level) => {
    acc[level.id] = cohortMembers.filter(m => m.currentLevel === level.id);
    return acc;
  }, {} as Record<number, CohortMember[]>);

  // Group levels by domain
  const levelsByDomain = DOMAINS.map(domain => ({
    ...domain,
    levels: levels.filter(l => domain.levelIds.includes(l.id))
  }));

  return (
    <div className="relative max-w-4xl mx-auto px-3 md:px-4 lg:px-8">
      {/* Sticky Momentum Snapshot Icon */}
      <MomentumSnapshot 
        cohortMembers={cohortMembers} 
        currentUserLevel={currentUser.currentLevel} 
      />

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6 md:mb-12 pt-2 md:pt-4"
      >
        <h1 className="font-serif text-xl md:text-2xl lg:text-3xl font-bold">Journey Map</h1>
        <p className="text-muted-foreground text-xs md:text-sm mt-1 md:mt-2">
          Your journey alongside {cohortMembers.length} fellow operators
        </p>
      </motion.div>

      {/* Main Layout: Centered Map Canvas */}
      <div className="relative">
        {/* Central spine line - hidden on mobile since we use card layout */}
        <div className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-1">
          {/* Spine segments rendered per level */}
          {levels.map((level, index) => {
            const isCompleted = level.isCompleted || currentUser.currentLevel > level.id;
            const isActive = level.id === currentUser.currentLevel;
            const isLocked = !level.isUnlocked;
            const segmentHeight = 180; // matches station spacing
            const topOffset = 120 + (index * segmentHeight);

            if (index === levels.length - 1) return null;

            return (
              <div
                key={`spine-${level.id}`}
                className="absolute left-0 w-full"
                style={{
                  top: `${topOffset}px`,
                  height: `${segmentHeight}px`,
                }}
              >
                <div
                  className={
                    isCompleted || isActive
                      ? "w-full h-full bg-gradient-to-b from-border/70 via-border/50 to-border/70"
                      : isLocked
                        ? "w-full h-full border-l-2 border-dashed border-border/30 ml-[1px]"
                        : "w-full h-full bg-border/40"
                  }
                />
              </div>
            );
          })}
        </div>

        {/* Domain Zones with Level Stations */}
        <div className="relative">
          {levelsByDomain.map((domain, domainIndex) => {
            if (domain.levels.length === 0) return null;

            return (
              <motion.div
                key={domain.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: domainIndex * 0.15 }}
              >
                <DomainZone
                  name={domain.name}
                  description={domain.description}
                  domainIndex={domainIndex}
                >
                  {domain.levels.map((level, levelIndex) => {
                    const membersAtLevel = membersByLevel[level.id] || [];
                    const isActive = level.id === currentUser.currentLevel;
                    const isCompleted = level.isCompleted || currentUser.currentLevel > level.id;
                    const isLocked = !level.isUnlocked;

                    return (
                      <motion.div
                        key={level.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ 
                          delay: (domainIndex * 0.15) + (levelIndex * 0.08),
                          duration: 0.4
                        }}
                      >
                        <LevelStation
                          level={level}
                          members={membersAtLevel}
                          isActive={isActive}
                          isCompleted={isCompleted}
                          isLocked={isLocked}
                          onAction={() => onLevelClick(level)}
                          onMemberClick={onProfileClick}
                        />
                      </motion.div>
                    );
                  })}
                </DomainZone>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
