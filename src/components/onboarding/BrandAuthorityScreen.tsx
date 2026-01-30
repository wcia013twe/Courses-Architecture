import { Button } from '@/components/ui/button';
import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';

interface BrandAuthorityScreenProps {
  onContinue: () => void;
  onPrevious?: () => void;
}

const BrandAuthorityScreen = ({ onContinue, onPrevious }: BrandAuthorityScreenProps) => {
  const shouldReduceMotion = useReducedMotion();
  const [videoLoaded, setVideoLoaded] = useState(false);

  // YouTube video ID extracted from https://youtu.be/90bV48D-3W4
  const videoId = '90bV48D-3W4';

  // Staggered animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1] as const
      }
    }
  };

  const videoVariants = {
    hidden: {
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.95
    },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.7,
        ease: [0.16, 1, 0.3, 1] as const
      }
    }
  };

  const highlightVariants = {
    hidden: {
      backgroundPosition: '200% center'
    },
    visible: {
      backgroundPosition: '-200% center',
      transition: {
        duration: 3,
        ease: 'linear',
        repeat: Infinity,
        repeatDelay: 2
      }
    }
  };

  return (
    <motion.div
      className="flex flex-col items-center text-center space-y-6 w-full"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Video Section Container */}
      <motion.div
        className="w-full max-w-2xl mx-auto px-4 md:px-0"
        variants={itemVariants}
      >
        {/* Headline with animated gold accent */}
        <motion.h1
          className="relative text-2xl md:text-3xl lg:text-4xl font-display font-semibold text-foreground leading-tight mb-8 text-center"
          variants={itemVariants}
        >
          <span className="relative inline-block">
            An Execution-Based System for Transitional Housing
            {/* Animated gold underline */}
            <motion.span
              className="absolute -bottom-3 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold to-transparent rounded-full"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.5 }}
              transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
            />
          </span>
        </motion.h1>

        {/* Video player with enhanced loading state */}
        <motion.div
          className="relative w-full aspect-video rounded-xl overflow-hidden bg-charcoal/50 shadow-2xl ring-1 ring-white/10"
          variants={videoVariants}
        >
          {/* Thumbnail poster image - shows before video loads */}
          {!videoLoaded && (
            <div className="absolute inset-0 z-0">
              <img
                src="/thumbnails/welcome-to-the-movement.png"
                alt="Welcome to the Movement"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <iframe
            src={`https://customer-lmet9um7hmm085zc.cloudflarestream.com/a094c98ab1805aaf02e82b87f679adb3/iframe?poster=https%3A%2F%2Fcustomer-lmet9um7hmm085zc.cloudflarestream.com%2Fa094c98ab1805aaf02e82b87f679adb3%2Fthumbnails%2Fthumbnail.jpg%3Ftime%3D%26height%3D600`}
            title="Bsovereign Introduction Video"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full relative z-10"
            onLoad={() => setVideoLoaded(true)}
          />
        </motion.div>

        {/* Video caption with subtle fade */}
        <motion.p
          className="text-sm md:text-base text-muted-foreground/80 mt-4 text-center tracking-wide"
          variants={itemVariants}
        >
          Introduction Video · 2:30
        </motion.p>
      </motion.div>

      {/* Body Copy with staggered word highlights */}
      <motion.div
        className="w-full max-w-lg mx-auto space-y-6 md:space-y-7 text-lg md:text-xl lg:text-2xl text-muted-foreground leading-relaxed px-4"
        variants={itemVariants}
      >
        <motion.p variants={itemVariants}>
          This is a{' '}
          <span className="relative inline-block text-gold font-semibold">
            structured accountability framework
            <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gold/40 rounded-full" />
          </span>{' '}
          designed to guide participants from program planning to independent operations.
        </motion.p>

        <motion.p
          variants={itemVariants}
          className="font-medium text-foreground/90"
        >
          Each program phase includes completion tasks with verification requirements.
        </motion.p>

        <motion.p variants={itemVariants}>
          Progress advances through{' '}
          <span className="relative inline-block text-gold font-semibold">
            completed tasks
            <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gold/40 rounded-full" />
          </span>{' '}
          and{' '}
          <span className="relative inline-block text-gold font-semibold">
            documented milestones
            <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gold/40 rounded-full" />
          </span>.
        </motion.p>
      </motion.div>

      {/* Navigation buttons */}
      <motion.div
        className="w-full max-w-md px-4 space-y-3"
        variants={itemVariants}
      >
        <Button
          variant="gold"
          size="xl"
          onClick={onContinue}
          className="w-full h-16 text-xl shadow-xl hover:shadow-2xl transition-all duration-300"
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

export default BrandAuthorityScreen;
