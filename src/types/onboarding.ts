export interface OnboardingData {
  motivation: string;
  operatorStatus: 'preparing' | 'operating' | null;
  experienceLevel: 'beginner' | 'some' | 'experienced' | null;
  paceCommitment: 'casual' | 'regular' | 'intensive' | null;
  notificationsEnabled: boolean | null;
  assessmentAnswers: number[];
  calculatedLevel: number;
  startingLevel: number;
}

export const initialOnboardingData: OnboardingData = {
  motivation: '',
  operatorStatus: null,
  experienceLevel: null,
  paceCommitment: null,
  notificationsEnabled: null,
  assessmentAnswers: [],
  calculatedLevel: 1,
  startingLevel: 1,
};
