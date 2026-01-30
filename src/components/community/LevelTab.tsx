import { useState, useRef } from 'react';
import { Thread, ContributionType } from '@/types/community';
import { CONTRIBUTION_TYPES } from '@/data/community';
import { Level } from '@/types/platform';
import { ThreadCard } from './ThreadCard';
import { PinnedSection } from './PinnedSection';
import { Button } from '@/components/ui/button';
import { Send, Users, Paperclip, X, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface LevelTabProps {
  level: Level;
  threads: Thread[];
  currentUserId: string;
  memberCount: number;
  initialFilterType?: ContributionType | 'all';
}

export function LevelTab({ level, threads, currentUserId, memberCount, initialFilterType }: LevelTabProps) {
  const [selectedType, setSelectedType] = useState<ContributionType | null>(null);
  const [newContent, setNewContent] = useState('');
  const [filterType, setFilterType] = useState<ContributionType | 'all'>(initialFilterType || 'all');
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const levelThreads = threads.filter(t => t.levelId === level.id);
  const pinnedThreads = levelThreads.filter(t => t.isPinned);
  const unpinnedThreads = levelThreads.filter(t => !t.isPinned);
  
  const filteredThreads = filterType === 'all' 
    ? unpinnedThreads 
    : unpinnedThreads.filter(t => t.type === filterType);

  const handleSubmit = () => {
    if (selectedType && newContent.trim()) {
      // FEATURE REQUIREMENT: Community post submission
      // 1. Upload attachments to Supabase Storage if any
      // 2. Create entry in community_threads table with content, type, levelId, userId
      // 3. Invalidate React Query cache for threads
      // 4. Show success toast
      setNewContent('');
      setSelectedType(null);
      setAttachments([]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setAttachments(prev => [...prev, ...Array.from(files)]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const getTypeConfig = (type: ContributionType) => {
    return CONTRIBUTION_TYPES.find(t => t.id === type)!;
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Level Header */}
      <div className="p-3 md:p-5 rounded-xl glass-card-solid border border-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 md:gap-3 mb-2 md:mb-3">
          <div className="min-w-0">
            <h2 className="font-serif text-lg md:text-xl font-bold truncate">Level {level.id}: {level.name}</h2>
            <p className="text-xs md:text-sm text-muted-foreground line-clamp-1">{level.description}</p>
          </div>
          <div className="flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1 md:py-1.5 rounded-lg bg-muted text-xs md:text-sm flex-shrink-0 self-start sm:self-center">
            <Users className="w-3.5 h-3.5 md:w-4 md:h-4 text-muted-foreground" />
            <span className="font-medium">{memberCount}</span>
            <span className="text-muted-foreground hidden sm:inline">members</span>
          </div>
        </div>
      </div>

      {/* New Contribution - Write First Approach */}
      <div className="p-3 md:p-5 rounded-xl bg-card border border-border">
        <textarea
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="Write something..."
          className="w-full p-2 md:p-3 rounded-lg border border-input bg-background text-xs md:text-sm resize-none h-20 md:h-24 focus:outline-none focus:ring-2 focus:ring-gold"
        />

        {/* Attachments Preview */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-1.5 md:gap-2 mt-2 md:mt-3">
            {attachments.map((file, index) => (
              <div 
                key={index}
                className="flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1 md:py-1.5 rounded-lg bg-muted text-xs md:text-sm"
              >
                <Paperclip className="w-2.5 h-2.5 md:w-3 md:h-3 text-muted-foreground" />
                <span className="max-w-[80px] md:max-w-[150px] truncate">{file.name}</span>
                <button 
                  onClick={() => removeAttachment(index)}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label={`Remove attachment ${file.name}`}
                >
                  <X className="w-2.5 h-2.5 md:w-3 md:h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Actions Row */}
        <div className="flex items-center justify-between mt-3 md:mt-4 pt-2 md:pt-3 border-t border-border gap-2">
          <div className="flex items-center gap-1 md:gap-2">
            {/* Attach Button */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              accept="image/*,.pdf,.doc,.docx"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 px-2 md:px-3 py-1 md:py-1.5 rounded-lg text-xs md:text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Paperclip className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span className="hidden sm:inline">Attach</span>
            </button>

            {/* Category Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className={cn(
                  "flex items-center gap-1 md:gap-1.5 px-2 md:px-3 py-1 md:py-1.5 rounded-lg text-xs md:text-sm transition-colors",
                  selectedType 
                    ? cn(getTypeConfig(selectedType).bg, getTypeConfig(selectedType).color)
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}>
                  {selectedType ? (
                    <>
                      {(() => {
                        const config = getTypeConfig(selectedType);
                        return <config.icon className="w-3.5 h-3.5 md:w-4 md:h-4" />;
                      })()}
                      <span className="hidden sm:inline">{getTypeConfig(selectedType).label}</span>
                    </>
                  ) : (
                    <span>Category</span>
                  )}
                  <ChevronDown className="w-2.5 h-2.5 md:w-3 md:h-3" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64 bg-popover border border-border shadow-lg z-50">
                {CONTRIBUTION_TYPES.map((type) => (
                  <DropdownMenuItem
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={cn(
                      "flex items-center gap-3 cursor-pointer p-3 rounded-md mx-1 my-0.5",
                      selectedType === type.id && "bg-muted"
                    )}
                  >
                    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", type.bg)}>
                      <type.icon className={cn("w-4 h-4", type.color)} />
                    </div>
                    <div className="flex-1">
                      <p className={cn("font-medium text-sm", type.color)}>{type.label}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1">{type.description}</p>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Button 
            variant="gold" 
            size="sm" 
            disabled={!newContent.trim() || !selectedType}
            onClick={handleSubmit}
            className="h-7 md:h-auto px-2 md:px-4"
          >
            <Send className="w-3.5 h-3.5 md:w-4 md:h-4 md:mr-2" />
            <span className="hidden md:inline">Share</span>
          </Button>
        </div>
      </div>

      {/* Type Filter - horizontal scroll on mobile */}
      <div className="overflow-x-auto -mx-3 px-3 md:mx-0 md:px-0">
        <div className="flex gap-1.5 md:gap-2 min-w-max md:flex-wrap">
          <button
            onClick={() => setFilterType('all')}
            className={cn(
              "px-2.5 md:px-3 py-1 md:py-1.5 rounded-lg text-[10px] md:text-xs font-medium transition-colors whitespace-nowrap",
              filterType === 'all' 
                ? "bg-foreground text-background" 
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            All
          </button>
          {CONTRIBUTION_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => setFilterType(type.id)}
              className={cn(
                "flex items-center gap-1 md:gap-1.5 px-2.5 md:px-3 py-1 md:py-1.5 rounded-lg text-[10px] md:text-xs font-medium transition-colors whitespace-nowrap",
                filterType === type.id 
                  ? cn(type.bg, type.color)
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <type.icon className="w-2.5 h-2.5 md:w-3 md:h-3" />
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pinned Section */}
      {pinnedThreads.length > 0 && (
        <PinnedSection 
          threads={pinnedThreads} 
          currentUserId={currentUserId}
        />
      )}

      {/* Feed */}
      <div className="space-y-4">
        {filteredThreads.map((thread) => (
          <ThreadCard 
            key={thread.id} 
            thread={thread} 
            currentUserId={currentUserId}
          />
        ))}
        
        {filteredThreads.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p>No posts yet in this phase.</p>
            <p className="text-sm mt-1">Be the first to share!</p>
          </div>
        )}
      </div>
    </div>
  );
}
