import { CohortMember } from '@/types/platform';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface PeerStackProps {
  members: CohortMember[];
  maxVisible?: number;
  variant: 'active' | 'completed' | 'default';
  size?: 'sm' | 'md';
}

export function PeerStack({ members, maxVisible = 4, variant, size = 'md' }: PeerStackProps) {
  if (members.length === 0) return null;

  const visibleMembers = members.slice(0, maxVisible);
  const overflow = members.length - maxVisible;
  
  const sizeClasses = size === 'sm' ? 'w-6 h-6' : 'w-7 h-7';
  const textSize = size === 'sm' ? 'text-[9px]' : 'text-[10px]';
  const spacing = size === 'sm' ? '-space-x-2' : '-space-x-2.5';
  
  const getBorderColor = () => {
    switch (variant) {
      case 'active':
        return 'border-gold';
      case 'completed':
        return 'border-emerald-600';
      default:
        return 'border-muted-foreground/30';
    }
  };

  const getPlaceholderBg = () => {
    switch (variant) {
      case 'active':
        return 'bg-gold/20 text-gold';
      case 'completed':
        return 'bg-emerald-600/20 text-emerald-500';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div className={cn('flex items-center', spacing)}>
        {visibleMembers.map((member, i) => (
          <Tooltip key={member.id}>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  sizeClasses,
                  'rounded-full border-2 bg-card overflow-hidden cursor-pointer hover:scale-110 transition-transform',
                  getBorderColor()
                )}
                style={{ zIndex: maxVisible - i }}
              >
                {member.avatar ? (
                  <img 
                    src={member.avatar} 
                    alt={member.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className={cn(
                    'w-full h-full flex items-center justify-center font-bold',
                    textSize,
                    getPlaceholderBg()
                  )}>
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {member.name}
            </TooltipContent>
          </Tooltip>
        ))}
        
        {overflow > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  sizeClasses,
                  'rounded-full border-2 flex items-center justify-center font-bold cursor-pointer hover:scale-110 transition-transform',
                  textSize,
                  getBorderColor(),
                  getPlaceholderBg()
                )}
                style={{ zIndex: 0 }}
              >
                +{overflow}
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {overflow} more {overflow === 1 ? 'peer' : 'peers'}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  );
}
