import { useState } from 'react';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Mail, Lock, User, CheckCircle2, XCircle, AlertCircle, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const emailSchema = z.string().trim().email('Enter a valid email address').max(255, 'Email is too long');
const passwordSchema = z.string().min(8, 'Password requires at least 8 characters').max(72, 'Password exceeds maximum length');
const nameSchema = z.string().trim().min(1, 'Enter your name').max(100, 'Name is too long');

// Helper function to calculate password strength
const getPasswordStrength = (password: string): { score: number; label: string; color: string } => {
  if (!password) return { score: 0, label: '', color: '' };

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500' };
  if (score <= 3) return { score, label: 'Fair', color: 'bg-yellow-500' };
  if (score <= 4) return { score, label: 'Good', color: 'bg-blue-500' };
  return { score, label: 'Strong', color: 'bg-green-500' };
};

export interface SignupScreenProps {
  onContinue: () => void;
  isAuthenticated?: boolean;
  onPrevious?: () => void;
}

const SignupScreen = ({ onContinue, isAuthenticated: isAuthenticatedProp, onPrevious }: SignupScreenProps) => {
  const { signUp, signIn, isAuthenticated } = useAuth();
  const { updateProfile } = useProfile();
  
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [confirmPasswordFocused, setConfirmPasswordFocused] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  // If already authenticated, show a continue screen instead of signup
  if (isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto px-4">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-semibold text-foreground mb-3">
            Account Already Active
          </h1>
          <p className="text-muted-foreground">
            Your account is active. Continue to profile setup.
          </p>
        </div>
        <div className="w-full max-w-xs space-y-3">
          <Button variant="gold" className="w-full" onClick={onContinue}>
            Continue
          </Button>
          {onPrevious && (
            <Button
              variant="ghost"
              size="lg"
              onClick={onPrevious}
              className="w-full text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
          )}
        </div>
      </div>
    );
  }

  const validateEmail = (email: string): string | null => {
    const result = emailSchema.safeParse(email);
    return result.success ? null : result.error.errors[0].message;
  };

  const validatePassword = (password: string): string | null => {
    const result = passwordSchema.safeParse(password);
    return result.success ? null : result.error.errors[0].message;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const emailError = validateEmail(email);
      if (emailError) {
        setError(emailError);
        return;
      }

      const passwordError = validatePassword(password);
      if (passwordError) {
        setError(passwordError);
        return;
      }

      if (mode === 'signup') {
        const nameError = nameSchema.safeParse(fullName);
        if (!nameError.success) {
          setError(nameError.error.errors[0].message);
          return;
        }

        if (password !== confirmPassword) {
          setError('Passwords must match');
          return;
        }

        const { error } = await signUp(email.trim(), password);
        if (error) {
          if (error.message.includes('already registered')) {
            setError('This email is already registered. Sign in to continue.');
          } else {
            setError(error.message);
          }
        } else {
          // Save the name to profile after signup
          try {
            await updateProfile({ full_name: fullName.trim() });
          } catch {
            // Continue even if profile update fails - it can be set later
          }
          // Signup successful, continue to next step
          onContinue();
        }
      } else {
        const { error } = await signIn(email.trim(), password);
        if (error) {
          setError(error.message);
        } else {
          // Login successful, will be handled by onboarding flow
          onContinue();
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(mode === 'signup' ? 'login' : 'signup');
    setError('');
    setFullName('');
    setPassword('');
    setConfirmPassword('');
    setNameTouched(false);
    setEmailTouched(false);
    setPasswordTouched(false);
  };

  // Get validation errors for real-time feedback
  const nameError = nameTouched && fullName && mode === 'signup' ? (nameSchema.safeParse(fullName).success ? null : nameSchema.safeParse(fullName).error.errors[0].message) : null;
  const emailError = emailTouched && email ? (emailSchema.safeParse(email).success ? null : emailSchema.safeParse(email).error.errors[0].message) : null;
  const passwordError = passwordTouched && password && mode === 'signup' ? (passwordSchema.safeParse(password).success ? null : passwordSchema.safeParse(password).error.errors[0].message) : null;
  const passwordStrength = mode === 'signup' && password ? getPasswordStrength(password) : null;
  const passwordsMatch = confirmPassword ? password === confirmPassword : null;

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-lg mx-auto px-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <AnimatePresence mode="wait">
          <motion.h1
            key={mode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-4 leading-tight"
          >
            {mode === 'signup' ? 'Account Registration' : 'Account Access'}
          </motion.h1>
        </AnimatePresence>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-muted-foreground text-base sm:text-lg md:text-xl"
        >
          {mode === 'signup'
            ? 'Create your account to access the operator certification curriculum'
            : 'Sign in to access your curriculum'}
        </motion.p>
      </motion.div>

      <form onSubmit={handleSubmit} className="w-full space-y-6">
        {mode === 'signup' && (
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Label htmlFor="fullName" className="text-base font-medium">Full Name</Label>
            <div className="relative">
              <User className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors duration-200 ${
                nameFocused ? 'text-primary' : nameError ? 'text-destructive' : 'text-muted-foreground'
              }`} />
              <Input
                id="fullName"
                type="text"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onFocus={() => setNameFocused(true)}
                onBlur={() => {
                  setNameFocused(false);
                  setNameTouched(true);
                }}
                className={`pl-11 sm:pl-12 pr-10 sm:pr-12 h-12 sm:h-14 text-base sm:text-lg transition-all duration-200 ${
                  nameFocused ? 'ring-2 ring-primary/20' : ''
                } ${nameError ? 'border-destructive' : ''}`}
                required
                autoComplete="name"
              />
              {nameTouched && fullName && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  {nameError ? (
                    <XCircle className="h-5 w-5 text-destructive" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  )}
                </div>
              )}
            </div>
            <AnimatePresence mode="wait">
              {nameError && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="text-sm text-destructive flex items-center gap-1"
                >
                  <AlertCircle className="h-4 w-4" />
                  {nameError}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        <motion.div
          className="space-y-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: mode === 'signup' ? 0.2 : 0.1 }}
        >
          <Label htmlFor="email" className="text-base font-medium">Email</Label>
          <div className="relative">
            <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors duration-200 ${
              emailFocused ? 'text-primary' : emailError ? 'text-destructive' : 'text-muted-foreground'
            }`} />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => {
                setEmailFocused(false);
                setEmailTouched(true);
              }}
              className={`pl-12 pr-12 h-14 text-lg transition-all duration-200 ${
                emailFocused ? 'ring-2 ring-primary/20' : ''
              } ${emailError ? 'border-destructive' : ''}`}
              required
              autoComplete={mode === 'signup' ? 'email' : 'username'}
            />
            {emailTouched && email && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                {emailError ? (
                  <XCircle className="h-5 w-5 text-destructive" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                )}
              </div>
            )}
          </div>
          <AnimatePresence mode="wait">
            {emailError && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="text-sm text-destructive flex items-center gap-1"
              >
                <AlertCircle className="h-4 w-4" />
                {emailError}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          className="space-y-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: mode === 'signup' ? 0.3 : 0.2 }}
        >
          <Label htmlFor="password" className="text-base font-medium">Password</Label>
          <div className="relative">
            <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors duration-200 ${
              passwordFocused ? 'text-primary' : passwordError ? 'text-destructive' : 'text-muted-foreground'
            }`} />
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => {
                setPasswordFocused(false);
                setPasswordTouched(true);
              }}
              className={`pl-12 h-14 text-lg transition-all duration-200 ${
                passwordFocused ? 'ring-2 ring-primary/20' : ''
              } ${passwordError ? 'border-destructive' : ''}`}
              required
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />
          </div>
          <AnimatePresence mode="wait">
            {passwordError && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="text-sm text-destructive flex items-center gap-1"
              >
                <AlertCircle className="h-4 w-4" />
                {passwordError}
              </motion.p>
            )}
          </AnimatePresence>
          {/* Password strength indicator for signup */}
          {passwordStrength && passwordStrength.label && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Password strength:</span>
                <span className={`font-medium ${
                  passwordStrength.label === 'Weak' ? 'text-red-500' :
                  passwordStrength.label === 'Fair' ? 'text-yellow-500' :
                  passwordStrength.label === 'Good' ? 'text-blue-500' :
                  'text-green-500'
                }`}>
                  {passwordStrength.label}
                </span>
              </div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((bar) => (
                  <div
                    key={bar}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      bar <= passwordStrength.score
                        ? passwordStrength.color
                        : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>

        {mode === 'signup' && (
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <Label htmlFor="confirmPassword" className="text-base font-medium">Confirm Password</Label>
            <div className="relative">
              <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors duration-200 ${
                confirmPasswordFocused ? 'text-primary' : passwordsMatch === false ? 'text-destructive' : 'text-muted-foreground'
              }`} />
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onFocus={() => setConfirmPasswordFocused(true)}
                onBlur={() => setConfirmPasswordFocused(false)}
                className={`pl-12 pr-12 h-14 text-lg transition-all duration-200 ${
                  confirmPasswordFocused ? 'ring-2 ring-primary/20' : ''
                } ${passwordsMatch === false ? 'border-destructive' : ''}`}
                required
                autoComplete="new-password"
              />
              {confirmPassword && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  {passwordsMatch === false ? (
                    <XCircle className="h-5 w-5 text-destructive" />
                  ) : passwordsMatch === true ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : null}
                </div>
              )}
            </div>
            <AnimatePresence mode="wait">
              {passwordsMatch === false && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="text-sm text-destructive flex items-center gap-1"
                >
                  <AlertCircle className="h-4 w-4" />
                  Passwords must match
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="p-4 text-base text-destructive bg-destructive/10 rounded-lg border border-destructive/20 flex items-start gap-2"
            >
              <XCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: mode === 'signup' ? 0.5 : 0.3 }}
        >
          <Button
            type="submit"
            variant="gold"
            size="xl"
            className="w-full h-16 text-xl transition-all duration-200 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : mode === 'signup' ? (
              'Create Account'
            ) : (
              'Sign In'
            )}
          </Button>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="text-center text-base text-muted-foreground pt-2"
          >
            {mode === 'signup' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={switchMode}
                  className="text-primary hover:underline font-medium transition-all duration-200"
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={switchMode}
                  className="text-primary hover:underline font-medium transition-all duration-200"
                >
                  Sign up
                </button>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </form>
    </div>
  );
};

export default SignupScreen;
