import { Button } from '@/components/ui/button';
import { Target, Cog, Repeat, BadgeCheck, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';

interface AchievementsScreenProps {
  onContinue: () => void;
  onPrevious?: () => void;
}

const AchievementsScreen = ({ onContinue, onPrevious }: AchievementsScreenProps) => {
  const achievements = [
    {
      icon: Target,
      title: 'Launch or stabilize a housing program',
      number: '01',
      description: 'Move from planning to operational execution',
    },
    {
      icon: Cog,
      title: 'Build systems instead of reacting',
      number: '02',
      description: 'Establish repeatable processes and frameworks',
    },
    {
      icon: Repeat,
      title: 'Execute consistently, not sporadically',
      number: '03',
      description: 'Maintain accountability through structured milestones',
    },
    {
      icon: BadgeCheck,
      title: 'Earn credibility through action',
      number: '04',
      description: 'Document progress and demonstrate competence',
    },
  ];

  return (
    <div className="flex flex-col items-center text-center space-y-12 max-w-4xl mx-auto">
      {/* Header */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground">
          What you can achieve
        </h2>
        <p className="text-lg md:text-xl text-muted-foreground">
          Operators who complete this program will:
        </p>
      </motion.div>

      {/* Achievements - Enhanced with visual depth */}
      <div className="w-full space-y-5">
        {achievements.map((achievement, index) => {
          const Icon = achievement.icon;

          return (
            <motion.div
              key={achievement.number}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="relative group"
            >
              <div className="relative p-6 md:p-8 rounded-2xl bg-gradient-to-br from-charcoal/80 to-charcoal/40 border-2 border-gold/20 hover:border-gold/40 transition-all duration-300 shadow-lg hover:shadow-xl">
                {/* Background accent */}
                <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Content wrapper */}
                <div className="relative flex items-start gap-6">
                  {/* Number indicator */}
                  <div className="flex-shrink-0">
                    <div className="text-6xl md:text-7xl font-display font-bold text-gold/20 leading-none">
                      {achievement.number}
                    </div>
                  </div>

                  {/* Icon and text */}
                  <div className="flex-1 pt-2">
                    <div className="flex items-start gap-4 mb-3">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gold/20 flex items-center justify-center group-hover:bg-gold/30 transition-colors duration-300">
                        <Icon className="w-6 h-6 text-gold" strokeWidth={2} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl md:text-2xl font-semibold text-foreground leading-tight mb-2">
                          {achievement.title}
                        </h3>
                        <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                          {achievement.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Decorative line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Navigation buttons - Larger and more prominent */}
      <motion.div
        className="w-full max-w-md space-y-3 pt-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <Button
          variant="gold"
          size="xl"
          onClick={onContinue}
          className="w-full h-16 text-xl font-semibold shadow-2xl hover:shadow-gold/50 transition-all duration-300"
        >
          Continue
        </Button>

        {onPrevious && (
          <Button
            variant="ghost"
            size="xl"
            onClick={onPrevious}
            className="w-full h-16 text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
        )}
      </motion.div>
    </div>
  );
};

export default AchievementsScreen;
