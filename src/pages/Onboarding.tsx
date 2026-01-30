import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OnboardingLayout from '@/components/onboarding/OnboardingLayout';
import EntryScreen from '@/components/onboarding/EntryScreen';
import BrandAuthorityScreen from '@/components/onboarding/BrandAuthorityScreen';
import SignupScreen from '@/components/onboarding/SignupScreen';
import TermsAcceptanceScreen from '@/components/onboarding/TermsAcceptanceScreen';
import MeetToniScreen from '@/components/onboarding/MeetToniScreen';
import NameScreen from '@/components/onboarding/NameScreen';
import ProfileImageScreen from '@/components/onboarding/ProfileImageScreen';
import OperatorStatusScreen from '@/components/onboarding/OperatorStatusScreen';
import ExperienceScreen from '@/components/onboarding/ExperienceScreen';
import SystemExplanationScreen from '@/components/onboarding/SystemExplanationScreen';
import PaceScreen from '@/components/onboarding/PaceScreen';
import NotificationsScreen from '@/components/onboarding/NotificationsScreen';
import AssessmentScreen from '@/components/onboarding/AssessmentScreen';
import ResultScreen from '@/components/onboarding/ResultScreen';
import { OnboardingDataV2 } from '@/types/onboarding-scoring';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { migrateAnswersToResponses, submitOnboardingResponses } from '@/services/onboardingScoringService';
import { getOnboardingQuestions } from '@/data/onboardingQuestions';

// Define step names as constants to prevent off-by-one errors
enum OnboardingStep {
  ENTRY = 'entry',
  BRAND_AUTHORITY = 'brand_authority',
  SIGNUP = 'signup',
  TERMS = 'terms',
  MEET_TONI = 'meet_toni',
  NAME = 'name',
  PROFILE_IMAGE = 'profile_image',
  OPERATOR_STATUS = 'operator_status',
  EXPERIENCE = 'experience',
  SYSTEM_EXPLANATION = 'system_explanation',
  PACE = 'pace',
  NOTIFICATIONS = 'notifications',
  ASSESSMENT = 'assessment',
  RESULTS = 'results',
}

// Define the step flow for navigation
const STEP_FLOW: OnboardingStep[] = [
  OnboardingStep.ENTRY,
  OnboardingStep.BRAND_AUTHORITY,
  OnboardingStep.SIGNUP,
  OnboardingStep.TERMS,
  OnboardingStep.MEET_TONI,
  OnboardingStep.NAME,
  OnboardingStep.PROFILE_IMAGE,
  OnboardingStep.OPERATOR_STATUS,
  OnboardingStep.EXPERIENCE,
  OnboardingStep.SYSTEM_EXPLANATION,
  OnboardingStep.PACE,
  OnboardingStep.NOTIFICATIONS,
  OnboardingStep.ASSESSMENT,
  OnboardingStep.RESULTS,
];

// Helper functions for step navigation
const getNextStep = (currentStep: OnboardingStep): OnboardingStep | null => {
  const currentIndex = STEP_FLOW.indexOf(currentStep);
  return currentIndex < STEP_FLOW.length - 1 ? STEP_FLOW[currentIndex + 1] : null;
};

const getPreviousStep = (currentStep: OnboardingStep): OnboardingStep | null => {
  const currentIndex = STEP_FLOW.indexOf(currentStep);
  return currentIndex > 0 ? STEP_FLOW[currentIndex - 1] : null;
};

const getStepProgress = (currentStep: OnboardingStep): number => {
  const currentIndex = STEP_FLOW.indexOf(currentStep);
  return ((currentIndex + 1) / STEP_FLOW.length) * 100;
};

const Onboarding = () => {
  const navigate = useNavigate();

  const { user } = useAuth();
  const { profile, updateProfile } = useProfile();

  // Normal flow starts at BRAND_AUTHORITY since Landing page serves as the entry
  const initialStep = OnboardingStep.BRAND_AUTHORITY;
  const [currentStep, setCurrentStep] = useState<OnboardingStep>(initialStep);
  const [data, setData] = useState<OnboardingDataV2>({
    fullName: '',
    motivation: '',
    operatorStatus: null,
    experienceLevel: null,
    paceCommitment: null,
    notificationsEnabled: null,
    responses: {},
    placementResult: null,
  });
  const [assessmentAnswers, setAssessmentAnswers] = useState<number[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const handleGetStarted = () => setCurrentStep(OnboardingStep.ENTRY);

  const handleLogin = () => {
    // If already authenticated, route to appropriate destination
    if (user) {
      const destination = profile?.onboarding_completed ? '/dashboard' : '/onboarding';
      navigate(destination);
    } else {
      // Not authenticated, go to login page
      navigate('/auth');
    }
  };

  const handleContinue = async () => {
    // If user just accepted terms, save acceptance timestamps
    if (currentStep === OnboardingStep.TERMS && user) {
      try {
        await updateProfile({
          terms_accepted_at: new Date().toISOString(),
          privacy_accepted_at: new Date().toISOString(),
        });
      } catch (error) {
        console.error('Failed to save terms acceptance:', error);
        toast.error('Failed to save terms acceptance. Please try again.');
        return;
      }
    }

    const nextStep = getNextStep(currentStep);
    if (nextStep) {
      setCurrentStep(nextStep);
    }
  };

  const handlePrevious = () => {
    const prevStep = getPreviousStep(currentStep);
    if (prevStep) {
      setCurrentStep(prevStep);
    }
  };

  const updateData = <K extends keyof OnboardingDataV2>(key: K, value: OnboardingDataV2[K]) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  // V1 assessment handler - simplified for brand-compliant version
  const handleAssessmentComplete = async (answers: number[], calculatedLevel: number) => {
    console.log('handleAssessmentComplete called:', { answers, calculatedLevel, user: !!user });

    if (!user) {
      toast.error('Please sign in to complete the assessment');
      navigate('/auth');
      return;
    }

    // Store the answers array for later RPC submission
    setAssessmentAnswers(answers);

    // Store the calculated level from V1 assessment for display
    // Create a proper PlacementResult object
    const allQuestions = getOnboardingQuestions();
    const totalScore = answers.reduce((sum, val) => sum + val, 0);
    const maxPossible = allQuestions.reduce((sum, q) => sum + (q.current_options.length - 1), 0);

    setData(prev => ({
      ...prev,
      placementResult: {
        starting_level: calculatedLevel,
        total_score: totalScore,
        max_possible: maxPossible,
        percentage: maxPossible > 0 ? (totalScore / maxPossible) * 100 : 0,
        category_scores: {},
        algorithm_version: 1,
      },
    }));

    console.log('Moving to results screen');
    // Move to results screen using named step
    setCurrentStep(OnboardingStep.RESULTS);
  };

  const saveProfileData = async () => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    if (!data.placementResult) {
      toast.error('Assessment not completed. Please complete the assessment first.');
      throw new Error('Assessment not completed');
    }

    setIsSaving(true);
    try {
      // Step 1: Submit assessment responses to get placement
      // Convert V1 answer array to V2 semantic responses
      const semanticResponses = migrateAnswersToResponses(assessmentAnswers);

      console.log('Submitting onboarding responses:', semanticResponses);
      await submitOnboardingResponses(user.id, semanticResponses);

      // Step 2: Update profile with all onboarding data
      // The starting_level is already updated by the RPC function in the database
      console.log('Updating profile with onboarding data');
      await updateProfile({
        full_name: data.fullName || null,
        motivation: data.motivation || null,
        operator_status: data.operatorStatus,
        experience_level: data.experienceLevel,
        pace_commitment: data.paceCommitment,
        notifications_enabled: data.notificationsEnabled ?? true,
        onboarding_completed: true,
        // starting_level is already set by retake_onboarding RPC
      });

      toast.success('Profile updated successfully');
      console.log('Onboarding completed successfully');
    } catch (error) {
      console.error('Failed to save profile data:', error);
      toast.error('Failed to save profile. Please try again.');
      throw error; // Re-throw to prevent navigation
    } finally {
      setIsSaving(false);
    }
  };

  const handleComplete = async () => {
    try {
      await saveProfileData();

      // Force a small delay to ensure React Query cache updates propagate
      // This prevents the CloudflareProtectedRoute from reading stale cache
      // and redirecting back to onboarding
      await new Promise(resolve => setTimeout(resolve, 100));

      console.log('Navigating to dashboard...');
      navigate('/dashboard?welcome=true');
    } catch (error) {
      // Error already logged and toasted in saveProfileData
      // Don't navigate - keep user on results screen to retry
      console.error('Onboarding completion failed, staying on results screen:', error);
    }
  };

  // Helper to check if we can show "Previous" button
  const canGoPrevious = getPreviousStep(currentStep) !== null;

  // Render the appropriate screen based on current step
  const renderCurrentStep = () => {
    switch (currentStep) {
      case OnboardingStep.ENTRY:
        return <EntryScreen onGetStarted={handleGetStarted} onLogin={handleLogin} />;

      case OnboardingStep.BRAND_AUTHORITY:
        return <BrandAuthorityScreen onContinue={handleContinue} onPrevious={canGoPrevious ? handlePrevious : undefined} />;

      case OnboardingStep.SIGNUP:
        return <SignupScreen onContinue={handleContinue} isAuthenticated={!!user} onPrevious={canGoPrevious ? handlePrevious : undefined} />;

      case OnboardingStep.TERMS:
        return <TermsAcceptanceScreen onContinue={handleContinue} onPrevious={canGoPrevious ? handlePrevious : undefined} />;

      case OnboardingStep.MEET_TONI:
        return <MeetToniScreen onContinue={handleContinue} onPrevious={canGoPrevious ? handlePrevious : undefined} />;

      case OnboardingStep.NAME:
        return (
          <NameScreen
            value={data.fullName}
            onChange={(value) => updateData('fullName', value)}
            onContinue={handleContinue}
            onPrevious={canGoPrevious ? handlePrevious : undefined}
          />
        );

      case OnboardingStep.PROFILE_IMAGE:
        return (
          <ProfileImageScreen
            motivation={data.motivation}
            onMotivationChange={(value) => updateData('motivation', value)}
            onContinue={handleContinue}
            onPrevious={canGoPrevious ? handlePrevious : undefined}
          />
        );

      case OnboardingStep.OPERATOR_STATUS:
        return (
          <OperatorStatusScreen
            value={data.operatorStatus}
            onChange={(value) => updateData('operatorStatus', value)}
            onContinue={handleContinue}
            onPrevious={canGoPrevious ? handlePrevious : undefined}
          />
        );

      case OnboardingStep.EXPERIENCE:
        return (
          <ExperienceScreen
            value={data.experienceLevel}
            onChange={(value) => updateData('experienceLevel', value)}
            onContinue={handleContinue}
            onPrevious={canGoPrevious ? handlePrevious : undefined}
          />
        );

      case OnboardingStep.SYSTEM_EXPLANATION:
        return <SystemExplanationScreen onContinue={handleContinue} onPrevious={canGoPrevious ? handlePrevious : undefined} />;

      case OnboardingStep.PACE:
        return (
          <PaceScreen
            value={data.paceCommitment}
            onChange={(value) => updateData('paceCommitment', value)}
            onContinue={handleContinue}
            onPrevious={canGoPrevious ? handlePrevious : undefined}
          />
        );

      case OnboardingStep.NOTIFICATIONS:
        return (
          <NotificationsScreen
            value={data.notificationsEnabled}
            onChange={(value) => updateData('notificationsEnabled', value)}
            onContinue={handleContinue}
            onPrevious={canGoPrevious ? handlePrevious : undefined}
          />
        );

      case OnboardingStep.ASSESSMENT:
        return <AssessmentScreen onComplete={handleAssessmentComplete} />;

      case OnboardingStep.RESULTS:
        return (
          <ResultScreen
            startingLevel={data.placementResult?.starting_level || 1}
            calculatedLevel={data.placementResult?.starting_level}
            onEnter={handleComplete}
            isSaving={isSaving}
          />
        );

      default:
        return null;
    }
  };

  return (
    <OnboardingLayout progress={getStepProgress(currentStep)}>
      {renderCurrentStep()}
    </OnboardingLayout>
  );
};

export default Onboarding;