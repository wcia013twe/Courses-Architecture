import { useMemo } from 'react';

interface JourneyPathProps {
  levelCount: number;
  activeIndex: number;
  isMobile: boolean;
}

export function JourneyPath({ levelCount, activeIndex, isMobile }: JourneyPathProps) {
  const segmentHeight = 100; // Reduced from 140px for tighter spacing
  const totalHeight = levelCount * segmentHeight;
  const offsetAmount = isMobile ? 0 : 50; // No offset on mobile, tighter curve on desktop
  
  const { completedPath, remainingPath } = useMemo(() => {
    // Build path coordinates for each node
    const points: { x: number; y: number }[] = [];
    
    for (let i = 0; i < levelCount; i++) {
      const y = i * segmentHeight + segmentHeight / 2;
      const xOffset = isMobile 
        ? 50 
        : (i % 2 === 0 ? 50 - offsetAmount * 0.3 : 50 + offsetAmount * 0.3);
      points.push({ x: xOffset, y });
    }
    
    // Generate smooth curve through points
    const generatePath = (pts: { x: number; y: number }[]) => {
      if (pts.length < 2) return '';
      
      let path = `M ${pts[0].x} ${pts[0].y}`;
      
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const midY = (prev.y + curr.y) / 2;
        
        // Quadratic bezier for smooth curves
        path += ` Q ${prev.x} ${midY}, ${curr.x} ${curr.y}`;
      }
      
      return path;
    };
    
    // Split path at active index
    const completedPoints = points.slice(0, activeIndex + 1);
    const remainingPoints = points.slice(activeIndex);
    
    return {
      completedPath: generatePath(completedPoints),
      remainingPath: generatePath(remainingPoints),
    };
  }, [levelCount, activeIndex, isMobile, offsetAmount, segmentHeight]);

  return (
    <svg
      className="absolute inset-0 w-full pointer-events-none"
      style={{ height: totalHeight }}
      viewBox={`0 0 100 ${totalHeight}`}
      preserveAspectRatio="none"
    >
      <defs>
        {/* Gradient for completed path */}
        <linearGradient id="completedGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="hsl(152 80% 28%)" /> {/* emerald-700 */}
          <stop offset="100%" stopColor="hsl(152 70% 35%)" />
        </linearGradient>
      </defs>
      
      {/* Remaining path (dashed gray) */}
      {remainingPath && (
        <path
          d={remainingPath}
          fill="none"
          stroke="hsl(0 0% 40%)"
          strokeWidth="0.8"
          strokeDasharray="3 3"
          className="opacity-40"
        />
      )}
      
      {/* Completed path (solid green) */}
      {completedPath && (
        <path
          d={completedPath}
          fill="none"
          stroke="url(#completedGradient)"
          strokeWidth="1"
          strokeLinecap="round"
          className="opacity-90"
        />
      )}
    </svg>
  );
}
