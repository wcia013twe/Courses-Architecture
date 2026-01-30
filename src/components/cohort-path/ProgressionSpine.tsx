import { Level } from '@/types/platform';
import { cn } from '@/lib/utils';

interface ProgressionSpineProps {
  levels: Level[];
  currentLevelId: number;
}

export function ProgressionSpine({ levels, currentLevelId }: ProgressionSpineProps) {
  const nodeSpacing = 160; // px between nodes
  const totalHeight = (levels.length - 1) * nodeSpacing;

  return (
    <div 
      className="absolute left-1/2 -translate-x-1/2 top-0 w-px"
      style={{ height: `${totalHeight}px` }}
    >
      {levels.map((level, index) => {
        if (index === levels.length - 1) return null;
        
        const isCompleted = level.isCompleted || currentLevelId > level.id;
        const isActive = level.id === currentLevelId;
        const nextLevel = levels[index + 1];
        const isNextLocked = !nextLevel?.isUnlocked;

        return (
          <div
            key={`spine-${level.id}`}
            className="absolute left-0 w-full"
            style={{ top: `${index * nodeSpacing + 40}px`, height: `${nodeSpacing - 40}px` }}
          >
            <div
              className={cn(
                "w-full h-full",
                isCompleted || isActive
                  ? "bg-gradient-to-b from-border/60 to-border/40"
                  : isNextLocked
                    ? "border-l border-dashed border-border/30"
                    : "bg-border/30"
              )}
              style={{
                width: isCompleted || isActive ? '2px' : '1px',
                marginLeft: isCompleted || isActive ? '-0.5px' : '0',
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
