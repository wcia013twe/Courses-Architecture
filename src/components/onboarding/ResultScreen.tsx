import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles, ArrowRight, Lock, Unlock } from 'lucide-react';
import { LEVELS } from '@/data/levels';
import { motion, AnimatePresence } from 'framer-motion';

interface ResultScreenProps {
  startingLevel: number;
  calculatedLevel?: number;
  onEnter: () => void;
  isReconfigure?: boolean;
  isSaving?: boolean;
}

// Dynamic level descriptions based on calculated level
const getLevelDescription = (levelId: number) => {
  const descriptions: Record<number, { title: string; description: string; insights: string[] }> = {
    1: {
      title: "Foundation Builder",
      description: "You're starting at the beginning—building your core story, defining your WHY, and establishing the foundation that will support everything you create.",
      insights: [
        "Build your WHY through your witness moment",
        "Create your foundation statement",
        "Establish non-negotiable boundaries"
      ]
    },
    2: {
      title: "Vision Architect",
      description: "You have clarity on your foundation. Now you'll design the transformation framework—defining who you serve, what change you create, and how you measure real impact.",
      insights: [
        "Design your transformation framework",
        "Define your ideal resident profile",
        "Create measurable impact metrics"
      ]
    },
    3: {
      title: "Program Designer",
      description: "You understand transformation. Now you'll build the structure—crafting your program model, designing your intake process, and creating the systems that deliver results.",
      insights: [
        "Build your program model",
        "Design intake and screening systems",
        "Create operational frameworks"
      ]
    },
    4: {
      title: "Legal Strategist",
      description: "Your program has structure. Now you'll protect it—establishing your legal entity, understanding compliance, and building the infrastructure that keeps you safe.",
      insights: [
        "Establish your legal entity",
        "Navigate compliance requirements",
        "Protect your mission legally"
      ]
    },
    5: {
      title: "Financial Architect",
      description: "You have legal protection. Now you'll build financial sustainability—creating your funding model, designing your budget, and establishing revenue streams.",
      insights: [
        "Design your funding model",
        "Build sustainable budgets",
        "Create diversified revenue streams"
      ]
    },
    6: {
      title: "Brand Builder",
      description: "You have financial clarity. Now you'll build visibility—crafting your brand identity, telling your story, and creating the presence that attracts support.",
      insights: [
        "Craft your brand identity",
        "Tell your story powerfully",
        "Build authentic visibility"
      ]
    },
    7: {
      title: "Relationship Strategist",
      description: "Your brand has presence. Now you'll build strategic partnerships—cultivating relationships, creating collaborations, and expanding your network.",
      insights: [
        "Build strategic partnerships",
        "Cultivate key relationships",
        "Expand your support network"
      ]
    },
    8: {
      title: "Launch Orchestrator",
      description: "You have partnerships in place. Now you'll activate—launching your program, welcoming your first residents, and bringing your vision to life.",
      insights: [
        "Execute your launch plan",
        "Welcome your first residents",
        "Activate your transformation"
      ]
    },
    9: {
      title: "Operations Master",
      description: "Your program is live. Now you'll optimize—refining your systems, strengthening your operations, and scaling what works.",
      insights: [
        "Refine operational systems",
        "Optimize for efficiency",
        "Scale proven processes"
      ]
    },
    10: {
      title: "Impact Measurer",
      description: "You're operating smoothly. Now you'll prove your impact—tracking outcomes, measuring transformation, and documenting your success.",
      insights: [
        "Track meaningful outcomes",
        "Measure real transformation",
        "Document your impact"
      ]
    },
    11: {
      title: "Growth Strategist",
      description: "You've proven your model. Now you'll scale—expanding your reach, replicating your success, and multiplying your impact.",
      insights: [
        "Expand your reach",
        "Replicate your model",
        "Multiply your impact"
      ]
    }
  };

  return descriptions[levelId] || descriptions[1];
};

const ResultScreen = ({
  startingLevel,
  calculatedLevel,
  onEnter,
  isReconfigure = false,
  isSaving = false
}: ResultScreenProps) => {
  const [showContent, setShowContent] = useState(false);
  const [unlockedLevels, setUnlockedLevels] = useState<number[]>([]);

  const level = LEVELS.find(l => l.id === startingLevel) || LEVELS[0];
  const calculatedLevelData = calculatedLevel ? LEVELS.find(l => l.id === calculatedLevel) : null;
  const showCalculatedLevel = Boolean(calculatedLevel);
  const levelInfo = getLevelDescription(calculatedLevel || 1);

  // Trigger content reveal after mount
  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 300);
    return () => clearTimeout(timer);
  }, []);

  // Animate level unlocking
  useEffect(() => {
    if (calculatedLevel && calculatedLevel > 1) {
      const unlockLevels = () => {
        for (let i = 1; i <= calculatedLevel; i++) {
          setTimeout(() => {
            setUnlockedLevels(prev => [...prev, i]);
          }, i * 150);
        }
      };
      unlockLevels();
    }
  }, [calculatedLevel]);

  return (
    <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
      <AnimatePresence mode="wait">
        {showContent && (
          <>
            {/* Celebration Header */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 20,
                delay: 0.1
              }}
              className="relative"
            >
              {/* Animated rings */}
              <motion.div
                className="absolute inset-0 -m-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-gold/30"
                  animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.5, 0, 0.5]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeOut"
                  }}
                />
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-gold/20"
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.3, 0, 0.3]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeOut",
                    delay: 0.4
                  }}
                />
              </motion.div>

              {/* Central icon */}
              <motion.div
                className="relative w-24 h-24 rounded-full gradient-gold flex items-center justify-center shadow-2xl"
                animate={{
                  boxShadow: [
                    "0 10px 40px rgba(212, 175, 55, 0.3)",
                    "0 15px 60px rgba(212, 175, 55, 0.5)",
                    "0 10px 40px rgba(212, 175, 55, 0.3)"
                  ]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Sparkles className="w-12 h-12 text-white" />
              </motion.div>

              {/* Floating particles */}
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full bg-gold"
                  style={{
                    left: `${50 + 40 * Math.cos((i * Math.PI * 2) / 6)}%`,
                    top: `${50 + 40 * Math.sin((i * Math.PI * 2) / 6)}%`,
                  }}
                  animate={{
                    y: [-10, -20, -10],
                    opacity: [0.8, 0.3, 0.8],
                    scale: [1, 0.8, 1]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </motion.div>

            {/* Assessment Complete */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-2"
            >
              <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
                Assessment Complete
              </h1>
              <p className="text-muted-foreground text-lg">
                Your builder journey begins here
              </p>
            </motion.div>

            {/* Calculated Level Display */}
            {showCalculatedLevel && !isReconfigure && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, type: "spring", stiffness: 200 }}
                className="w-full p-8 rounded-2xl bg-gradient-to-br from-gold/10 via-gold/5 to-transparent border-2 border-gold/30 space-y-6"
              >
                {/* Level Badge */}
                <div className="flex justify-center">
                  <motion.div
                    initial={{ rotate: -10, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ delay: 0.8, type: "spring", stiffness: 300 }}
                    className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gold text-white font-bold text-xl shadow-lg"
                  >
                    <Unlock className="w-6 h-6" />
                    Level {calculatedLevel}
                  </motion.div>
                </div>

                {/* Level Title */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0 }}
                >
                  <h2 className="text-2xl md:text-3xl font-display font-bold text-gold mb-2">
                    {levelInfo.title}
                  </h2>
                  <p className="text-base text-muted-foreground">
                    {calculatedLevelData?.name}
                  </p>
                </motion.div>

                {/* Level Description */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="text-lg text-foreground leading-relaxed"
                >
                  {levelInfo.description}
                </motion.p>

                {/* Key Insights */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.4 }}
                  className="space-y-3"
                >
                  <h3 className="text-sm font-semibold text-gold uppercase tracking-wide">
                    What You'll Build
                  </h3>
                  {levelInfo.insights.map((insight, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.6 + index * 0.1 }}
                      className="flex items-start gap-3 text-left"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-gold mt-2 flex-shrink-0" />
                      <p className="text-base text-muted-foreground">
                        {insight}
                      </p>
                    </motion.div>
                  ))}
                </motion.div>

                {/* Level Progress Visual */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.8 }}
                  className="pt-4"
                >
                  <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wide">
                    Your Placement
                  </p>
                  <div className="flex gap-1.5 justify-center">
                    {LEVELS.slice(0, 11).map((lvl) => (
                      <motion.div
                        key={lvl.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{
                          scale: unlockedLevels.includes(lvl.id) ? 1 : 0.7,
                          opacity: unlockedLevels.includes(lvl.id) ? 1 : 0.3
                        }}
                        transition={{ delay: lvl.id * 0.15 }}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                          unlockedLevels.includes(lvl.id)
                            ? 'bg-gold text-white shadow-lg'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {unlockedLevels.includes(lvl.id) ? (
                          <Unlock className="w-4 h-4" />
                        ) : (
                          <Lock className="w-3 h-3" />
                        )}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Beta Cohort Explanation */}
            {!isReconfigure && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: showCalculatedLevel ? 2.0 : 0.8 }}
                className="w-full p-6 rounded-xl bg-charcoal/50 border border-gold/20 space-y-4"
              >
                <h3 className="text-lg font-semibold text-foreground text-left">
                  Starting Together at Level 1
                </h3>
                <p className="text-base text-muted-foreground leading-relaxed text-left">
                  During beta, everyone begins together at Level 1 so the system can be tested in real time. As we progress, you'll notice certain levels feel immediately relevant—that's intentional.
                </p>
                <p className="text-base text-muted-foreground leading-relaxed text-left">
                  Your feedback helps us refine pacing and support for operators entering at different stages.
                </p>
              </motion.div>
            )}

            {/* What Happens Next */}
            {!isReconfigure && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: showCalculatedLevel ? 2.2 : 1.0 }}
                className="w-full space-y-4"
              >
                <h3 className="text-xl font-display font-semibold text-foreground">
                  What happens next
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    "Start at Level 1 with your cohort",
                    "Weekly calendar sessions align with app",
                    "Toni AI available for guidance",
                    "Email reminders and updates"
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: (showCalculatedLevel ? 2.3 : 1.1) + index * 0.1 }}
                      className="flex items-start gap-3 text-left p-4 rounded-lg bg-muted/30"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-gold mt-2 flex-shrink-0" />
                      <p className="text-base text-muted-foreground">{item}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Final Reassurance */}
            {!isReconfigure && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: showCalculatedLevel ? 2.6 : 1.4 }}
                className="w-full p-6 rounded-xl bg-gradient-to-r from-gold/10 to-transparent border-l-4 border-gold"
              >
                <p className="text-lg font-medium text-foreground">
                  You're not behind. You're not early. You're exactly where you need to be to start.
                </p>
              </motion.div>
            )}

            {/* Enter Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: showCalculatedLevel ? 2.8 : 1.6 }}
              className="w-full"
            >
              <Button
                variant="gold"
                size="xl"
                onClick={onEnter}
                disabled={isSaving}
                className="w-full max-w-md h-16 text-xl group relative overflow-hidden"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <span className="relative z-10 flex items-center">
                      {isReconfigure ? 'Return to Dashboard' : 'Begin Level 1'}
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 1,
                        ease: "easeInOut"
                      }}
                    />
                  </>
                )}
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResultScreen;
