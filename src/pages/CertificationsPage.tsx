import { motion } from 'framer-motion';
import { Award, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Logo from '@/components/Logo';

export default function CertificationsPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Logo size="sm" />
          <Link to="/dashboard">
            <Button variant="ghost" size="sm" className="gap-1 sm:gap-2">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Dashboard</span>
              <span className="sm:hidden">Back</span>
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="max-w-lg w-full text-center"
        >
          {/* Icon */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="mx-auto w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gold/10 flex items-center justify-center mb-6 sm:mb-8"
          >
            <Award className="w-8 h-8 sm:w-10 sm:h-10 text-gold" />
          </motion.div>

          {/* Heading */}
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4">
            Certifications
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground mb-4 sm:mb-6">
            Coming Soon
          </p>

          {/* Description */}
          <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 mb-6 sm:mb-8">
            <p className="text-sm sm:text-base text-foreground/80 leading-relaxed">
              BSOVEREIGN is developing a formal accreditation pathway for operators
              who demonstrate mastery across all levels of the program. Certification
              details will be shared as the platform evolves.
            </p>
          </div>

          {/* Subtle note */}
          <p className="text-xs sm:text-sm text-muted-foreground/60">
            Continue your journey—credentials follow competence.
          </p>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} BSOVEREIGN. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
