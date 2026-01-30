import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
const landingLogo = '/assets/LOGO-WHITE-TEXT.png';

export default function Landing(): JSX.Element {
  const navigate = useNavigate();
  const [isMounted, setIsMounted] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Use requestAnimationFrame for smoother initial render
    requestAnimationFrame(() => {
      setIsMounted(true);
    });
  }, []);

  // Video placeholder URL - replace with your actual B-roll video
  const VIDEO_URL = '/video/landing-broll.mp4'; // Place video file in public/video/

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black">
      {/* Video Background */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          onLoadedData={() => setVideoLoaded(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-1000"
          style={{ opacity: videoLoaded ? 0.4 : 0 }}
        >
          <source src={VIDEO_URL} type="video/mp4" />
        </video>

        {/* Fallback gradient background - faded brown */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-950/40 via-stone-900/60 to-neutral-950/80" />

        {/* Cinematic overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-black/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40" />

        {/* Film grain texture */}
        <div
          className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat'
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl w-full mx-auto text-center">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="mb-4 sm:mb-6"
          >
            <img
              src={landingLogo}
              alt="BSOVEREIGN"
              className="h-20 sm:h-24 md:h-32 w-auto mx-auto opacity-90"
            />
          </motion.div>

          {/* Hero Headline - Cinematic Typography */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            className="relative mb-4 sm:mb-5"
          >
            <span
              className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[0.95]"
              style={{
                fontFamily: "'Bebas Neue', 'Impact', sans-serif",
                textShadow: '0 4px 30px rgba(0,0,0,0.8), 0 0 80px rgba(0,0,0,0.4)',
                letterSpacing: '0.02em'
              }}
            >
              THE OPERATING SYSTEM
            </span>
            <span
              className="block text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tight bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent mt-1"
              style={{
                fontFamily: "'Bebas Neue', 'Impact', sans-serif",
                textShadow: '0 0 60px rgba(251, 191, 36, 0.3)',
                letterSpacing: '0.03em'
              }}
            >
              FOR HOUSING OPERATORS
            </span>
          </motion.h1>

          {/* Subheadline - Editorial Style */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
            className="mb-6 sm:mb-8 max-w-2xl mx-auto px-2"
          >
            <p
              className="text-zinc-100 text-sm sm:text-base md:text-lg leading-relaxed font-light tracking-wide"
              style={{
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                textShadow: '0 2px 20px rgba(0,0,0,0.9)',
                letterSpacing: '0.01em'
              }}
            >
              From calling to certified — build, launch, and operate compliant
              transitional housing programs through enforced progress, real-world
              execution, and accountability.
            </p>
          </motion.div>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
            className="w-full max-w-md mx-auto px-2"
          >
            <Button
              onClick={() => navigate('/auth')}
              className="group relative w-full px-6 sm:px-8 py-5 sm:py-6 text-base sm:text-lg font-bold tracking-wide overflow-hidden bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black shadow-2xl shadow-amber-900/50 transition-all duration-300 hover:scale-105 hover:shadow-amber-500/30 border-0 min-h-[56px]"
              style={{
                fontFamily: "'Bebas Neue', 'Impact', sans-serif",
                letterSpacing: '0.1em'
              }}
            >
              <span className="relative z-10">SIGN IN</span>
              {/* Button shine effect */}
              <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700" />
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Vignette effect */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_120px_rgba(0,0,0,0.8)]" />

      {/* Load Bebas Neue font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap');
      `}</style>
    </div>
  );
}
