import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface OnboardingLayoutProps {
  children: ReactNode;
  step?: number;
  totalSteps?: number;
  showProgress?: boolean;
  progress?: number;
}

const OnboardingLayout = ({ 
  children, 
  step = 0,
  totalSteps = 10,
  showProgress = true,
  progress: progressProp 
}: OnboardingLayoutProps) => {
  // Use progress prop if provided, otherwise calculate from step/totalSteps
  const progressValue = progressProp ?? (step / totalSteps) * 100;
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Progress indicator */}
      {showProgress && (step > 0 || progressProp !== undefined) && (
        <div className="fixed top-0 left-0 right-0 h-1.5 bg-muted z-50">
          <motion.div 
            className="h-full bg-gold"
            initial={{ width: 0 }}
            animate={{ width: `${progressValue}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      )}
      
      {/* Main content area - scrollable with reduced padding */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-6 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="w-full max-w-2xl lg:max-w-3xl my-auto py-8"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default OnboardingLayout;
