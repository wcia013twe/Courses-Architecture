import { Button } from '@/components/ui/button';
import { Rocket, Building2, Check, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface OperatorStatusScreenProps {
  value: 'preparing' | 'operating' | null;
  onChange: (value: 'preparing' | 'operating') => void;
  onContinue: () => void;
  onPrevious?: () => void;
}

const OperatorStatusScreen = ({ value, onChange, onContinue, onPrevious }: OperatorStatusScreenProps) => {
  const options = [
    {
      id: 'preparing' as const,
      icon: Rocket,
      title: 'Building your first program',
      description: 'You\'re preparing to start your first program',
    },
    {
      id: 'operating' as const,
      icon: Building2,
      title: 'Managing a program',
      description: 'You\'re managing a program and seeking improvements',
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
        className="space-y-4"
      >
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-bold text-foreground leading-tight">
          What is your current operational status?
        </h2>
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
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full p-7 rounded-xl border-2 text-left transition-all duration-300 relative overflow-hidden ${
                isSelected
                  ? 'border-gold bg-gold/10 shadow-lg shadow-gold/20'
                  : 'border-border bg-charcoal/50 hover:border-gold/50 hover:bg-charcoal/70'
              }`}
            >
              {/* Background glow effect on hover */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-gold/0 via-gold/10 to-gold/0"
                initial={{ x: '-100%', opacity: 0 }}
                whileHover={{ x: '100%', opacity: 1 }}
                transition={{ duration: 0.6 }}
              />

              <div className="flex items-start gap-5 relative z-10">
                <div className="relative">
                  <div
                    className={`w-16 h-16 rounded-lg flex items-center justify-center transition-all duration-300 ${
                      isSelected ? 'bg-gold' : 'bg-muted'
                    }`}
                  >
                    <Icon
                      className={`w-8 h-8 transition-all duration-300 ${
                        isSelected ? 'text-white' : 'text-muted-foreground'
                      }`}
                    />
                  </div>

                  {/* Selected checkmark */}
                  <AnimatePresence>
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gold flex items-center justify-center border-2 border-background"
                      >
                        <Check className="w-4 h-4 text-white" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex-1">
                  <h3
                    className={`text-2xl font-semibold transition-colors duration-300 ${
                      isSelected ? 'text-gold' : 'text-foreground'
                    }`}
                  >
                    {option.title}
                  </h3>
                  <p className="text-muted-foreground text-lg mt-2">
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
        transition={{ delay: 0.5, duration: 0.4 }}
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

export default OperatorStatusScreen;
