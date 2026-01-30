/**
 * Tutorial Step Definitions
 *
 * Defines all 8 steps of the platform tutorial:
 * Sidebar navigation walkthrough (Steps 1-8)
 */

import { TutorialStep } from '@/types/tutorial';

/**
 * Complete tutorial flow (8 steps)
 *
 * Sidebar Navigation Walkthrough:
 * - Welcome and logo
 * - Dashboard overview
 * - Journey Map
 * - My Journal
 * - Resources (collapsed)
 * - Resources (expanded)
 * - Settings & Help
 * - Completion message
 */
export const tutorialSteps: TutorialStep[] = [
  // ============================================================
  // SIDEBAR NAVIGATION (Steps 1-8)
  // ============================================================

  // Step 1: Welcome
  {
    id: 'welcome',
    targetId: 'nav-logo',
    title: 'Welcome to the Platform',
    description:
      "Welcome to the Transitional Housing Maximized platform! Let's take a quick tour of your navigation. Click Next or any highlighted area to continue.",
    tooltipPosition: 'bottom',
    highlightPadding: 12,
  },

  // Step 2: Dashboard
  {
    id: 'dashboard',
    targetId: 'nav-dashboard',
    title: 'Your Dashboard',
    description:
      "Your Dashboard is home base - see your progress, recent activity, and what to tackle next. This is where you'll start each session.",
    tooltipPosition: 'right',
    highlightPadding: 8,
  },

  // Step 3: Journey Map
  {
    id: 'journey',
    targetId: 'nav-journey',
    title: 'Journey Map',
    description:
      "The Journey Map shows your path through all 13 levels. Track completed lessons, see what's unlocked, and plan your next steps.",
    tooltipPosition: 'right',
    highlightPadding: 8,
  },

  // Step 4: Journal
  {
    id: 'journal',
    targetId: 'nav-journal',
    title: 'My Journal',
    description:
      "Your Journal is where you'll reflect on lessons and complete execution tasks. Keep track of your thoughts and submissions here.",
    tooltipPosition: 'right',
    highlightPadding: 8,
  },

  // Step 5: Resources (Collapsed)
  {
    id: 'resources-collapsed',
    targetId: 'nav-resources',
    title: 'Resources',
    description:
      "Resources gives you access to the Skool Community, podcasts, certifications, and more. Click to explore them later.",
    tooltipPosition: 'right',
    highlightPadding: 8,
  },

  // Step 6: Resources (Expanded)
  {
    id: 'resources-expanded',
    targetId: 'nav-resources-expanded',
    title: 'Resource Links',
    description:
      "Here you'll find community links, learning resources, and ways to connect with other cohort members. External links open in new tabs.",
    tooltipPosition: 'right',
    highlightPadding: 8,
  },

  // Step 7: Settings & Help
  {
    id: 'footer',
    targetId: 'nav-footer',
    title: 'Settings & Help',
    description:
      'Settings lets you manage your profile and preferences. Help & Support connects you with the team if you need assistance.',
    tooltipPosition: 'top',
    highlightPadding: 8,
  },

  // Step 8: Sidebar Complete
  {
    id: 'sidebar-complete',
    targetId: null,
    title: "You're All Set!",
    description:
      "You now know your way around the platform. Click anywhere in the sidebar to explore lessons, track your progress, and start building your program.",
    tooltipPosition: 'center',
    ctaText: 'Start Building',
  },
];

/**
 * Get a specific tutorial step by index
 */
export function getTutorialStep(stepIndex: number): TutorialStep | undefined {
  return tutorialSteps[stepIndex];
}

/**
 * Get the total number of tutorial steps
 */
export function getTotalSteps(): number {
  return tutorialSteps.length;
}

/**
 * Find a step by its ID
 */
export function findStepById(id: string): TutorialStep | undefined {
  return tutorialSteps.find((step) => step.id === id);
}
