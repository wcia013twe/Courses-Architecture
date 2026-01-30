import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';

interface SystemExplanationScreenProps {
  onContinue: () => void;
  onPrevious?: () => void;
}

const SystemExplanationScreen = ({ onContinue, onPrevious }: SystemExplanationScreenProps) => {
  return (
    <div className="flex flex-col items-center text-center space-y-12 max-w-3xl mx-auto">
      {/* Header */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground">
          How this system works
        </h2>
      </motion.div>

      {/* Explanation Content */}
      <motion.div
        className="w-full space-y-6 text-left"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-charcoal/80 to-charcoal/40 border-2 border-gold/20">
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            The THH system is built in execution levels.
          </p>
        </div>

        <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-charcoal/80 to-charcoal/40 border-2 border-gold/20">
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            During beta, everyone begins together so we can test pacing, clarity, and sequencing in real time.
          </p>
        </div>

        <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-charcoal/80 to-charcoal/40 border-2 border-gold/20">
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            The questions on the next screen help us understand where you're entering the system — not to evaluate you or limit access.
          </p>
        </div>

        <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-charcoal/80 to-charcoal/40 border-2 border-gold/20">
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            Your answers help us improve the experience for operators at different stages.
          </p>
        </div>
      </motion.div>

      {/* Navigation buttons */}
      <motion.div
        className="w-full max-w-md space-y-3 pt-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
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

export default SystemExplanationScreen;
