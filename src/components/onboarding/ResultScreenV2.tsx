import { Button } from '@/components/ui/button';
import { TrendingUp, Target, Award, Trophy, Star } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { PlacementResult } from '@/types/onboarding-scoring';

interface ResultScreenV2Props {
  placementResult: PlacementResult | null;
  onComplete: () => void;
  isSaving: boolean;
}

const levelDescriptions: Record<number, { title: string; description: string; icon: React.ReactNode; color: string }> = {
  1: {
    title: 'Foundation Builder',
    description: "You're at the perfect starting point. Level 1 will help you build a strong foundation with core concepts and initial planning.",
    icon: <Target className="w-12 h-12" />,
    color: 'from-gold/20 to-gold/5'
  },
  2: {
    title: 'Vision Shaper',
    description: "You have some experience. Starting at Level 2, you'll refine your vision and dive deeper into strategic planning.",
    icon: <TrendingUp className="w-12 h-12" />,
    color: 'from-blue-500/20 to-blue-500/5'
  },
  3: {
    title: 'Strategy Developer',
    description: "With your background, Level 3 is ideal. You'll focus on developing comprehensive strategies and operational frameworks.",
    icon: <Award className="w-12 h-12" />,
    color: 'from-purple-500/20 to-purple-500/5'
  },
  4: {
    title: 'Implementation Ready',
    description: "Impressive experience. Starting at Level 4, you're ready to focus on program-property fit and advanced implementation.",
    icon: <Award className="w-12 h-12" />,
    color: 'from-crimson/20 to-crimson/5'
  }
};

const ResultScreenV2 = ({ placementResult, onComplete, isSaving }: ResultScreenV2Props) => {
  const shouldReduceMotion = useReducedMotion();
  const [animatedPercentage, setAnimatedPercentage] = useState(0);

  useEffect(() => {
    if (placementResult) {
      const targetPercentage = placementResult.percentage || 0;
      const duration = 1500; // 1.5 seconds
      const steps = 60;
      const increment = targetPercentage / steps;
      let currentStep = 0;

      const timer = setInterval(() => {
        currentStep++;
        if (currentStep >= steps) {
          setAnimatedPercentage(targetPercentage);
          clearInterval(timer);
        } else {
          setAnimatedPercentage(Math.min(increment * currentStep, targetPercentage));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [placementResult]);

  if (!placementResult) {
    return (
      <div className="flex flex-col items-center text-center space-y-6">
        <p className="text-destructive">No placement result available</p>
        <Button onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  const level = placementResult.starting_level;
  const levelInfo = levelDescriptions[level] || levelDescriptions[1];
  const percentage = placementResult.percentage || 0;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut' as const
      }
    }
  };

  const iconVariants = {
    hidden: {
      opacity: 0,
      scale: 0,
      rotate: -180
    },
    visible: {
      opacity: 1,
      scale: 1,
      rotate: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 200,
        damping: 15,
        duration: 0.8
      }
    }
  };

  const badgeVariants = {
    hidden: {
      opacity: 0,
      scale: 0
    },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        delay: 0.5,
        type: 'spring' as const,
        stiffness: 300,
        damping: 20
      }
    }
  };

  return (
    <motion.div
      className="flex flex-col items-center text-center relative px-4 md:px-6 max-w-3xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Achievement Unlocked Banner */}
      <motion.div
        className="mb-6"
        variants={itemVariants}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gold/20 to-gold/10 border border-gold/30 rounded-full">
          <Trophy className="w-5 h-5 text-gold" />
          <span className="text-sm font-semibold text-gold uppercase tracking-wider">
            Placement Complete
          </span>
        </div>
      </motion.div>

      {/* Icon with Level Badge - Dramatic Reveal */}
      <motion.div
        className="relative mb-8"
        variants={itemVariants}
      >
        <motion.div
          className={`relative p-8 rounded-3xl bg-gradient-to-br ${levelInfo.color} border-2 border-gold/30 shadow-2xl`}
          variants={iconVariants}
        >
          <div className="text-gold">
            {levelInfo.icon}
          </div>
        </motion.div>

        {/* Level Badge */}
        <motion.div
          className="absolute -bottom-3 -right-3 bg-gradient-to-br from-gold to-gold-dark text-charcoal rounded-full w-16 h-16 flex items-center justify-center shadow-xl border-4 border-background"
          variants={badgeVariants}
        >
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-tight">Level</div>
            <div className="text-2xl font-bold leading-none">{level}</div>
          </div>
        </motion.div>
      </motion.div>

      {/* Title with Stagger */}
      <motion.div
        className="space-y-4 mb-10"
        variants={itemVariants}
      >
        <motion.h2
          className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground leading-tight"
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          {levelInfo.title}
        </motion.h2>
        <motion.p
          className="text-muted-foreground text-lg md:text-xl max-w-2xl leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          {levelInfo.description}
        </motion.p>
      </motion.div>

      {/* Score Breakdown - Enhanced Design */}
      <motion.div
        className="w-full max-w-2xl mb-8"
        variants={itemVariants}
      >
        <div className="bg-gradient-to-br from-card via-card to-card/90 rounded-2xl border border-gold/20 overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="bg-gradient-to-r from-gold/10 to-transparent p-6 border-b border-gold/20">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-gold" />
              <h3 className="font-semibold text-base uppercase tracking-wider text-gold">
                Your Assessment Results
              </h3>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Overall Score with Animated Progress */}
            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-muted-foreground font-medium">Overall Score</span>
                <span className="text-3xl font-bold bg-gradient-to-r from-gold to-gold-light bg-clip-text text-transparent">
                  {placementResult.total_score.toFixed(0)}
                  <span className="text-lg text-muted-foreground font-normal">
                    {' '}/ {placementResult.max_possible.toFixed(0)}
                  </span>
                </span>
              </div>

              {/* Animated Progress Bar */}
              <div className="relative">
                <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                  <motion.div
                    className="bg-gradient-to-r from-gold-dark via-gold to-gold-light h-3 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, percentage)}%` }}
                    transition={{ duration: 1.5, delay: 0.5, ease: 'easeOut' }}
                  />
                </div>

                {/* Percentage display */}
                <motion.div
                  className="flex justify-end mt-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                >
                  <span className="text-2xl font-bold text-gold">
                    {animatedPercentage.toFixed(0)}%
                  </span>
                </motion.div>
              </div>
            </div>

            {/* Category Breakdown */}
            {placementResult.category_scores && Object.keys(placementResult.category_scores).length > 0 && (
              <motion.div
                className="space-y-3 pt-4 border-t border-gold/10"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.5 }}
              >
                <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                  Category Performance
                </h4>
                <div className="grid gap-3">
                  {Object.entries(placementResult.category_scores).map(([category, score], index) => (
                    <motion.div
                      key={category}
                      className="flex justify-between items-center p-3 bg-muted/50 rounded-lg"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.6 + (index * 0.1) }}
                    >
                      <span className="capitalize text-foreground font-medium">{category}</span>
                      <span className="font-bold text-gold text-lg">{score}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Beta Notice */}
      <motion.div
        className="bg-gradient-to-br from-gold/10 to-gold/5 border border-gold/30 rounded-xl p-6 max-w-2xl mb-10"
        variants={itemVariants}
      >
        <p className="text-base text-gold-light leading-relaxed">
          <strong className="text-gold">Note:</strong> During our beta phase, all users begin at Level 1, which includes orientation as your first lesson. This ensures everyone experiences the complete journey. Your assessment helps us understand your background and customize your experience.
        </p>
      </motion.div>

      {/* Action Button - Enhanced */}
      <motion.div variants={itemVariants}>
        <Button
          onClick={onComplete}
          disabled={isSaving}
          size="lg"
          className="bg-gradient-to-r from-gold to-gold-dark hover:from-gold-dark hover:to-gold text-charcoal font-bold px-12 py-7 text-xl rounded-xl shadow-2xl border-2 border-gold-light/50 transition-all duration-300"
        >
          {isSaving ? (
            <>
              <span className="mr-2 inline-block">⏳</span>
              Saving Your Progress...
            </>
          ) : (
            <>
              <Trophy className="w-6 h-6 mr-3 inline-block" />
              Start Your Journey
            </>
          )}
        </Button>
      </motion.div>
    </motion.div>
  );
};

export default ResultScreenV2;