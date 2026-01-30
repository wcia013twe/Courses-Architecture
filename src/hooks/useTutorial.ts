/**
 * Tutorial State Management Hook
 *
 * Manages tutorial state, localStorage persistence, and tutorial flow control.
 * Provides methods to start, navigate, skip, and complete the tutorial.
 */

import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TutorialState } from '@/types/tutorial';
import { tutorialSteps } from '@/components/tutorial/tutorialSteps';

const STORAGE_KEY = 'thh_tutorial_completed';

export interface UseTutorialReturn extends TutorialState {
  /** Start the tutorial from the beginning */
  startTutorial: () => void;

  /** Advance to the next step */
  nextStep: () => void;

  /** Go back to the previous step */
  prevStep: () => void;

  /** Skip the tutorial and mark as completed */
  skipTutorial: () => void;

  /** Complete the tutorial and mark as done */
  completeTutorial: () => void;

  /** Total number of tutorial steps */
  totalSteps: number;
}

/**
 * Custom hook for managing tutorial state and interactions
 *
 * Features:
 * - localStorage persistence for completion state
 * - Step navigation (next/prev)
 * - Skip and complete actions
 * - Auto-navigation support for specific steps
 *
 * @example
 * ```tsx
 * const { isActive, currentStep, startTutorial, nextStep, skipTutorial } = useTutorial();
 *
 * // Start tutorial on first login
 * useEffect(() => {
 *   if (!isCompleted && isFirstLogin) {
 *     setTimeout(() => startTutorial(), 800);
 *   }
 * }, []);
 * ```
 */
export function useTutorial(): UseTutorialReturn {
  const navigate = useNavigate();
  const TOTAL_STEPS = 8;

  // Initialize state from localStorage
  const [state, setState] = useState<TutorialState>(() => {
    const completed = localStorage.getItem(STORAGE_KEY) === 'true';
    return {
      isActive: false,
      currentStep: 0,
      isCompleted: completed,
    };
  });

  // Save completion state to localStorage whenever it changes
  useEffect(() => {
    if (state.isCompleted) {
      localStorage.setItem(STORAGE_KEY, 'true');
    }
  }, [state.isCompleted]);

  // Handle auto-navigation for specific steps (e.g., Step 9)
  useEffect(() => {
    if (!state.isActive) return;

    const currentStepData = tutorialSteps[state.currentStep];
    if (currentStepData?.autoNavigate) {
      // Delay navigation slightly to show the transition screen
      const timer = setTimeout(() => {
        navigate(currentStepData.autoNavigate);
        // Auto-advance to next step after navigation
        setTimeout(() => {
          setState((prev) => ({
            ...prev,
            currentStep: prev.currentStep + 1,
          }));
        }, 500);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [state.isActive, state.currentStep, navigate]);

  /**
   * Start the tutorial from step 0
   * Clears completion state and activates tutorial
   */
  const startTutorial = useCallback(() => {
    setState({
      isActive: true,
      currentStep: 0,
      isCompleted: false,
    });
    // Clear localStorage when manually restarting
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  /**
   * Advance to the next step
   * If on the last step, completes the tutorial
   */
  const nextStep = useCallback(() => {
    setState((prev) => {
      // If we're at the last step, complete the tutorial
      if (prev.currentStep >= TOTAL_STEPS - 1) {
        return {
          isActive: false,
          currentStep: prev.currentStep,
          isCompleted: true,
        };
      }

      // Otherwise, advance to next step
      return {
        ...prev,
        currentStep: prev.currentStep + 1,
      };
    });
  }, [TOTAL_STEPS]);

  /**
   * Go back to the previous step
   * Cannot go before step 0
   */
  const prevStep = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentStep: Math.max(0, prev.currentStep - 1),
    }));
  }, []);

  /**
   * Skip the tutorial entirely
   * Marks as completed and deactivates
   */
  const skipTutorial = useCallback(() => {
    setState({
      isActive: false,
      currentStep: 0,
      isCompleted: true,
    });
  }, []);

  /**
   * Complete the tutorial
   * Called when user finishes the final step
   */
  const completeTutorial = useCallback(() => {
    setState({
      isActive: false,
      currentStep: TOTAL_STEPS - 1,
      isCompleted: true,
    });
  }, [TOTAL_STEPS]);

  return {
    ...state,
    startTutorial,
    nextStep,
    prevStep,
    skipTutorial,
    completeTutorial,
    totalSteps: TOTAL_STEPS,
  };
}
