import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Link } from 'react-router-dom';
import { FileText, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

interface TermsAcceptanceScreenProps {
  onContinue: () => void;
  onPrevious?: () => void;
}

export default function TermsAcceptanceScreen({ onContinue, onPrevious }: TermsAcceptanceScreenProps) {
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const canContinue = termsAccepted && privacyAccepted;

  const handleContinue = () => {
    if (canContinue) {
      onContinue();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl space-y-8"
      >
        <div className="text-center space-y-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4"
          >
            <Shield className="w-8 h-8 text-primary" />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight">Legal Agreements</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Before continuing, review and accept our legal agreements.
          </p>
        </div>

        <Card>
          <CardContent className="pt-6 space-y-6">
            {/* Terms of Service */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-4"
            >
              <div className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors">
                <FileText className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <h3 className="font-semibold text-base">Terms and Conditions</h3>
                  <p className="text-sm text-muted-foreground">
                    Review our terms governing your use of the platform, including user responsibilities, content guidelines, and platform rules.
                  </p>
                  <Link
                    to="/legal#terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Read Terms and Conditions
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              <div className="flex items-start gap-3 pl-2">
                <Checkbox
                  id="terms"
                  checked={termsAccepted}
                  onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                  className="mt-1"
                />
                <label
                  htmlFor="terms"
                  className="text-sm leading-relaxed cursor-pointer select-none"
                >
                  I understand and accept the Terms and Conditions
                </label>
              </div>
            </motion.div>

            {/* Privacy Policy */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              <div className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors">
                <Shield className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <h3 className="font-semibold text-base">Privacy Policy</h3>
                  <p className="text-sm text-muted-foreground">
                    Learn how we collect, use, and protect your personal information, including data handling practices and your privacy rights.
                  </p>
                  <Link
                    to="/legal#privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Read Privacy Policy
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              <div className="flex items-start gap-3 pl-2">
                <Checkbox
                  id="privacy"
                  checked={privacyAccepted}
                  onCheckedChange={(checked) => setPrivacyAccepted(checked === true)}
                  className="mt-1"
                />
                <label
                  htmlFor="privacy"
                  className="text-sm leading-relaxed cursor-pointer select-none"
                >
                  I understand and accept the Privacy Policy
                </label>
              </div>
            </motion.div>

            {/* Information Notice */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="pt-4 border-t"
            >
              <p className="text-xs text-muted-foreground text-center">
                By accepting these agreements, you confirm that you have read, understood, and agree to be bound by these terms.
              </p>
            </motion.div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex gap-4 justify-between"
        >
          {onPrevious ? (
            <Button variant="outline" onClick={onPrevious} size="lg">
              Previous
            </Button>
          ) : (
            <div />
          )}
          <Button
            onClick={handleContinue}
            disabled={!canContinue}
            size="lg"
            className="min-w-[200px]"
          >
            {canContinue ? 'Continue' : 'Accept Both to Continue'}
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
