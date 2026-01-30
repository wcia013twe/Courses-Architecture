/**
 * Static Onboarding Questions
 * These questions determine the user's starting level
 * Migrated from database to static data for performance and version control
 */

import type { OnboardingQuestion } from '@/types/onboarding-scoring';

/**
 * All active onboarding questions
 * Updated to match the new diagnostic assessment flow
 */
export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    id: 'program_reality',
    category: 'execution',
    current_text: 'Do you currently operate housing with residents living in it?',
    current_options: [
      { key: 'still_planning', label: 'No — I\'m still planning', value: 0 },
      { key: 'informal', label: 'Yes — informally', value: 1 },
      { key: 'defined_rules', label: 'Yes — with defined rules and timelines', value: 2 }
    ],
    weight: 1.5,
    active: true
  },
  {
    id: 'structure',
    category: 'execution',
    current_text: 'Do you have non-negotiable rules that are enforced consistently?',
    current_options: [
      { key: 'not_yet', label: 'Not yet', value: 0 },
      { key: 'partially', label: 'Partially', value: 1 },
      { key: 'documented_enforced', label: 'Yes, documented and enforced', value: 2 }
    ],
    weight: 1.5,
    active: true
  },
  {
    id: 'property_readiness',
    category: 'readiness',
    current_text: 'What best describes your property situation?',
    current_options: [
      { key: 'no_property', label: 'No property yet', value: 0 },
      { key: 'identified_not_verified', label: 'Property identified, not verified', value: 1 },
      { key: 'verified_prepared', label: 'Property verified and prepared', value: 2 },
      { key: 'residents_placed', label: 'Residents already placed', value: 3 }
    ],
    weight: 1.2,
    active: true
  },
  {
    id: 'decision_pressure',
    category: 'management',
    current_text: 'When something breaks, how do decisions get made?',
    current_options: [
      { key: 'handle_everything', label: 'I handle everything myself', value: 0 },
      { key: 'react_late', label: 'I decide but react late', value: 1 },
      { key: 'escalation_rules', label: 'I have escalation rules', value: 2 },
      { key: 'delegated_structure', label: 'I\'ve delegated with structure', value: 3 }
    ],
    weight: 1.0,
    active: true
  },
  {
    id: 'intent',
    category: 'motivation',
    current_text: 'What matters most right now?',
    current_options: [
      { key: 'getting_clarity', label: 'Getting clarity', value: 0 },
      { key: 'avoiding_mistakes', label: 'Avoiding mistakes', value: 1 },
      { key: 'stabilizing_operations', label: 'Stabilizing operations', value: 2 },
      { key: 'protecting_legacy', label: 'Protecting long-term legacy', value: 3 }
    ],
    weight: 0.8,
    active: true
  }
];

/**
 * Get all active questions (mimics the old RPC function)
 * @returns Array of active questions
 */
export function getOnboardingQuestions(): OnboardingQuestion[] {
  return ONBOARDING_QUESTIONS.filter(q => q.active);
}
