import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Level, UserProfile } from '@/types/platform';
import { useTutorial } from '@/hooks/useTutorial';
import {
  LayoutDashboard, Users,
  BookOpen, HelpCircle, X, ChevronDown, ExternalLink,
  Podcast, Award, UsersRound, Route, MessageSquare, Settings, LogOut, BookOpenCheck,
  ClipboardCheck, BarChart3, Megaphone
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Logo from '@/components/Logo';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { HelpSupportDialog } from '@/components/HelpSupportDialog';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useAdminSubmissions } from '@/hooks/useAdminSubmissions';
import { useAdminView } from '@/contexts/AdminViewContext';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface SidebarProps {
  user: UserProfile;
  levels: Level[];
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { id: 'journey', label: 'Journey Map', icon: Route, path: '/journey' },
  { id: 'journal', label: 'My Journal', icon: BookOpenCheck, path: '/journal' },
  // { id: 'feed', label: 'Community Feed', icon: MessageSquare, path: '/feed' },
];

const resourceLinks = [
  { label: 'Skool Community', icon: UsersRound, url: 'https://www.skool.com/transitional-housing-maximized/', external: true },
  { label: 'Teams', icon: Users, url: null, disabled: true },
  { label: 'Podcast', icon: Podcast, url: 'https://youtube.com/@tonitwade', external: true },
  { label: 'Certifications', icon: Award, url: '/certifications', external: false },
];

export function Sidebar({ user, isOpen, onClose }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut, user: authUser } = useAuth();
  const [moreExpanded, setMoreExpanded] = useState(false);
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  const { isActive: tutorialActive } = useTutorial();

  // Admin auth check
  const { data: isAdmin } = useAdminAuth();
  const { isAdminViewEnabled } = useAdminView();

  // Only fetch submissions if user is admin (prevents unauthorized API calls)
  const { data: pendingSubmissions } = useAdminSubmissions({
    status: 'submitted',
    enabled: isAdmin === true, // Explicitly check for true (not truthy)
  });
  const pendingCount = pendingSubmissions?.length || 0;

  // Only show admin tools if user is admin AND admin view is enabled
  const showAdminTools = isAdmin && isAdminViewEnabled;

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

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
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-200"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-0 bottom-0 w-72 bg-sidebar bg-[#1c1e24]",
        tutorialActive ? "z-[101]" : "z-50",
        "transform transition-transform duration-300 ease-out lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full",
        "flex flex-col"
      )}>
        {/* Close Button (Mobile) */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 hover:bg-sidebar-accent rounded-md lg:hidden transition-colors duration-150"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Logo */}
        <div className="pb-5 w-full pl-6" data-tutorial-id="nav-logo">
          <Logo size="3xl" className=''/>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-5 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              onClick={onClose}
              data-tutorial-id={`nav-${item.id}`}
              className={cn(
                "relative w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                isActive(item.path)
                  ? "text-sidebar-primary-foreground bg-sidebar-accent/50 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-0.5 before:bg-gold before:rounded-full"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground"
              )}
            >
              <item.icon className="w-4.5 h-4.5 flex-shrink-0" />
              {item.label}
            </Link>
          ))}

           {/* Resources Section */}
          <div className="">
            <button
              data-tutorial-id="nav-resources"
              onClick={() => setMoreExpanded(!moreExpanded)}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground transition-all duration-150"
            >
              <span className="flex items-center gap-3">
                <BookOpen className="w-4.5 h-4.5 flex-shrink-0" />
                Resources
              </span>
              <ChevronDown className={cn(
                "w-4 h-4 transition-transform",
                moreExpanded && "rotate-180"
              )} />
            </button>

            {moreExpanded && (
              <div className="mt-1 space-y-1 pl-4" data-tutorial-id="nav-resources-expanded">
                {resourceLinks.map((link) => {
                  if (link.disabled) {
                    return (
                      <span
                        key={link.label}
                        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-sidebar-foreground/40 cursor-not-allowed"
                      >
                        <link.icon className="w-4 h-4" />
                        {link.label}
                        <span className="ml-auto text-xs opacity-50">Coming Soon</span>
                      </span>
                    );
                  }

                  if (link.external) {
                    return (
                      <a
                        key={link.label}
                        href={link.url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-sidebar-foreground/60 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground transition-all duration-150"
                      >
                        <link.icon className="w-4 h-4" />
                        {link.label}
                        <ExternalLink className="w-3 h-3 ml-auto opacity-50" />
                      </a>
                    );
                  }

                  return (
                    <Link
                      key={link.label}
                      to={link.url!}
                      onClick={onClose}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-sidebar-foreground/60 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground transition-all duration-150"
                    >
                      <link.icon className="w-4 h-4" />
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Admin Section - Only visible when admin view is enabled */}
          {showAdminTools && (
            <>
              <Separator className="my-2 bg-sidebar-border" />
              <div className="px-4 py-2">
                <h3 className="text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider">
                  Admin Tools
                </h3>
              </div>
              <Link
                to="/admin/review"
                onClick={onClose}
                className={cn(
                  "relative w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                  isActive('/admin/review')
                    ? "text-sidebar-primary-foreground bg-sidebar-accent/50 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-0.5 before:bg-gold before:rounded-full"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground"
                )}
              >
                <ClipboardCheck className="w-4.5 h-4.5 flex-shrink-0" />
                Review Queue
                {pendingCount > 0 && (
                  <Badge variant="secondary" className="ml-auto bg-blue-500 text-white text-xs">
                    {pendingCount}
                  </Badge>
                )}
              </Link>
              <Link
                to="/admin/users"
                onClick={onClose}
                className={cn(
                  "relative w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                  isActive('/admin/users')
                    ? "text-sidebar-primary-foreground bg-sidebar-accent/50 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-0.5 before:bg-gold before:rounded-full"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground"
                )}
              >
                <Users className="w-4.5 h-4.5 flex-shrink-0" />
                User Lookup
              </Link>
              <Link
                to="/admin/stats"
                onClick={onClose}
                className={cn(
                  "relative w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                  isActive('/admin/stats')
                    ? "text-sidebar-primary-foreground bg-sidebar-accent/50 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-0.5 before:bg-gold before:rounded-full"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground"
                )}
              >
                <BarChart3 className="w-4.5 h-4.5 flex-shrink-0" />
                Cohort Stats
              </Link>
              <Link
                to="/admin/announcements"
                onClick={onClose}
                className={cn(
                  "relative w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                  isActive('/admin/announcements')
                    ? "text-sidebar-primary-foreground bg-sidebar-accent/50 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-0.5 before:bg-gold before:rounded-full"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground"
                )}
              >
                <Megaphone className="w-4.5 h-4.5 flex-shrink-0" />
                Announcements
              </Link>
            </>
          )}

        </nav>

        {/* Footer */}
        <div className="p-5 border-t border-sidebar-border space-y-0.5" data-tutorial-id="nav-footer">
          <Link
            to="/settings"
            onClick={onClose}
            className={cn(
              "relative w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
              isActive('/settings')
                ? "text-sidebar-primary-foreground bg-sidebar-accent/50 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-0.5 before:bg-gold before:rounded-full"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground"
            )}
          >
            <Settings className="w-4.5 h-4.5 flex-shrink-0" />
            Settings
          </Link>
          <button
            onClick={() => setHelpDialogOpen(true)}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/50 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground transition-all duration-150"
          >
            <HelpCircle className="w-4.5 h-4.5 flex-shrink-0" />
            Help & Support
          </button>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-destructive/80 hover:bg-destructive/10 hover:text-destructive transition-all duration-150"
          >
            <LogOut className="w-4.5 h-4.5 flex-shrink-0" />
            Sign Out
          </button>
        </div>

        {/* Help & Support Dialog */}
        <HelpSupportDialog
          open={helpDialogOpen}
          onOpenChange={setHelpDialogOpen}
          userName={user.name}
          userEmail={authUser?.email}
        />
      </aside>
    </>
  );
}
