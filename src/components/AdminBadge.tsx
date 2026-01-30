/**
 * AdminBadge Component
 *
 * Shows "ADMIN" badge in top-left corner when user has admin privileges
 * Clickable to toggle admin view on/off
 */

import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useAdminView } from '@/contexts/AdminViewContext';
import { Shield, ShieldOff } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function AdminBadge() {
  const { data: isAdmin, isLoading } = useAdminAuth();
  const { isAdminViewEnabled, toggleAdminView } = useAdminView();

  // Don't show anything while loading or if not admin
  if (isLoading || !isAdmin) {
    return null;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={toggleAdminView}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md backdrop-blur-sm border shadow-lg transition-all hover:scale-105 active:scale-95 ${
            isAdminViewEnabled
              ? 'bg-purple-600/90 border-purple-500/50'
              : 'bg-gray-600/90 border-gray-500/50'
          }`}
        >
          {isAdminViewEnabled ? (
            <Shield className="w-3.5 h-3.5 text-white" />
          ) : (
            <ShieldOff className="w-3.5 h-3.5 text-white" />
          )}
          <span className="text-white font-bold text-sm tracking-wide">
            {isAdminViewEnabled ? 'ADMIN' : 'USER'}
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <p>
          {isAdminViewEnabled
            ? 'Click to hide admin tools'
            : 'Click to show admin tools'}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}
