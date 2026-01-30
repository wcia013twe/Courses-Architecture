import { useState, useMemo } from 'react';
import { Level, CohortMember } from '@/types/platform';
import { Thread, ContributionType } from '@/types/community';
import { ThreadCard, PinnedSection, LevelTab } from '@/components/community';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Megaphone, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

// TODO: Fetch from database using useCommunity hook
const ANNOUNCEMENTS: Thread[] = [];
const LEVEL_THREADS: Thread[] = [];

interface CommunityFeedProps {
  levels: Level[];
  currentUserId: string;
  cohortMembers: CohortMember[];
  initialLevelFilter?: number | null;
  initialTypeFilter?: ContributionType;
}

export function CommunityFeed({ levels, currentUserId, cohortMembers, initialLevelFilter = null, initialTypeFilter }: CommunityFeedProps) {
  const [activeTab, setActiveTab] = useState<'announcements' | 'commons'>(
    initialLevelFilter ? 'commons' : 'announcements'
  );
  const [selectedLevel, setSelectedLevel] = useState<string>(
    initialLevelFilter?.toString() || '1'
  );

  // Calculate member counts per level from database data
  const memberCountsByLevel = useMemo(() => {
    const counts: Record<number, number> = {};
    cohortMembers.forEach(member => {
      counts[member.currentLevel] = (counts[member.currentLevel] || 0) + 1;
    });
    return counts;
  }, [cohortMembers]);

  // Total cohort size
  const totalMembers = cohortMembers.length;

  // Combine all threads
  const allThreads: Thread[] = [...ANNOUNCEMENTS, ...LEVEL_THREADS];

  // Get announcements (type === 'announcement')
  const announcements = allThreads.filter(t => t.type === 'announcement');
  const pinnedAnnouncements = announcements.filter(t => t.isPinned);
  const unpinnedAnnouncements = announcements.filter(t => !t.isPinned);


  // Get first 5 levels for Commons dropdown
  const displayLevels = levels.slice(0, 5);
  const currentLevel = displayLevels.find(l => l.id.toString() === selectedLevel);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold mb-1 md:mb-2">Community Hub</h1>
        <p className="text-muted-foreground text-sm md:text-lg">
          Announcements, discussions, and peer support
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="w-full">
        {/* Tab List - responsive */}
        <TabsList className="inline-flex h-auto p-1 bg-muted/50 rounded-xl gap-1 w-full md:w-auto">
          {/* Announcements Tab */}
          <TabsTrigger 
            value="announcements"
            className={cn(
              "flex-1 md:flex-none px-3 md:px-4 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all whitespace-nowrap",
              "data-[state=active]:bg-background data-[state=active]:shadow-sm",
              "data-[state=active]:text-foreground"
            )}
          >
            <Megaphone className="w-3.5 h-3.5 md:w-4 md:h-4 mr-1.5 md:mr-2" />
            <span className="hidden xs:inline">Announcements</span>
            <span className="xs:hidden">News</span>
          </TabsTrigger>

          {/* Commons Tab with Dropdown */}
          <TabsTrigger 
            value="commons"
            className={cn(
              "flex-1 md:flex-none px-3 md:px-4 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all whitespace-nowrap",
              "data-[state=active]:bg-background data-[state=active]:shadow-sm",
              "data-[state=active]:text-foreground",
              "flex items-center justify-center gap-1.5 md:gap-2"
            )}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('[data-radix-select-trigger]')) {
                e.preventDefault();
              }
            }}
          >
            <Users className="w-3.5 h-3.5 md:w-4 md:h-4" />
            <span className="hidden md:inline">Commons</span>
            <Select 
              value={selectedLevel} 
              onValueChange={(value) => {
                setSelectedLevel(value);
                setActiveTab('commons');
              }}
            >
              <SelectTrigger 
                className="h-5 md:h-6 w-16 md:w-24 border-none bg-muted/70 text-[10px] md:text-xs px-1.5 md:px-2 ml-0.5 md:ml-1"
                onClick={(e) => e.stopPropagation()}
              >
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                {displayLevels.map((level) => (
                  <SelectItem key={level.id} value={level.id.toString()}>
                    Level {level.id} ({memberCountsByLevel[level.id] || 0})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </TabsTrigger>
        </TabsList>

        {/* Announcements Content */}
        <TabsContent value="announcements" className="mt-4 md:mt-6 space-y-4 md:space-y-6">
          {/* Quick stats */}
          <div className="flex items-center gap-3 md:gap-4 text-xs md:text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5 md:gap-2">
              <Megaphone className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span>{announcements.length} posts</span>
            </div>
            <div className="flex items-center gap-1.5 md:gap-2">
              <Users className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span>{totalMembers} members</span>
            </div>
          </div>

          {/* Pinned Announcements */}
          {pinnedAnnouncements.length > 0 && (
            <PinnedSection 
              threads={pinnedAnnouncements} 
              currentUserId={currentUserId}
              showLevelBadge
            />
          )}

          {/* Recent Announcements */}
          {unpinnedAnnouncements.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Recent
              </h3>
              {unpinnedAnnouncements.map((thread) => (
                <ThreadCard 
                  key={thread.id} 
                  thread={thread} 
                  currentUserId={currentUserId}
                  showLevelBadge
                />
              ))}
            </div>
          )}

          {announcements.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Megaphone className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No announcements yet.</p>
              <p className="text-sm mt-1">Check back soon for updates from the team.</p>
            </div>
          )}
        </TabsContent>


        {/* Commons Content */}
        <TabsContent value="commons" className="mt-4 md:mt-6">
          {currentLevel && (
            <LevelTab
              level={currentLevel}
              threads={LEVEL_THREADS}
              currentUserId={currentUserId}
              memberCount={memberCountsByLevel[currentLevel.id] || 0}
              initialFilterType={initialTypeFilter}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
