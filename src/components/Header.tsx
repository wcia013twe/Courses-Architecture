import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfile } from '@/types/platform';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Menu, Bell, Megaphone, Inbox, ExternalLink, LogOut, Flame, User, Settings } from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import Logo from '@/components/Logo';
import { useAuth } from '@/hooks/useAuth';
import { useAnnouncements } from '@/hooks/useAnnouncements';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  user: UserProfile;
  onMenuClick?: () => void;
}

const STORAGE_KEY = 'thh_announcement_reads';
const MAX_ANNOUNCEMENTS = 10;

// Helper functions for localStorage
function getReadAnnouncementIds(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading announcement reads from localStorage:', error);
    return [];
  }
}

function markAnnouncementsAsRead(announcementIds: string[]): void {
  try {
    const existingReads = getReadAnnouncementIds();
    const newReads = [...new Set([...existingReads, ...announcementIds])];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newReads));
  } catch (error) {
    console.error('Error saving announcement reads to localStorage:', error);
  }
}

export function Header({ user, onMenuClick }: HeaderProps) {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { data: allAnnouncements, isLoading } = useAnnouncements();
  const [readAnnouncementIds, setReadAnnouncementIds] = useState<string[]>([]);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  // Load read announcement IDs from localStorage on mount
  useEffect(() => {
    setReadAnnouncementIds(getReadAnnouncementIds());
  }, []);

  // Get the most recent announcements (limit to 10)
  const announcements = allAnnouncements?.slice(0, MAX_ANNOUNCEMENTS) || [];

  // Check if there are any unread announcements
  const hasUnread = announcements.some(
    (announcement) => !readAnnouncementIds.includes(announcement.id)
  );

  // Mark all visible announcements as read when popover opens
  const handlePopoverOpenChange = (open: boolean) => {
    setIsPopoverOpen(open);

    if (open && announcements.length > 0) {
      const announcementIds = announcements.map((a) => a.id);
      markAnnouncementsAsRead(announcementIds);
      setReadAnnouncementIds(getReadAnnouncementIds());
    }
  };

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast.error('Failed to sign out');
    } else {
      toast.success('Signed out successfully');
      navigate('/', { replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border/60">
      <div className="container flex items-center justify-between h-14 px-4">
        {/* Left */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onMenuClick} className="lg:hidden -ml-2">
            <Menu className="w-5 h-5" />
          </Button>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {/* Day Streak */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-orange-500/5 border border-orange-500/10">
            <Flame className="w-3.5 h-3.5 text-orange-500/80" />
            <span className="text-orange-600 font-semibold text-xs tabular-nums">{user.streakDays || 0}</span>
            <span className="text-[11px] text-muted-foreground/60">day</span>
          </div>

          {/* Points */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-gold/5 border border-gold/10">
            <span className="text-gold font-semibold text-xs tabular-nums">{user.totalPoints.toLocaleString()}</span>
            <span className="text-[11px] text-muted-foreground/60">pts</span>
          </div>

          {/* Notifications */}
          <Popover open={isPopoverOpen} onOpenChange={handlePopoverOpenChange}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative h-8 w-8">
                <Bell className="w-4.5 h-4.5" />
                {hasUnread && !isLoading && (
                  <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-gold rounded-full ring-2 ring-background" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <div className="p-4 border-b border-border/60">
                <h4 className="font-semibold text-sm">Announcements</h4>
              </div>

              {isLoading ? (
                <div className="p-8 text-center">
                  <p className="text-sm text-muted-foreground">Loading...</p>
                </div>
              ) : announcements.length > 0 ? (
                <div className="max-h-80 overflow-y-auto">
                  {announcements.map((announcement) => {
                    const isUnread = !readAnnouncementIds.includes(announcement.id);
                    return (
                      <div
                        key={announcement.id}
                        className={cn(
                          "p-4 border-b border-border/40 last:border-0 hover:bg-muted/30 transition-colors duration-150",
                          isUnread && "bg-muted/20"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-7 h-7 rounded-md bg-muted flex items-center justify-center shrink-0">
                            <Megaphone className="w-3.5 h-3.5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-medium text-foreground">
                                {announcement.title}
                              </p>
                              {isUnread && (
                                <div className="w-1.5 h-1.5 rounded-full bg-gold shrink-0 mt-1.5" />
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {announcement.message}
                            </p>
                            <p className="text-[11px] text-muted-foreground/50 mt-1.5">
                              {formatDistanceToNow(new Date(announcement.created_at), {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Inbox className="w-9 h-9 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Nothing to see here</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">Check back later for updates</p>
                </div>
              )}
            </PopoverContent>
          </Popover>

          {/* Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-gold/40 focus:ring-offset-1 rounded-full transition-all duration-150">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={user.avatar} alt={user.name || 'Profile'} />
                  <AvatarFallback className="gradient-gold text-xs font-semibold text-white">
                  {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44 bg-popover z-50">
              <DropdownMenuItem className="cursor-default focus:bg-transparent hover:!bg-transparent pointer-events-none">
                <span className="font-medium text-sm">{user.name || 'User'}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigate('/profile')}
                className="cursor-pointer text-sm"
              >
                <User className="w-3.5 h-3.5 mr-2" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigate('/settings')}
                className="cursor-pointer text-sm"
              >
                <Settings className="w-3.5 h-3.5 mr-2" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <a
                  href="/legal#privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Read our Privacy Policy"
                  className="flex items-center justify-between cursor-pointer text-sm"
                >
                  Privacy
                  <ExternalLink className="w-3 h-3 text-muted-foreground/60" />
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a
                  href="/legal#terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Read our Terms and Conditions"
                  className="flex items-center justify-between cursor-pointer text-sm"
                >
                  Terms
                  <ExternalLink className="w-3 h-3 text-muted-foreground/60" />
                </a>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleSignOut}
                className="cursor-pointer text-destructive focus:text-destructive text-sm"
              >
                <LogOut className="w-3.5 h-3.5 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
