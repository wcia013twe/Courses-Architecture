import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';

interface MotivationScreenProps {
  value: string;
  onChange: (value: string) => void;
  onContinue: () => void;
  onPrevious?: () => void;
}

const MotivationScreen = ({ value, onChange, onContinue, onPrevious }: MotivationScreenProps) => {
  const charCount = value.trim().length;
  const isValid = charCount >= 15;
  const progress = Math.min((charCount / 15) * 100, 100);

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
          What brought you here?
        </h2>
        <p className="text-muted-foreground text-sm sm:text-base md:text-lg">
          This doesn't need to be clear yet. Curiosity, frustration, or a half-formed idea are all valid.
        </p>
        <p className="text-xs sm:text-sm text-muted-foreground/80">
          This helps Toni AI support you and can appear in your About Me so other operators understand your stage and vision.
        </p>
      </motion.div>

      {/* Text Input */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="w-full"
      >
        <div className="relative">
          <Textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="I'm exploring this because…"
            className={`min-h-[160px] sm:min-h-[180px] md:min-h-[200px] text-base sm:text-lg p-4 sm:p-5 md:p-6 bg-charcoal/50 backdrop-blur-sm border-2 focus:border-gold resize-none transition-all duration-300 ${
              charCount > 0 && !isValid
                ? 'border-destructive focus:border-destructive'
                : charCount > 0 && isValid
                ? 'border-gold/40'
                : 'border-gold/20'
            }`}
          />

          {/* Progress indicator */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted/20 rounded-b-lg overflow-hidden">
            <motion.div
              className={`h-full transition-colors duration-300 ${
                isValid ? 'bg-gold' : 'bg-gold/40'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <div className="flex justify-between items-start mt-4 gap-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-sm text-muted-foreground text-left"
          >
            Your response is private and will help Toni guide you more effectively.
          </motion.p>

          <span
            className={`text-sm font-medium whitespace-nowrap transition-colors duration-300 ${
              isValid ? 'text-gold' : charCount > 0 ? 'text-destructive' : 'text-muted-foreground'
            }`}
          >
            {charCount}/15
          </span>
        </div>

        <AnimatePresence mode="wait">
          {charCount > 0 && !isValid && (
            <motion.p
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.2 }}
              className="text-sm text-destructive text-left overflow-hidden"
            >
              Write at least 15 characters to continue
            </motion.p>
          )}
          {isValid && (
            <motion.p
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.2 }}
              className="text-sm text-gold text-left overflow-hidden"
            >
              Ready to continue
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Navigation buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="w-full max-w-md space-y-3"
      >
        <Button
          variant="gold"
          size="xl"
          onClick={onContinue}
          disabled={!isValid}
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

export default MotivationScreen;
