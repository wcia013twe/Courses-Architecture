import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { User, ChevronLeft } from 'lucide-react';

interface NameScreenProps {
  value: string;
  onChange: (value: string) => void;
  onContinue: () => void;
  onPrevious?: () => void;
}

const NameScreen = ({ value, onChange, onContinue, onPrevious }: NameScreenProps) => {
  const isValid = value.trim().length >= 2;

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
        className="space-y-3 sm:space-y-4"
      >
        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-display font-bold text-foreground leading-tight px-2">
          Your name
        </h2>
        <p className="text-muted-foreground text-sm sm:text-base md:text-lg px-2">
          Required for platform identification and progress tracking.
        </p>
      </motion.div>

      {/* Input */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="relative">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="First and last name"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`pl-11 sm:pl-12 h-12 sm:h-14 text-base sm:text-lg bg-charcoal/50 backdrop-blur-sm border-2 transition-all duration-300 ${
              value.trim().length > 0 && !isValid
                ? 'border-destructive focus:border-destructive'
                : 'focus:border-gold'
            }`}
            autoFocus
          />
        </div>
        {value.trim().length > 0 && !isValid && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="text-sm text-destructive mt-2 text-left"
          >
            Enter at least 2 characters
          </motion.p>
        )}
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
          size="lg"
          onClick={onContinue}
          disabled={!isValid}
          className="w-full h-12 sm:h-14 text-base sm:text-lg relative overflow-hidden group"
        >
          <motion.span
            className="relative z-10"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            Continue
          </motion.span>
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-gold/0 via-white/20 to-gold/0"
            initial={{ x: '-100%' }}
            animate={{ x: isValid ? '100%' : '-100%' }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.5 }}
          />
        </Button>

        {onPrevious && (
          <Button
            variant="ghost"
            size="lg"
            onClick={onPrevious}
            className="w-full h-12 sm:h-14 text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
        )}
      </motion.div>
    </motion.div>
  );
};

export default NameScreen;
