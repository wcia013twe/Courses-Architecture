import React, { useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { TutorialTooltip } from './TutorialTooltip';
import { TutorialStep } from '@/types/tutorial';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface TutorialOverlayProps {
  step: TutorialStep;
  currentStepNumber: number;
  totalSteps: number;
  onNext: () => void;
  onSkip: () => void;
  onClose: () => void;
}

interface HighlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function TutorialOverlay({
  step,
  currentStepNumber,
  totalSteps,
  onNext,
  onSkip,
  onClose,
}: TutorialOverlayProps) {
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);
  const [highlightRect, setHighlightRect] = useState<HighlightRect | null>(null);
  const [showExitDialog, setShowExitDialog] = useState(false);

  const updateHighlightRect = useCallback((element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    const padding = step.highlightPadding || 8;

    setHighlightRect({
      top: rect.top - padding,
      left: rect.left - padding,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
    });
  }, [step.highlightPadding]);

  useEffect(() => {
    // Find the target element by data-tutorial-id
    if (step.targetId) {
      const element = document.querySelector(`[data-tutorial-id="${step.targetId}"]`) as HTMLElement;
      setTargetElement(element);

      if (element) {
        updateHighlightRect(element);
      }
    } else {
      setTargetElement(null);
      setHighlightRect(null);
    }
  }, [step.targetId, updateHighlightRect]);

  useEffect(() => {
    // Update highlight rect on resize or scroll
    if (!targetElement) return;

    const updateRect = () => updateHighlightRect(targetElement);

    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true); // Use capture to catch all scroll events

    return () => {
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [targetElement, updateHighlightRect]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    // Only show exit dialog if clicking the backdrop (not the highlighted area or tooltip)
    if (e.target === e.currentTarget) {
      setShowExitDialog(true);
    }
  };

  const handleElementClick = () => {
    // Advance to next step when clicking the highlighted element
    onNext();
  };

  const handleConfirmExit = () => {
    setShowExitDialog(false);
    onClose();
  };

  const handleCancelExit = () => {
    setShowExitDialog(false);
  };

  return (
    <>
      {/* Dark overlay with minimal blur */}
      <div
        className="fixed inset-0 bg-black/60 z-[100] tutorial-overlay-enter"
        style={{ backdropFilter: 'blur(1px)' }}
        onClick={handleBackdropClick}
      />

      {/* Highlighted area with spotlight effect */}
      {highlightRect && (
        <>
          {/* Gold glowing border */}
          <div
            className={cn(
              'fixed rounded-lg pointer-events-none z-[101] tutorial-step-transition',
              'border-4 border-gold/50',
              'tutorial-spotlight-glow'
            )}
            style={{
              top: `${highlightRect.top}px`,
              left: `${highlightRect.left}px`,
              width: `${highlightRect.width}px`,
              height: `${highlightRect.height}px`,
            }}
          />

          {/* Click-through area for interaction */}
          <div
            className="fixed z-[101] cursor-pointer tutorial-step-transition"
            style={{
              top: `${highlightRect.top}px`,
              left: `${highlightRect.left}px`,
              width: `${highlightRect.width}px`,
              height: `${highlightRect.height}px`,
            }}
            onClick={handleElementClick}
          />
        </>
      )}

      {/* Tooltip */}
      <TutorialTooltip
        step={step}
        currentStepNumber={currentStepNumber}
        totalSteps={totalSteps}
        targetElement={targetElement}
        onNext={onNext}
        onSkip={onSkip}
      />

      {/* Exit confirmation dialog */}
      <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <AlertDialogContent className="z-[102]">
          <AlertDialogHeader>
            <AlertDialogTitle>Exit Platform Tour</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to exit the tour? You can restart it anytime from Settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelExit}>Continue Tour</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmExit} className="bg-destructive hover:bg-destructive/90">
              Exit Tour
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
