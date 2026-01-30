import { Button } from '@/components/ui/button';
import { motion, useReducedMotion } from 'framer-motion';
const fullLogo = '/assets/LOGO-NOBG.png';

interface EntryScreenProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

const EntryScreen = ({ onGetStarted, onLogin }: EntryScreenProps) => {
  const shouldReduceMotion = useReducedMotion();

  // Enhanced animation variants with reduced motion fallback
  const fadeUp = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 20,
      scale: shouldReduceMotion ? 1 : 0.95
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1] as const // Custom easing for smooth, professional feel
      }
    }
  };

  const fadeIn = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: 'easeOut' as const
      }
    }
  };

  // Staggered children container
  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  // Individual stagger items
  const staggerItem = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1] as const
      }
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center text-center min-h-[70vh] py-8 overflow-hidden">
      {/* Subtle animated background gradient */}
      <motion.div
        className="absolute inset-0 opacity-30 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.08) 0%, transparent 70%)'
        }}
      />

      {/* Hero Group - increased max-width for better desktop presence */}
      <motion.div
        className="relative flex flex-col items-center w-full max-w-xl lg:max-w-2xl px-6 md:px-8"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {/* Logo with scale animation */}
        <motion.div
          variants={staggerItem}
          className="mb-10"
          whileHover={{
            scale: shouldReduceMotion ? 1 : 1.05,
            transition: { duration: 0.3, ease: 'easeOut' }
          }}
        >
          <img
            src={fullLogo}
            alt="BSOVEREIGN"
            className="h-24 md:h-32 lg:h-36 w-auto drop-shadow-lg"
          />
        </motion.div>

        {/* Headline with gradient shimmer effect */}
        <motion.h1
          className="relative text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground leading-tight"
          variants={staggerItem}
        >
          <span className="relative inline-block">
            The Operating System for<br />Housing Operators
            {/* Subtle gold underline accent */}
            <motion.span
              className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold to-transparent opacity-40"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.6, ease: 'easeOut' }}
            />
          </span>
        </motion.h1>

        {/* Subhead with improved readability */}
        <motion.p
          className="text-muted-foreground text-base sm:text-lg md:text-xl lg:text-2xl leading-relaxed mt-6 sm:mt-8 md:mt-10 max-w-3xl"
          variants={staggerItem}
        >
          From enrollment to certification — build, launch, and operate compliant transitional housing programs through structured curriculum, applied execution, and operational accountability.
        </motion.p>

        {/* CTAs with enhanced hover states */}
        <motion.div
          className="flex flex-col gap-3 sm:gap-4 w-full max-w-md mt-8 sm:mt-12 md:mt-14"
          variants={staggerItem}
        >
          <motion.div
            whileHover={{
              scale: shouldReduceMotion ? 1 : 1.02,
              transition: { duration: 0.2, ease: 'easeOut' }
            }}
            whileTap={{
              scale: shouldReduceMotion ? 1 : 0.98,
              transition: { duration: 0.1 }
            }}
          >
            <Button
              variant="gold"
              size="xl"
              onClick={onGetStarted}
              className="w-full h-14 sm:h-16 text-lg sm:text-xl shadow-xl hover:shadow-2xl transition-shadow duration-300"
            >
              Begin Application
            </Button>
          </motion.div>

          <motion.div
            whileHover={{
              scale: shouldReduceMotion ? 1 : 1.01,
              transition: { duration: 0.2, ease: 'easeOut' }
            }}
            whileTap={{
              scale: shouldReduceMotion ? 1 : 0.99,
              transition: { duration: 0.1 }
            }}
          >
            <Button
              variant="outline"
              size="xl"
              onClick={onLogin}
              className="w-full h-12 sm:h-14 text-base sm:text-lg border-muted-foreground/30 hover:border-gold/50 hover:text-gold transition-colors duration-300"
            >
              Sign In
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default EntryScreen;
