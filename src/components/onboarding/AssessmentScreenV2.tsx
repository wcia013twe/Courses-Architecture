import { useState } from 'react';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { getOnboardingQuestions } from '@/data/onboardingQuestions';
import { motion, AnimatePresence } from 'framer-motion';
import type {
  OnboardingQuestion,
  OnboardingResponses
} from '@/types/onboarding-scoring';

interface AssessmentScreenV2Props {
  onComplete: (responses: OnboardingResponses) => void;
}

const AssessmentScreenV2 = ({ onComplete }: AssessmentScreenV2Props) => {
  // Load questions directly from static data (no async needed)
  const questions = getOnboardingQuestions();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<OnboardingResponses>({});
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [direction, setDirection] = useState(1); // 1 for forward, -1 for backward

  const handleAnswer = (questionId: string, answerKey: string) => {
    // Animate selection first
    setSelectedAnswer(answerKey);

    // Wait for animation before transitioning
    setTimeout(() => {
      const newResponses = {
        ...responses,
        [questionId]: answerKey
      };
      setResponses(newResponses);
      setSelectedAnswer(null);
      setDirection(1);

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        // All questions answered - submit responses
        onComplete(newResponses);
      }
    }, 400);
  };

  const handlePrevious = () => {
    setDirection(-1);
    setCurrentQuestionIndex(currentQuestionIndex - 1);
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100;

  // Animation variants
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
      scale: 0.9
    })
  };

  return (
    <div className="flex flex-col items-center text-center space-y-6 relative">
      {/* Back Button - Top Left */}
      {currentQuestionIndex > 0 && (
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={handlePrevious}
          className="absolute -top-4 left-0 flex items-center gap-2 text-sm text-muted-foreground hover:text-gold transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Previous</span>
        </motion.button>
      )}

      {/* Animated Progress Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full space-y-2"
      >
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-gold">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
          <span className="text-muted-foreground">
            {Math.round(progressPercentage)}%
          </span>
        </div>

        <div className="h-2 bg-muted/30 rounded-full overflow-hidden backdrop-blur-sm">
          <motion.div
            className="h-full bg-gradient-to-r from-gold-dark via-gold to-gold-light"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>

        {/* Progress Dots */}
        <div className="flex gap-2 justify-center pt-2">
          {questions.map((q, index) => {
            const isAnswered = responses[q.id] !== undefined;
            const isCurrent = index === currentQuestionIndex;

            return (
              <motion.div
                key={q.id}
                initial={false}
                animate={{
                  scale: isCurrent ? 1.3 : 1,
                  backgroundColor: isAnswered
                    ? 'hsl(var(--gold))'
                    : isCurrent
                    ? 'hsl(var(--gold) / 0.5)'
                    : 'hsl(var(--muted))'
                }}
                transition={{ duration: 0.3 }}
                className="w-2 h-2 rounded-full"
                title={`${q.category}: ${isAnswered ? 'Answered' : 'Not answered'}`}
              />
            );
          })}
        </div>
      </motion.div>

      {/* Question Content - Animated */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentQuestionIndex}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 300, damping: 30 },
            opacity: { duration: 0.3 },
            scale: { duration: 0.3 }
          }}
          className="space-y-3 w-full"
        >
          <motion.h2
            className="text-xl md:text-2xl font-display font-semibold text-foreground"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {currentQuestion.current_text}
          </motion.h2>
          <motion.p
            className="text-xs text-muted-foreground inline-flex items-center gap-1 bg-muted/30 px-3 py-1 rounded-full"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gold" />
            {currentQuestion.category}
          </motion.p>
        </motion.div>
      </AnimatePresence>

      {/* Answer Options - Staggered Animation */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          className="w-full space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {currentQuestion.current_options.map((option, index) => {
            const isSelected = selectedAnswer === option.key;

            return (
              <motion.button
                key={option.key}
                onClick={() => handleAnswer(currentQuestion.id, option.key)}
                disabled={selectedAnswer !== null}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: 0.1 + index * 0.08,
                  duration: 0.3
                }}
                whileHover={!selectedAnswer ? {
                  scale: 1.02,
                  borderColor: 'hsl(var(--gold) / 0.5)',
                  boxShadow: '0 0 20px hsl(var(--gold) / 0.1)'
                } : {}}
                whileTap={!selectedAnswer ? { scale: 0.98 } : {}}
                className={`w-full p-5 rounded-xl border-2 text-left transition-all duration-300 group relative overflow-hidden ${
                  isSelected
                    ? 'border-gold bg-gold/10 shadow-lg shadow-gold/20'
                    : 'border-border bg-charcoal/50 backdrop-blur-sm'
                }`}
              >
                {/* Animated background on hover */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                  initial={false}
                />

                <div className="flex items-center justify-between relative z-10">
                  <div className="flex-1 flex items-center gap-3">
                    {/* Option number badge */}
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold transition-colors ${
                        isSelected
                          ? 'bg-gold text-charcoal'
                          : 'bg-muted/50 text-muted-foreground group-hover:bg-gold/20 group-hover:text-gold'
                      }`}
                    >
                      {index + 1}
                    </div>

                    <div>
                      <span className={`font-medium transition-colors ${
                        isSelected
                          ? 'text-gold'
                          : 'text-foreground group-hover:text-gold'
                      }`}>
                        {option.label}
                      </span>
                    </div>
                  </div>

                  <ChevronRight className={`w-5 h-5 transition-colors ${
                    isSelected
                      ? 'text-gold'
                      : 'text-muted-foreground group-hover:text-gold'
                  }`} />
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default AssessmentScreenV2;