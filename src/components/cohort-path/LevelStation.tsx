import { Level, CohortMember } from '@/types/platform';
import { cn } from '@/lib/utils';
import { Lock, Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { PeerCluster } from './PeerCluster';

interface LevelStationProps {
  level: Level;
  members: CohortMember[];
  isActive: boolean;
  isCompleted: boolean;
  isLocked: boolean;
  onAction: () => void;
  onMemberClick?: (memberId: string) => void;
}

export function LevelStation({ 
  level, 
  members, 
  isActive, 
  isCompleted, 
  isLocked, 
  onAction,
  onMemberClick
}: LevelStationProps) {
  const totalProgress = Math.round((level.learningProgress + level.executionProgress) / 2);

  // Progress ring calculations - desktop
  const radius = 42;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (totalProgress / 100) * circumference;

  // Progress ring calculations - mobile (smaller radius to fit 64x64 container)
  const mobileRadius = 26;
  const mobileCircumference = 2 * Math.PI * mobileRadius;
  const mobileProgressOffset = mobileCircumference - (totalProgress / 100) * mobileCircumference;

  const getActionLabel = () => {
    if (isCompleted) return 'Review Build';
    if (isActive) return 'Continue Building';
    if (isLocked) return 'Complete Prior';
    return 'Begin Building';
  };

  return (
    <div 
      className={cn(
        "relative py-4 md:py-8",
        isLocked && "opacity-60"
      )}
      style={{
        transform: isLocked ? 'scale(0.98)' : 'scale(1)',
        transition: 'transform 0.3s ease, opacity 0.3s ease'
      }}
    >
      {/* Mobile: Horizontal card layout */}
      <div className="flex items-center gap-3 md:hidden">
        {/* Station Node - smaller on mobile */}
        <div className="relative flex-shrink-0">
          <div
            className={cn(
              "relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300",
              isCompleted && "ring-2 ring-emerald-500 ring-offset-1 ring-offset-background",
              isActive && !isCompleted && "ring-2 ring-offset-1 ring-offset-background",
              isLocked && "ring-1 ring-border/40"
            )}
            style={{
              ...(!isCompleted && isActive ? { '--tw-ring-color': 'hsl(43 79% 41%)' } as React.CSSProperties : {})
            }}
          >
            {/* Active level glow */}
            {isActive && !isCompleted && (
              <div 
                className="absolute -inset-2 rounded-full blur-md pointer-events-none"
                style={{ backgroundColor: 'hsla(43, 79%, 41%, 0.15)' }}
              />
            )}

            {/* Progress ring for active levels - mobile */}
            {isActive && !isCompleted && (
              <svg className="absolute inset-0 -rotate-90 w-16 h-16">
                <circle
                  cx="32"
                  cy="32"
                  r={mobileRadius}
                  fill="none"
                  stroke="hsl(var(--muted))"
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx="32"
                  cy="32"
                  r={mobileRadius}
                  fill="none"
                  stroke="hsl(43 79% 41%)"
                  strokeWidth={strokeWidth}
                  strokeDasharray={mobileCircumference}
                  strokeDashoffset={mobileProgressOffset}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              </svg>
            )}

            {/* Inner core circle - mobile */}
            <div
              className={cn(
                "relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300",
                isCompleted && "bg-emerald-500",
                isActive && !isCompleted && "bg-card border-2",
                !isCompleted && !isActive && !isLocked && "bg-card border border-border",
                isLocked && "bg-muted/40 border border-border/40"
              )}
              style={{
                ...(!isCompleted && isActive ? { borderColor: 'hsl(43 79% 41%)' } : {})
              }}
            >
              {isCompleted ? (
                <Check className="w-5 h-5 text-white" strokeWidth={3} />
              ) : isLocked ? (
                <Lock className="w-4 h-4 text-muted-foreground/50" />
              ) : (
                <div className="text-center">
                  <span 
                    className={cn(
                      "font-serif font-bold text-lg",
                      !isActive && "text-foreground"
                    )}
                    style={isActive ? { color: 'hsl(43 79% 41%)' } : {}}
                  >
                    {level.id}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content card - mobile */}
        <div className={cn(
          "flex-1 bg-card border border-border rounded-xl p-3 shadow-sm min-w-0"
        )}>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className={cn(
                "text-[9px] font-semibold uppercase tracking-wider mb-0.5",
                isCompleted ? "text-amber-600" : isActive ? "text-amber-600" : "text-muted-foreground/50"
              )}>
                Phase {level.id}
              </p>
              <h4 className={cn(
                "font-serif text-sm font-semibold leading-tight truncate",
                isLocked && "text-muted-foreground/50"
              )}>
                {level.name}
              </h4>
            </div>

            {/* CTA Button - compact on mobile */}
            <Button
              onClick={onAction}
              disabled={isLocked}
              size="sm"
              className={cn(
                "h-7 px-3 text-[10px] font-semibold rounded-full transition-all duration-300 flex-shrink-0",
                (isCompleted || isActive) && !isLocked && "bg-emerald-500 text-white hover:bg-emerald-600",
                !isCompleted && !isActive && !isLocked && "bg-emerald-500/80 text-white hover:bg-emerald-500",
                isLocked && "bg-muted/30 text-muted-foreground/50 border border-border/30 cursor-not-allowed"
              )}
            >
              {isLocked ? <Lock className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
            </Button>
          </div>

          {/* Progress Bars - Mobile */}
          {!isLocked && (
            <div className="grid grid-cols-2 gap-2 mt-2 px-1">
              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="text-muted-foreground font-medium">Learning</span>
                  <span className={cn(
                    "font-bold",
                    level.learningProgress === 100 ? "text-gold" : "text-foreground"
                  )}>
                    {level.learningProgress}%
                  </span>
                </div>
                <Progress value={level.learningProgress} variant="learning" className="h-1.5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="text-muted-foreground font-medium">Execution</span>
                  <span className={cn(
                    "font-bold",
                    level.executionProgress === 100 ? "text-gold" : "text-foreground"
                  )}>
                    {level.executionProgress}%
                  </span>
                </div>
                <Progress value={level.executionProgress} variant="execution" className="h-1.5" />
              </div>
            </div>
          )}

          {/* Peer count on mobile */}
          {members.length > 0 && !isLocked && (
            <p className="text-[9px] text-muted-foreground mt-2 flex items-center gap-1">
              <span className="flex -space-x-1">
                {members.slice(0, 2).map((m) => (
                  <div 
                    key={m.id}
                    className="w-4 h-4 rounded-full bg-muted border border-background overflow-hidden"
                  >
                    {m.avatar ? (
                      <img src={m.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[8px] flex items-center justify-center h-full">{m.name.charAt(0)}</span>
                    )}
                  </div>
                ))}
              </span>
              {members.length} operator{members.length !== 1 ? 's' : ''} here
            </p>
          )}
        </div>
      </div>

      {/* Desktop: Original 3-column grid layout */}
      <div className="hidden md:grid grid-cols-[1fr_auto_1fr] items-center gap-8">
        {/* Left: Peer Cluster */}
        <div className="flex justify-end">
          {members.length > 0 && !isLocked && (
            <PeerCluster
              members={members}
              maxVisible={2}
              isActive={isActive}
              isCompleted={isCompleted}
              onMemberClick={onMemberClick}
            />
          )}
        </div>

        {/* Center: Station Node */}
        <div className="relative flex-shrink-0">
          {/* Station shadow for depth */}
          <div 
            className={cn(
              "absolute inset-0 rounded-full transition-all duration-300",
              isActive && "shadow-[0_8px_32px_-8px_rgba(34,197,94,0.4)]",
              isCompleted && "shadow-[0_4px_16px_-4px_rgba(34,197,94,0.25)]",
              !isLocked && !isActive && !isCompleted && "shadow-[0_4px_12px_-4px_rgba(0,0,0,0.1)]"
            )}
          />

          {/* Outer container with status ring */}
          <div
            className={cn(
              "relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300",
              isCompleted && "ring-2 ring-emerald-500 ring-offset-2 ring-offset-background",
              isActive && !isCompleted && "ring-2 ring-offset-2 ring-offset-background",
              isLocked && "ring-1 ring-border/40"
            )}
            style={{
              ...(!isCompleted && isActive ? { '--tw-ring-color': 'hsl(43 79% 41%)' } as React.CSSProperties : {})
            }}
          >
            {/* Active level glow halo */}
            {isActive && !isCompleted && (
              <div 
                className="absolute -inset-3 rounded-full blur-md pointer-events-none"
                style={{ backgroundColor: 'hsla(43, 79%, 41%, 0.15)' }}
              />
            )}

            {/* Progress ring for active levels */}
            {isActive && !isCompleted && (
              <svg className="absolute inset-0 -rotate-90 w-24 h-24">
                {/* Background circle */}
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="hsl(var(--muted))"
                  strokeWidth={strokeWidth}
                />
                {/* Progress circle */}
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="hsl(43 79% 41%)"
                  strokeWidth={strokeWidth}
                  strokeDasharray={circumference}
                  strokeDashoffset={progressOffset}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              </svg>
            )}

            {/* Inner core circle */}
            <div
              className={cn(
                "relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300",
                isCompleted && "bg-emerald-500",
                isActive && !isCompleted && "bg-card border-2",
                !isCompleted && !isActive && !isLocked && "bg-card border border-border",
                isLocked && "bg-muted/40 border border-border/40"
              )}
              style={{
                ...(!isCompleted && isActive ? { borderColor: 'hsl(43 79% 41%)' } : {})
              }}
            >
              {isCompleted ? (
                <Check className="w-7 h-7 text-white" strokeWidth={3} />
              ) : isLocked ? (
                <Lock className="w-5 h-5 text-muted-foreground/50" />
              ) : (
                <div className="text-center">
                  <span 
                    className={cn(
                      "font-serif font-bold text-2xl",
                      !isActive && "text-foreground"
                    )}
                    style={isActive ? { color: 'hsl(43 79% 41%)' } : {}}
                  >
                    {level.id}
                  </span>
                  {isActive && (
                    <p 
                      className="text-[10px] font-semibold -mt-1"
                      style={{ color: 'hsl(43 79% 41%)' }}
                    >
                      {totalProgress}%
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Content and CTA in white box */}
        <div className="flex flex-col items-start min-w-0">
          <div className={cn(
            "bg-card border border-border rounded-xl p-4 shadow-sm transition-all duration-300",
            isActive && "border-border shadow-sm",
            isCompleted && "border-border"
          )}>
            {/* Level info */}
            <div className="mb-3">
              <p className={cn(
                "text-[10px] font-semibold uppercase tracking-wider mb-0.5",
                isCompleted ? "text-amber-600" : isActive ? "text-amber-600" : "text-muted-foreground/50"
              )}>
                Phase {level.id}
              </p>
              <h4 className={cn(
                "font-serif text-lg md:text-xl font-semibold leading-tight",
                isLocked && "text-muted-foreground/50"
              )}>
                {level.name}
              </h4>
            </div>

            {/* Progress Bars - Desktop */}
            {!isLocked && (
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-medium">Learning</span>
                    <span className={cn(
                      "font-bold",
                      level.learningProgress === 100 ? "text-gold" : "text-foreground"
                    )}>
                      {level.learningProgress}%
                    </span>
                  </div>
                  <Progress value={level.learningProgress} variant="learning" className="h-2" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-medium">Execution</span>
                    <span className={cn(
                      "font-bold",
                      level.executionProgress === 100 ? "text-gold" : "text-foreground"
                    )}>
                      {level.executionProgress}%
                    </span>
                  </div>
                  <Progress value={level.executionProgress} variant="execution" className="h-2" />
                </div>
              </div>
            )}

            {/* CTA Button */}
            <Button
              onClick={onAction}
              disabled={isLocked}
              size="sm"
              className={cn(
                "h-8 px-4 text-[11px] font-semibold uppercase tracking-wide rounded-full transition-all duration-300",
                (isCompleted || isActive) && !isLocked && "bg-emerald-500 text-white hover:bg-emerald-600 shadow-[0_2px_8px_-2px_rgba(34,197,94,0.4)]",
                !isCompleted && !isActive && !isLocked && "bg-emerald-500/80 text-white hover:bg-emerald-500",
                isLocked && "bg-muted/30 text-muted-foreground/50 border border-border/30 cursor-not-allowed"
              )}
            >
              {getActionLabel()}
              {!isLocked && <ArrowRight className="w-3.5 h-3.5 ml-1.5" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}