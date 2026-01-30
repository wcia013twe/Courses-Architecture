import { Button } from '@/components/ui/button';
import { Mail, MailX, Check, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NotificationsScreenProps {
  value: boolean | null;
  onChange: (value: boolean) => void;
  onContinue: () => void;
  onPrevious?: () => void;
}

const NotificationsScreen = ({ value, onChange, onContinue, onPrevious }: NotificationsScreenProps) => {
  const options = [
    {
      id: true,
      icon: Mail,
      title: 'Yes, send me email reminders',
      description: 'Receive weekly check-ins and milestone prompts to stay on track',
      benefit: 'Recommended for accountability',
      color: 'from-green-500/20 to-green-500/5',
    },
    {
      id: false,
      icon: MailX,
      title: "No email reminders",
      description: 'Proceed through the platform without scheduled reminders',
      benefit: 'Self-directed approach',
      color: 'from-slate-500/20 to-slate-500/5',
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
          Would you like email reminders to support your progress?
        </h2>
        <p className="text-muted-foreground text-base md:text-lg">
          Email reminders help maintain consistent progress through structured check-ins.
        </p>
      </motion.div>

      {/* Options */}
      <div className="w-full space-y-4">
        {options.map((option, index) => {
          const Icon = option.icon;
          const isSelected = value === option.id;

          return (
            <motion.button
              key={String(option.id)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.15, duration: 0.4 }}
              onClick={() => onChange(option.id)}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full p-7 rounded-xl border-2 text-left transition-all duration-300 relative overflow-hidden group ${
                isSelected
                  ? 'border-gold bg-gold/10 shadow-lg shadow-gold/20'
                  : 'border-border bg-charcoal/50 hover:border-gold/50 hover:bg-charcoal/70'
              }`}
            >
              {/* Gradient overlay on hover */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${option.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              />

              {/* Recommended badge for first option */}
              {option.id && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="absolute top-3 right-3 px-3 py-1 rounded-full bg-gold/20 border border-gold/30 text-xs font-medium text-gold"
                >
                  <span>Recommended</span>
                </motion.div>
              )}

              <div className="flex items-center gap-5 relative z-10">
                <div className="relative">
                  <div
                    className={`w-16 h-16 rounded-lg flex items-center justify-center transition-all duration-300 ${
                      isSelected ? 'bg-gold shadow-lg shadow-gold/30' : 'bg-muted'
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
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{
                      opacity: isSelected ? 1 : 0,
                      height: isSelected ? 'auto' : 0,
                    }}
                    transition={{ duration: 0.3 }}
                    className="text-gold/80 text-sm mt-2 font-medium overflow-hidden"
                  >
                    {option.benefit}
                  </motion.p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Microcopy about future options */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="text-base text-muted-foreground max-w-md"
      >
        Email reminders are the current notification method. Additional channels (SMS, in-app) are in development.
      </motion.p>

      {/* Navigation buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.4 }}
        className="w-full max-w-md space-y-3"
      >
        <Button
          variant="gold"
          size="xl"
          onClick={onContinue}
          disabled={value === null}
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

export default NotificationsScreen;
