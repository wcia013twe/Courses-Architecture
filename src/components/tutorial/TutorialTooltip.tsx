import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { TutorialProgress } from './TutorialProgress';
import { TutorialStep } from '@/types/tutorial';

interface TutorialTooltipProps {
  step: TutorialStep;
  currentStepNumber: number;
  totalSteps: number;
  targetElement: HTMLElement | null;
  onNext: () => void;
  onSkip: () => void;
  showProgress?: boolean;
}

interface TooltipPosition {
  top: number;
  left: number;
  arrowPosition: 'top' | 'right' | 'bottom' | 'left' | 'none';
}

export function TutorialTooltip({
  step,
  currentStepNumber,
  totalSteps,
  targetElement,
  onNext,
  onSkip,
  showProgress = true,
}: TutorialTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<TooltipPosition>({
    top: 0,
    left: 0,
    arrowPosition: 'none',
  });

  useEffect(() => {
    if (!tooltipRef.current) return;

    const calculatePosition = () => {
      const tooltipRect = tooltipRef.current?.getBoundingClientRect();
      if (!tooltipRect) return;

      const padding = 16;
      const arrowSize = 12;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // For center position (no target element)
      if (!targetElement || step.tooltipPosition === 'center') {
        setPosition({
          top: (viewportHeight - tooltipRect.height) / 2,
          left: (viewportWidth - tooltipRect.width) / 2,
          arrowPosition: 'none',
        });
        return;
      }

      const targetRect = targetElement.getBoundingClientRect();
      const newPosition: TooltipPosition = {
        top: 0,
        left: 0,
        arrowPosition: step.tooltipPosition,
      };

      // Mobile: Default to bottom or center
      const isMobile = viewportWidth < 768;
      const preferredPosition = isMobile
        ? (step.tooltipPosition === 'center' ? 'center' : 'bottom')
        : step.tooltipPosition;

      // Calculate position based on preferred position
      switch (preferredPosition) {
        case 'right':
          newPosition.top = targetRect.top + (targetRect.height - tooltipRect.height) / 2;
          newPosition.left = targetRect.right + padding + arrowSize;
          newPosition.arrowPosition = 'left'; // Arrow points left towards the sidebar

          // Check if it fits, otherwise try left
          if (newPosition.left + tooltipRect.width > viewportWidth - padding) {
            newPosition.left = targetRect.left - tooltipRect.width - padding - arrowSize;
            newPosition.arrowPosition = 'right'; // Arrow points right towards the sidebar
          }
          break;

        case 'left':
          newPosition.top = targetRect.top + (targetRect.height - tooltipRect.height) / 2;
          newPosition.left = targetRect.left - tooltipRect.width - padding - arrowSize;
          newPosition.arrowPosition = 'right'; // Arrow points right towards the target

          // Check if it fits, otherwise try right
          if (newPosition.left < padding) {
            newPosition.left = targetRect.right + padding + arrowSize;
            newPosition.arrowPosition = 'left'; // Arrow points left towards the target
          }
          break;

        case 'bottom':
          newPosition.top = targetRect.bottom + padding + arrowSize;
          newPosition.left = targetRect.left + (targetRect.width - tooltipRect.width) / 2;
          newPosition.arrowPosition = 'top'; // Arrow points up towards the target

          // Check if it fits, otherwise try top
          if (newPosition.top + tooltipRect.height > viewportHeight - padding) {
            newPosition.top = targetRect.top - tooltipRect.height - padding - arrowSize;
            newPosition.arrowPosition = 'bottom'; // Arrow points down towards the target
          }

          // Adjust horizontal position if needed
          if (newPosition.left < padding) {
            newPosition.left = padding;
          } else if (newPosition.left + tooltipRect.width > viewportWidth - padding) {
            newPosition.left = viewportWidth - tooltipRect.width - padding;
          }
          break;

        case 'top':
          newPosition.top = targetRect.top - tooltipRect.height - padding - arrowSize;
          newPosition.left = targetRect.left + (targetRect.width - tooltipRect.width) / 2;
          newPosition.arrowPosition = 'bottom'; // Arrow points down towards the target

          // Check if it fits, otherwise try bottom
          if (newPosition.top < padding) {
            newPosition.top = targetRect.bottom + padding + arrowSize;
            newPosition.arrowPosition = 'top'; // Arrow points up towards the target
          }

          // Adjust horizontal position if needed
          if (newPosition.left < padding) {
            newPosition.left = padding;
          } else if (newPosition.left + tooltipRect.width > viewportWidth - padding) {
            newPosition.left = viewportWidth - tooltipRect.width - padding;
          }
          break;
      }

      // Ensure tooltip is within viewport bounds
      newPosition.top = Math.max(padding, Math.min(newPosition.top, viewportHeight - tooltipRect.height - padding));
      newPosition.left = Math.max(padding, Math.min(newPosition.left, viewportWidth - tooltipRect.width - padding));

      setPosition(newPosition);
    };

    // Calculate position after render
    calculatePosition();

    // Recalculate on resize
    window.addEventListener('resize', calculatePosition);
    return () => window.removeEventListener('resize', calculatePosition);
  }, [step, targetElement]);

  return (
    <div
      ref={tooltipRef}
      className="fixed z-[102] tutorial-tooltip-enter"
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
      }}
    >
      <Card className="relative max-w-md shadow-2xl border-gold/20">
        {/* Arrow */}
        {position.arrowPosition !== 'none' && (
          <div
            className={cn(
              'absolute w-0 h-0 border-[12px]',
              position.arrowPosition === 'top' &&
                'bottom-full left-1/2 -translate-x-1/2 border-transparent border-b-card',
              position.arrowPosition === 'bottom' &&
                'top-full left-1/2 -translate-x-1/2 border-transparent border-t-card',
              position.arrowPosition === 'left' &&
                'right-full top-1/2 -translate-y-1/2 border-transparent border-r-card',
              position.arrowPosition === 'right' &&
                'left-full top-1/2 -translate-y-1/2 border-transparent border-l-card'
            )}
          />
        )}

        <CardContent className="pt-6 pb-4">
          {showProgress && (
            <TutorialProgress
              currentStep={currentStepNumber}
              totalSteps={totalSteps}
              className="mb-4"
            />
          )}

          <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
          <p className="text-muted-foreground leading-relaxed">{step.description}</p>
        </CardContent>

        <CardFooter className="flex justify-between items-center gap-3 pt-0">
          <Button
            variant="ghost"
            onClick={onSkip}
            className="text-muted-foreground hover:text-foreground"
          >
            Skip Tour
          </Button>
          <Button
            variant="gold"
            onClick={onNext}
            disabled={step.requiresInteraction}
          >
            {step.ctaText || 'Next'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
