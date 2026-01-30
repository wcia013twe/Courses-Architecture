import { Button } from '@/components/ui/button';
import { Coffee, Calendar, Flame, Check, AlertCircle, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PaceScreenProps {
  value: 'casual' | 'regular' | 'intensive' | null;
  onChange: (value: 'casual' | 'regular' | 'intensive') => void;
  onContinue: () => void;
  onPrevious?: () => void;
}

const PaceScreen = ({ value, onChange, onContinue, onPrevious }: PaceScreenProps) => {
  const options = [
    {
      id: 'casual' as const,
      icon: Coffee,
      title: 'Casual',
      description: 'Self-paced with optional reminders',
      detail: 'No scheduled deadlines',
      color: 'from-amber-500/20 to-amber-500/5',
      intensity: 1,
    },
    {
      id: 'regular' as const,
      icon: Calendar,
      title: 'Regular',
      description: 'Weekly task assignments',
      detail: 'Expected completion within 6 months',
      color: 'from-blue-500/20 to-blue-500/5',
      intensity: 2,
    },
    {
      id: 'intensive' as const,
      icon: Flame,
      title: 'Intensive',
      description: '12-week structured program',
      detail: 'Daily task assignments with deadlines',
      color: 'from-red-500/20 to-red-500/5',
      intensity: 3,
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
      {/* Warning Statement */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="w-full p-3 sm:p-4 rounded-xl bg-crimson/10 border-2 border-crimson/30 backdrop-blur-sm"
      >
        <p className="text-crimson font-medium text-xs sm:text-sm md:text-base flex items-center justify-center gap-2 text-center">
          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
          <span>This platform requires you to complete real-world tasks, not just watch lessons.</span>
        </p>
      </motion.div>

      {/* Question */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="space-y-2 px-2"
      >
        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-display font-bold text-foreground leading-tight">
          What pace do you prefer for this program?
        </h2>
        <p className="text-muted-foreground text-sm sm:text-base md:text-lg">
          This determines reminder frequency and coaching approach.
        </p>
      </motion.div>

      {/* Options */}
      <div className="w-full space-y-3">
        {options.map((option, index) => {
          const Icon = option.icon;
          const isSelected = value === option.id;

          return (
            <motion.button
              key={option.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.1, duration: 0.4 }}
              onClick={() => onChange(option.id)}
              whileHover={{ scale: 1.02, x: 4 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full p-4 sm:p-5 rounded-xl border-2 text-left transition-all duration-300 relative overflow-hidden group ${
                isSelected
                  ? 'border-gold bg-gold/10 shadow-lg shadow-gold/20'
                  : 'border-border bg-charcoal/50 hover:border-gold/50 hover:bg-charcoal/70'
              }`}
            >
              {/* Gradient overlay on hover */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${option.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              />

              {/* Intensity indicator bars */}
              <div className="absolute top-0 right-0 p-2 flex gap-1">
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className={`w-1 rounded-full transition-all duration-300 ${
                      i < option.intensity
                        ? isSelected
                          ? 'bg-gold h-6'
                          : 'bg-gold/40 h-4'
                        : 'bg-muted/20 h-2'
                    }`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.4 + index * 0.1 + i * 0.05 }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-3 sm:gap-4 relative z-10">
                <div className="relative flex-shrink-0">
                  <div
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center transition-all duration-300 ${
                      isSelected ? 'bg-gold shadow-lg shadow-gold/30' : 'bg-muted'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 sm:w-6 sm:h-6 transition-all duration-300 ${
                        isSelected ? 'text-white' : 'text-muted-foreground'
                      }`}
                    />
                  </div>

                  {/* Selected checkmark */}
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
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3
                      className={`font-semibold text-base sm:text-lg md:text-xl transition-colors duration-300 ${
                        isSelected ? 'text-gold' : 'text-foreground'
                      }`}
                    >
                      {option.title}
                    </h3>
                    <span className="text-sm sm:text-base text-muted-foreground">
                      — {option.description}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm sm:text-base mt-1">
                    {option.detail}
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
        transition={{ delay: 0.7, duration: 0.4 }}
        className="w-full max-w-md space-y-3"
      >
        <Button
          variant="gold"
          size="lg"
          onClick={onContinue}
          disabled={!value}
          className="w-full h-14 text-lg relative overflow-hidden group"
        >
          Continue
        </Button>

        {onPrevious && (
          <Button
            variant="ghost"
            size="lg"
            onClick={onPrevious}
            className="w-full h-14 text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
        )}
      </motion.div>
    </motion.div>
  );
};

export default PaceScreen;
