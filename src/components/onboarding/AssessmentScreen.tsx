import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { ONBOARDING_QUESTIONS } from '@/data/onboardingQuestions';

interface AssessmentScreenProps {
  onComplete: (answers: number[], startingLevel: number) => void;
}

// Transform the data structure to match component needs
const questions = ONBOARDING_QUESTIONS.map(q => ({
  question: q.current_text,
  options: q.current_options.map(opt => opt.label),
  weight: q.weight,
  maxValue: q.current_options.length - 1, // Max value is the number of options - 1
}));

const AssessmentScreen = ({ onComplete }: AssessmentScreenProps) => {
  const [showIntro, setShowIntro] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const handleAnswer = (answerIndex: number) => {
    // Update or add answer for current question
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Calculate weighted score to determine placement level
      // Note: During beta, everyone starts at Level 1, but we calculate their "gravity" level
      let weightedScore = 0;
      let totalWeight = 0;

      answers.forEach((answer, index) => {
        const question = questions[index];
        const weight = question.weight || 1.0;
        const maxValue = question.maxValue || 2; // Default to 2 if not specified
        weightedScore += answer * weight;
        totalWeight += maxValue * weight; // Use the actual max value for this question
      });

      const normalizedScore = totalWeight > 0 ? weightedScore / totalWeight : 0;

      // Map score to level (this is the "gravity" level, not starting level)
      let calculatedLevel = 1;
      if (normalizedScore >= 0.8) {
        calculatedLevel = 11; // Advanced operations
      } else if (normalizedScore >= 0.65) {
        calculatedLevel = 8; // Active operations
      } else if (normalizedScore >= 0.5) {
        calculatedLevel = 5; // Mid-stage planning
      } else if (normalizedScore >= 0.3) {
        calculatedLevel = 3; // Early planning
      } else {
        calculatedLevel = 1; // Foundation
      }

      // During beta, everyone starts at Level 1
      const startingLevel = 1;

      onComplete(answers, calculatedLevel);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  // Show intro screen first
  if (showIntro) {
    return (
      <div className="flex flex-col items-center text-center space-y-8 max-w-2xl mx-auto">
        <div className="space-y-4">
          <h2 className="text-2xl md:text-3xl font-display font-semibold text-foreground">
            Diagnostic Questions
          </h2>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            The questions on this screen help us understand where you're entering the system — not to evaluate you or limit access.
          </p>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            Your answers help us improve the experience for operators at different stages.
          </p>
        </div>

        <Button
          variant="gold"
          size="xl"
          onClick={() => setShowIntro(false)}
          className="w-full max-w-md h-16 text-xl"
        >
          Begin Questions
        </Button>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="flex flex-col items-center text-center space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <p className="text-sm text-gold font-medium">
          Question {currentQuestion + 1} of {questions.length}
        </p>
        <h2 className="text-xl md:text-2xl font-display font-semibold text-foreground">
          {question.question}
        </h2>
      </div>

      {/* Progress dots */}
      <div className="flex gap-2">
        {questions.map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-colors ${
              index < currentQuestion
                ? 'bg-gold'
                : index === currentQuestion
                ? 'bg-gold/50'
                : 'bg-muted'
            }`}
          />
        ))}
      </div>

      {/* Options */}
      <div className="w-full space-y-3">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswer(index)}
            className={`w-full p-5 rounded-xl border-2 text-left transition-all duration-200 group ${
              answers[currentQuestion] === index
                ? 'border-gold bg-gold/10'
                : 'border-border bg-charcoal hover:border-gold/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`font-medium transition-colors ${
                answers[currentQuestion] === index
                  ? 'text-gold'
                  : 'text-foreground group-hover:text-gold'
              }`}>
                {option}
              </span>
              <ChevronRight className={`w-5 h-5 transition-colors ${
                answers[currentQuestion] === index
                  ? 'text-gold'
                  : 'text-muted-foreground group-hover:text-gold'
              }`} />
            </div>
          </button>
        ))}
      </div>

      {/* Navigation Buttons */}
      <div className="w-full space-y-3 pt-4">
        <Button
          variant="gold"
          size="lg"
          onClick={handleNext}
          disabled={answers[currentQuestion] === undefined}
          className="w-full h-14 text-lg"
        >
          {currentQuestion === questions.length - 1 ? 'Complete Assessment' : 'Next Question'}
          <ChevronRight className="w-5 h-5 ml-2" />
        </Button>

        {currentQuestion > 0 && (
          <Button
            variant="ghost"
            size="lg"
            onClick={handlePrevious}
            className="w-full h-14 text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous Question
          </Button>
        )}
      </div>
    </div>
  );
};

export default AssessmentScreen;
