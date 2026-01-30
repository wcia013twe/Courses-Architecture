/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Service layer for the Onboarding Scoring System
 * Provides TypeScript wrappers for all RPC functions
 * 
 * NOTE: Some RPC functions and tables may not exist yet in the database.
 * This service uses type assertions to handle tables not in the generated types.
 */

import { supabase } from '@/integrations/supabase/client';
import { getOnboardingQuestions as getStaticQuestions } from '@/data/onboardingQuestions';
import type {
  OnboardingQuestion,
  OnboardingResponses,
  PlacementResult,
  RetakeOnboardingParams
} from '@/types/onboarding-scoring';

/**
 * Get all active onboarding questions
 *
 * NOTE: Questions are now stored as static data in src/data/onboardingQuestions.ts
 * for performance and version control. This function exists for backward compatibility
 * and to maintain a consistent API interface.
 *
 * @returns Array of active questions with their options
 */
export async function getOnboardingQuestions(): Promise<OnboardingQuestion[]> {
  return Promise.resolve(getStaticQuestions());
}

/**
 * Submit onboarding responses and calculate placement
 * Uses client-side calculation if RPC function is not available
 * 
 * @param userId - User ID (must match authenticated user)
 * @param responses - Semantic key-value pairs of answers
 * @returns Placement result with level and breakdown
 */
export async function submitOnboardingResponses(
  userId: string,
  responses: OnboardingResponses
): Promise<PlacementResult> {
  const params: RetakeOnboardingParams = {
    p_user_id: userId,
    p_responses: responses
  };

  try {
    // Try to use the RPC function if it exists
    const { data, error } = await (supabase as any).rpc('retake_onboarding', params);

    if (error) {
      // If RPC doesn't exist, fall back to client-side calculation
      if (error.code === '42883' || error.message?.includes('function')) {
        console.warn('retake_onboarding RPC not found, using client-side calculation');
        return calculatePlacementClientSide(responses);
      }
      console.error('Error submitting onboarding responses:', error);
      throw error;
    }

    return data as PlacementResult;
  } catch (err) {
    console.warn('Error calling retake_onboarding, using client-side calculation:', err);
    return calculatePlacementClientSide(responses);
  }
}

/**
 * Calculate placement on the client side (fallback when RPC is not available)
 */
function calculatePlacementClientSide(responses: OnboardingResponses): PlacementResult {
  const questions = getStaticQuestions();
  let totalScore = 0;
  let maxPossible = 0;
  const categoryScores: { [category: string]: number } = {};

  questions.forEach((question) => {
    const answerKey = responses[question.id];
    const option = question.current_options.find((o) => o.key === answerKey);
    const value = option?.value || 0;
    const weightedValue = value * question.weight;

    totalScore += weightedValue;
    maxPossible += 2 * question.weight; // Max value is always 2

    if (!categoryScores[question.category]) {
      categoryScores[question.category] = 0;
    }
    categoryScores[question.category] += weightedValue;
  });

  const percentage = maxPossible > 0 ? (totalScore / maxPossible) * 100 : 0;

  // Calculate starting level (1-9 based on percentage)
  let startingLevel = 1;
  if (percentage >= 90) startingLevel = 9;
  else if (percentage >= 80) startingLevel = 7;
  else if (percentage >= 70) startingLevel = 5;
  else if (percentage >= 50) startingLevel = 3;
  else if (percentage >= 30) startingLevel = 2;
  else startingLevel = 1;

  return {
    starting_level: startingLevel,
    total_score: totalScore,
    max_possible: maxPossible,
    percentage: Math.round(percentage),
    category_scores: categoryScores,
    algorithm_version: 1,
  };
}


/**
 * Helper function to migrate legacy index-based answers to semantic responses
 * Used during transition period from old to new system
 */
export function migrateAnswersToResponses(
  answers: number[]
): OnboardingResponses {
  // Map of question indices to semantic IDs and answer keys
  const questionMap = [
    {
      id: 'vision_clarity',
      answerKeys: ['not_yet', 'somewhat_clear', 'very_clear']
    },
    {
      id: 'property_status',
      answerKeys: ['no', 'looking', 'secured']
    },
    {
      id: 'compliance_understanding',
      answerKeys: ['not_at_all', 'basic', 'fully']
    },
    {
      id: 'operational_docs',
      answerKeys: ['no', 'drafting', 'completed']
    },
    {
      id: 'management_experience',
      answerKeys: ['none', 'some', 'significant']
    }
  ];

  const responses: OnboardingResponses = {};

  answers.forEach((answerIndex, questionIndex) => {
    if (questionIndex < questionMap.length) {
      const question = questionMap[questionIndex];
      const answerKey = question.answerKeys[answerIndex] || question.answerKeys[0];
      responses[question.id] = answerKey;
    }
  });

  return responses;
}
