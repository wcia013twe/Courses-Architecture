import { Level } from "@/types/platform";
import { cn } from "@/lib/utils";
import { Lock, Check } from "lucide-react";
import { motion } from "framer-motion";

interface ProgressNodeProps {
  level: Level;
  members: unknown[]; // Keep for compatibility but not used
  isActive: boolean;
  isCompleted: boolean;
  isLocked: boolean;
  onClick: () => void;
  isMobile: boolean;
  index: number;
  totalLevels: number;
}

export function ProgressNode({ level, isActive, isCompleted, isLocked, onClick, isMobile, index }: ProgressNodeProps) {
  const totalProgress = Math.round((level.learningProgress + level.executionProgress) / 2);

  // Node sizes - larger overall, even larger when active
  const getNodeSize = () => {
    if (isMobile) {
      return isActive ? "w-24 h-24" : "w-20 h-20";
    }
    return isActive ? "w-28 h-28" : "w-24 h-24";
  };

  // S-curve horizontal offset based on index
  const getHorizontalOffset = () => {
    // Create S-curve pattern: alternating left/right with smooth wave
    const amplitude = isMobile ? 40 : 60; // pixels
    const offset = Math.sin((index * Math.PI) / 2) * amplitude;
    return offset;
  };

  // Outer glow for active node
  const getGlowStyle = () => {
    if (!isActive || isCompleted) return {};
    return {
      boxShadow: "0 0 24px hsl(43 75% 41% / 0.5), 0 0 48px hsl(43 75% 41% / 0.25)",
    };
  };

  return (
    <div
      className="flex flex-col items-center transition-transform duration-300"
      style={{ transform: `translateX(${getHorizontalOffset()}px)` }}
    >
      {/* Level name */}
      <p
        className={cn(
          "text-sm md:text-base font-semibold mb-3 text-center max-w-[160px] leading-tight",
          isCompleted && "text-emerald-600 opacity-80",
          isActive && "text-gold font-bold text-base md:text-lg",
          isLocked && "text-muted-foreground/40",
          !isCompleted && !isActive && !isLocked && "text-muted-foreground",
        )}
      >
        {level.name}
      </p>

      {/* Node button */}
      <button
        onClick={onClick}
        disabled={isLocked}
        className={cn(
          "relative rounded-full flex items-center justify-center transition-all duration-300",
          getNodeSize(),
          // Completed: muted forest green
          isCompleted && "bg-emerald-700 border-2 border-gold",
          // Active: gold with glow
          isActive && !isCompleted && "bg-gold border-2 border-gold",
          // Locked: muted
          isLocked && "bg-muted/30 border border-border",
          // Unlocked but not active
          !isCompleted && !isActive && !isLocked && "bg-card border-2 border-gold/40",
          // Interactions
          !isLocked && "hover:scale-105 cursor-pointer",
          isLocked && "cursor-not-allowed",
        )}
        style={getGlowStyle()}
      >
        {/* Active pulsing ring */}
        {isActive && !isCompleted && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-gold"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.8, 0, 0.8],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        )}

        {/* Inner content */}
        {isCompleted ? (
          <Check className={cn("text-emerald-100", isMobile ? "w-6 h-6" : "w-7 h-7")} strokeWidth={3} />
        ) : isLocked ? (
          <Lock className={cn("text-muted-foreground/40", isMobile ? "w-5 h-5" : "w-6 h-6")} />
        ) : (
          <div className="flex flex-col items-center justify-center">
            <span
              className={cn(
                "font-serif font-bold",
                isActive ? "text-primary-foreground" : "text-foreground",
                isMobile ? "text-xl" : "text-2xl",
              )}
            >
              {level.id}
            </span>
            {/* Progress inside active node */}
            {isActive && (
              <span className={cn("font-bold text-primary-foreground/90", isMobile ? "text-[10px]" : "text-xs")}>
                {totalProgress}%
              </span>
            )}
          </div>
        )}
      </button>
    </div>
  );
}
