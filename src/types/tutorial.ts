/**
 * Tutorial System Type Definitions
 *
 * Defines interfaces for the interactive platform tutorial that guides
 * new users through sidebar navigation and lesson structure.
 */

import { LucideIcon } from 'lucide-react';

/**
 * Tutorial Step Configuration
 *
 * Each step defines what element to highlight, tooltip content, positioning,
 * and any special behaviors (navigation, scrolling, modals).
 */
export interface TutorialStep {
  /** Unique identifier for this step */
  id: string;

  /**
   * data-tutorial-id attribute value to target for highlighting.
   * null for centered/full-page steps without specific element highlighting.
   */
  targetId: string | null;

  /** Main heading/title for the tooltip */
  title: string;

  /** Descriptive content explaining this part of the platform */
  description: string;

  /** Where to position the tooltip relative to the highlighted element */
  tooltipPosition: 'top' | 'right' | 'bottom' | 'left' | 'center';

  /**
   * If true, step waits for user to click the highlighted element
   * before advancing (e.g., expanding Resources menu)
   */
  requiresInteraction?: boolean;

  /** Extra padding around highlighted element (default: 8px) */
  highlightPadding?: number;

  /** Custom button text (default: "Next") */
  ctaText?: string;

  /**
   * Route to navigate to (used in Step 9 to go to orientation lesson).
   * Navigation happens automatically when step becomes active.
   */
  autoNavigate?: string;

  /**
   * Enable auto-scroll behavior (used in Step 11).
   * Scrolls through lesson sections with progressive highlights.
   */
  autoScroll?: boolean;

  /**
   * Show Activity Types Modal (used in Step 12).
   * Displays full-screen explainer of lesson activity types.
   */
  showActivityModal?: boolean;
}

/**
 * Tutorial State
 *
 * Tracks the current state of the tutorial session.
 */
export interface TutorialState {
  /** Whether tutorial is currently active/running */
  isActive: boolean;

  /** Current step index (0-based) */
  currentStep: number;

  /** Whether user has completed the tutorial (persisted in localStorage) */
  isCompleted: boolean;
}

/**
 * Activity Type Definition
 *
 * Describes the different interactive activity types found in lessons
 * (shown in the Activity Types Modal at Step 12).
 */
export interface ActivityType {
  /** Unique identifier */
  id: string;

  /** Display name (e.g., "Apply This Now") */
  name: string;

  /** Icon component from lucide-react */
  icon: LucideIcon;

  /** Tailwind class for icon color (e.g., "text-blue-500") */
  iconColor: string;

  /** Tailwind class for left border color (e.g., "border-l-blue-500") */
  borderColor: string;

  /** Explanation of what this activity type is for */
  description: string;

  /** Whether this activity type is required for lesson completion */
  isRequired: boolean;
}
