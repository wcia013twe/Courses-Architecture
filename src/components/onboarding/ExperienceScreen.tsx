import { Button } from '@/components/ui/button';
import { Sprout, TrendingUp, Award, Check, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ExperienceScreenProps {
  value: 'beginner' | 'some' | 'experienced' | null;
  onChange: (value: 'beginner' | 'some' | 'experienced') => void;
  onContinue: () => void;
  onPrevious?: () => void;
}

const ExperienceScreen = ({ value, onChange, onContinue, onPrevious }: ExperienceScreenProps) => {
  const options = [
    {
      id: 'beginner' as const,
      icon: Sprout,
      title: 'New to housing operations',
      description: 'No prior experience managing transitional housing programs',
      color: 'from-emerald-500/20 to-emerald-500/5',
    },
    {
      id: 'some' as const,
      icon: TrendingUp,
      title: 'Limited experience',
      description: 'Foundational knowledge with limited operational experience',
      color: 'from-blue-500/20 to-blue-500/5',
    },
    {
      id: 'experienced' as const,
      icon: Award,
      title: 'Experienced operator seeking systems',
      description: 'You have operational experience but require structured systems and accountability',
      color: 'from-purple-500/20 to-purple-500/5',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center text-center space-y-6"
    >
      {/* Question */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="space-y-3 sm:space-y-4 px-2"
      >
        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-display font-bold text-foreground leading-tight">
          How familiar are you with housing operations?
        </h2>
        <p className="text-muted-foreground text-sm sm:text-base md:text-lg">
          This determines your starting point in the curriculum.
        </p>
      </motion.div>

      {/* Options */}
      <div className="w-full space-y-4">
        {options.map((option, index) => {
          const Icon = option.icon;
          const isSelected = value === option.id;

          return (
            <motion.button
              key={option.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.1, duration: 0.4 }}
              onClick={() => onChange(option.id)}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full p-5 sm:p-6 md:p-7 rounded-xl border-2 text-left transition-all duration-300 relative overflow-hidden group ${
                isSelected
                  ? 'border-gold bg-gold/10 shadow-lg shadow-gold/20'
                  : 'border-border bg-charcoal/50 hover:border-gold/50 hover:bg-charcoal/70'
              }`}
            >
              {/* Gradient overlay on hover */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${option.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              />

              <div className="flex items-center gap-3 sm:gap-4 md:gap-5 relative z-10">
                <div className="relative flex-shrink-0">
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-lg flex items-center justify-center transition-all duration-300 ${
                      isSelected ? 'bg-gold shadow-lg shadow-gold/30' : 'bg-muted'
                    }`}
                  >
                    <Icon
                      className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 transition-all duration-300 ${
                        isSelected ? 'text-white' : 'text-muted-foreground'
                      }`}
                    />
                  </div>

                  {/* Selected checkmark badge */}
                  <AnimatePresence>
                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gold flex items-center justify-center border-2 border-background shadow-lg"
                      >
                        <Check className="w-4 h-4 text-white" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex-1 min-w-0">
                  <h3
                    className={`font-semibold text-base sm:text-lg md:text-xl lg:text-2xl transition-colors duration-300 ${
                      isSelected ? 'text-gold' : 'text-foreground'
                    }`}
                  >
                    {option.title}
                  </h3>
                  <p className="text-muted-foreground text-sm sm:text-base md:text-lg mt-1 sm:mt-2">
                    {option.description}
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Navigation buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="w-full max-w-md space-y-3"
      >
        <Button
          variant="gold"
          size="xl"
          onClick={onContinue}
          disabled={!value}
          className="w-full h-16 text-xl relative overflow-hidden group"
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
    </motion.div>
  );
};

export default ExperienceScreen;
