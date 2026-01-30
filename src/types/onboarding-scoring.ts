/**
 * Types for the Onboarding Scoring System
 * These types match the database schema defined in the migrations
 */

// Question option structure
export interface OnboardingOption {
  key: string;      // Semantic key like "not_yet", "very_clear"
  label: string;    // Display text
  value: number;    // Numeric value (0, 1, or 2)
}

// Question structure from database
export interface OnboardingQuestion {
  id: string;                    // Semantic ID like "vision_clarity"
  category: string;              // "readiness", "experience", "execution"
  current_text: string;          // The question text
  current_options: OnboardingOption[];  // Available answers
  weight: number;                // Weight multiplier
  active: boolean;               // Whether question is currently active
}

// User responses (semantic key-value pairs)
export interface OnboardingResponses {
  [questionId: string]: string;  // e.g., { "vision_clarity": "very_clear" }
}

// Scoring result from calculate_placement
export interface PlacementResult {
  starting_level: number;        // 1-9
  total_score: number;          // Sum of weighted scores
  max_possible: number;         // Maximum possible score
  percentage: number;           // Score as percentage
  category_scores: {            // Breakdown by category
    [category: string]: number;
  };
  algorithm_version: number;    // Which algorithm was used
}

// Onboarding attempt record
export interface OnboardingAttempt {
  id: string;
  user_id: string;
  responses: OnboardingResponses;
  algorithm_version: number;
  completed_at: string;
}

// User placement record
export interface UserPlacement {
  user_id: string;
  attempt_id: string;
  starting_level: number;
  algorithm_version: number;
  score_breakdown: PlacementResult;
  calculated_at: string;
}

// Placement explanation (from explain_placement RPC)
export interface PlacementExplanation {
  user_id: string;
  starting_level: number;
  algorithm_version: number;
  calculated_at: string;
  score_breakdown: PlacementResult;
  questions: Array<{
    question_id: string;
    question_text: string;
    category: string;
    weight: number;
    user_answer: string;
    answer_label: string;
    answer_value: number;
  }>;
}

// RPC function parameters
export interface RetakeOnboardingParams {
  p_user_id: string;
  p_responses: OnboardingResponses;
}

export interface ExplainPlacementParams {
  p_user_id: string;
}

// Updated OnboardingData interface to use semantic responses
export interface OnboardingDataV2 {
  fullName: string;
  motivation: string;
  operatorStatus: 'preparing' | 'operating' | null;
  experienceLevel: 'beginner' | 'some' | 'experienced' | null;
  paceCommitment: 'casual' | 'regular' | 'intensive' | null;
  notificationsEnabled: boolean | null;
  responses: OnboardingResponses;  // Semantic key-value pairs instead of number[]
  placementResult: PlacementResult | null;
}

// Helper type for migrating from old system
export interface LegacyToSemanticMap {
  questionIndex: number;
  questionId: string;
  answerMap: { [index: number]: string };  // Maps old index to new semantic key
}