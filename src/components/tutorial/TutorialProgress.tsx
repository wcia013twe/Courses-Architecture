import React from 'react';
import { cn } from '@/lib/utils';

interface TutorialProgressProps {
  currentStep: number;
  totalSteps: number;
  className?: string;
}

export function TutorialProgress({ currentStep, totalSteps, className }: TutorialProgressProps) {
  return (
    <div className={cn('flex items-center gap-2 text-sm text-muted-foreground tutorial-progress-update', className)}>
      <span className="font-semibold text-gold">
        {currentStep}/{totalSteps}
      </span>
      <div className="flex gap-1">
        {Array.from({ length: totalSteps }).map((_, index) => (
          <div
            key={index}
            className={cn(
              'h-1.5 rounded-full transition-all duration-300',
              index < currentStep
                ? 'w-6 bg-gold shadow-[0_0_8px_rgba(217,183,109,0.4)]'
                : index === currentStep - 1
                ? 'w-8 bg-gold shadow-[0_0_12px_rgba(217,183,109,0.6)]'
                : 'w-4 bg-muted'
            )}
          />
        ))}
      </div>
    </div>
  );
}
