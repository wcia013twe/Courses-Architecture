import { CohortMember } from '@/types/platform';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface PeerClusterProps {
  members: CohortMember[];
  maxVisible?: number;
  isActive?: boolean;
  isCompleted?: boolean;
  onMemberClick?: (memberId: string) => void;
}

export function PeerCluster({ 
  members, 
  maxVisible = 2, 
  isActive = false,
  isCompleted = false,
  onMemberClick 
}: PeerClusterProps) {
  if (members.length === 0) return null;

  const visibleMembers = members.slice(0, maxVisible);
  const overflowCount = Math.max(0, members.length - maxVisible);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex flex-col items-center gap-2">
        {/* Horizontal avatar stack */}
        <div className="flex -space-x-2">
          {visibleMembers.map((member, index) => (
            <Tooltip key={member.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onMemberClick?.(member.id)}
                  className={cn(
                    "w-8 h-8 rounded-full border-2 overflow-hidden transition-all duration-200",
                    "hover:scale-110 hover:z-10 focus:outline-none focus:ring-2 focus:ring-gold/50",
                    "shadow-[0_2px_6px_-2px_rgba(0,0,0,0.12)]",
                    isActive ? "border-gold/60" : isCompleted ? "border-gold/40" : "border-border"
                  )}
                  style={{ zIndex: maxVisible - index }}
                >
                  {member.avatar ? (
                    <img 
                      src={member.avatar} 
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className={cn(
                      "w-full h-full flex items-center justify-center text-xs font-bold",
                      isActive ? "bg-gold/20 text-gold" : "bg-muted text-muted-foreground"
                    )}>
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <p className="font-semibold">{member.name}</p>
                <p className="text-muted-foreground text-[10px]">
                  {member.currentLevel > 4 ? 'Operating' : 'Aspiring'} Operator
                </p>
              </TooltipContent>
            </Tooltip>
          ))}

          {/* Overflow indicator */}
          {overflowCount > 0 && (
            <div
              className={cn(
                "w-8 h-8 rounded-full border-2 flex items-center justify-center text-[10px] font-bold",
                "shadow-[0_2px_6px_-2px_rgba(0,0,0,0.12)]",
                isActive ? "border-gold/60 bg-gold/10 text-gold" : "border-border bg-muted text-muted-foreground"
              )}
              style={{ zIndex: 0 }}
            >
              +{overflowCount}
            </div>
          )}
        </div>

        {/* Label */}
        <p className="text-[10px] text-muted-foreground whitespace-nowrap">
          {members.length} {members.length === 1 ? 'operator' : 'operators'} here
        </p>
      </div>
    </TooltipProvider>
  );
}
