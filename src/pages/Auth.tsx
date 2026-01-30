import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Mail, Lock, ArrowLeft, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import Logo from '@/components/Logo';
import { motion, AnimatePresence } from 'framer-motion';

type AuthMode = 'login' | 'signup' | 'forgot-password' | 'reset-password';

const emailSchema = z.string().trim().email('Enter a valid email address').max(255, 'Email is too long');
const passwordSchema = z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password is too long');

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

export default function Auth() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn, signUp, signInWithGoogle, resetPassword, updatePassword, isAuthenticated, loading } = useAuth();
  const { profile, isLoading: profileLoading } = useProfile();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [confirmPasswordFocused, setConfirmPasswordFocused] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  // Handle mode from URL params
  useEffect(() => {
    const urlMode = searchParams.get('mode');
    if (urlMode === 'reset-password') {
      setMode('reset-password');
    }
  }, [searchParams]);

  // Redirect if already authenticated
  // Route to onboarding if not completed, otherwise to dashboard
  useEffect(() => {
    if (!loading && isAuthenticated && !profileLoading) {
      const destination = profile?.onboarding_completed ? '/dashboard' : '/onboarding';
      navigate(destination, { replace: true });
    }
  }, [isAuthenticated, loading, profileLoading, profile, navigate]);

  // Handle OAuth errors from redirect
  useEffect(() => {
    const errorParam = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    if (errorParam) {
      console.error('🔑 [Auth] OAuth error detected:', { errorParam, errorDescription });
      if (errorDescription) {
        setError(errorDescription);
      } else if (errorParam === 'access_denied') {
        setError('Authentication cancelled');
      } else {
        setError('Google authentication unavailable. Use email authentication.');
      }
      setIsSubmitting(false);
    }
  }, [searchParams]);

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
    setSuccess('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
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

        const { error } = await signIn(email.trim(), password);
        if (error) {
          setError(error.message);
        }
        // Navigation handled by useEffect when isAuthenticated changes
      } else if (mode === 'signup') {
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
        if (password !== confirmPassword) {
          setError('Passwords do not match');
          return;
        }

        const { error } = await signUp(email.trim(), password);
        if (error) {
          setError(error.message);
        } else {
          setSuccess('Account created. Check your email to verify your address.');
        }
      } else if (mode === 'forgot-password') {
        const emailError = validateEmail(email);
        if (emailError) {
          setError(emailError);
          return;
        }

        const { error } = await resetPassword(email.trim());
        if (error) {
          setError(error.message);
        } else {
          setSuccess('Password reset email sent.');
        }
      } else if (mode === 'reset-password') {
        const passwordError = validatePassword(password);
        if (passwordError) {
          setError(passwordError);
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match');
          return;
        }

        const { error } = await updatePassword(password);
        if (error) {
          setError(error.message);
        } else {
          setSuccess('Password updated. Returning to dashboard.');
          setTimeout(() => navigate('/dashboard', { replace: true }), 2000);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setError(error.message);
        setIsSubmitting(false);
      }
      // If successful, OAuth popup opens and redirects back
      // isSubmitting stays true until redirect completes
    } catch (err) {
      setError('An unexpected error occurred. Try again.');
      setIsSubmitting(false);
    }
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setError('');
    setSuccess('');
    setPassword('');
    setConfirmPassword('');
    setEmailTouched(false);
    setPasswordTouched(false);
  };

  // Get validation errors for real-time feedback
  const emailError = emailTouched && email ? validateEmail(email) : null;
  const passwordError = passwordTouched && password && (mode === 'signup' || mode === 'reset-password') ? validatePassword(password) : null;
  const passwordStrength = (mode === 'signup' || mode === 'reset-password') && password ? getPasswordStrength(password) : null;
  const passwordsMatch = confirmPassword ? password === confirmPassword : null;

  if (loading || (isAuthenticated && profileLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const getTitle = () => {
    switch (mode) {
      case 'login': return 'Sign In';
      case 'signup': return 'Create Account';
      case 'forgot-password': return 'Reset Password';
      case 'reset-password': return 'Set New Password';
    }
  };

  const getDescription = () => {
    // Removed patronizing form instructions - form fields are self-explanatory
    return undefined;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 gap-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Logo size="auth" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="w-full max-w-md"
      >
        <Card className="w-full shadow-xl">
          <CardHeader className="space-y-1 px-4 sm:px-6">
          {(mode === 'forgot-password' || mode === 'reset-password') && (
            <button
              onClick={() => switchMode('login')}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2 w-fit min-h-[44px]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to sign in
            </button>
          )}
          <CardTitle className="text-xl sm:text-2xl">{getTitle()}</CardTitle>
          {getDescription() && <CardDescription>{getDescription()}</CardDescription>}
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          {(mode === 'login' || mode === 'signup') && (
            <>
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-white hover:bg-gray-50 dark:bg-gray-900 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-700 transition-all duration-200 hover:shadow-md h-11"
                  onClick={handleGoogleSignIn}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                      <path
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        fill="#4285F4"
                      />
                      <path
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        fill="#34A853"
                      />
                      <path
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        fill="#FBBC05"
                      />
                      <path
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        fill="#EA4335"
                      />
                    </svg>
                  )}
                  Sign In With Google 
                </Button>
              </motion.div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-3 text-muted-foreground font-medium">
                    Email Authentication
                  </span>
                </div>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode !== 'reset-password' && (
              <motion.div
                className="space-y-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <div className="relative">
                  <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-200 ${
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
                    className={`pl-10 pr-10 transition-all duration-200 ${
                      emailFocused ? 'ring-2 ring-primary/20' : ''
                    } ${emailError ? 'border-destructive' : ''}`}
                    required
                    autoComplete={mode === 'signup' ? 'email' : 'username'}
                  />
                  {emailTouched && email && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {emailError ? (
                        <XCircle className="h-4 w-4 text-destructive" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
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
                      className="text-xs text-destructive flex items-center gap-1"
                    >
                      <AlertCircle className="h-3 w-3" />
                      {emailError}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {(mode === 'login' || mode === 'signup' || mode === 'reset-password') && (
              <motion.div
                className="space-y-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <Label htmlFor="password" className="text-sm font-medium">
                  {mode === 'reset-password' ? 'New Password' : 'Password'}
                </Label>
                <div className="relative">
                  <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-200 ${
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
                    className={`pl-10 transition-all duration-200 ${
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
                      className="text-xs text-destructive flex items-center gap-1"
                    >
                      <AlertCircle className="h-3 w-3" />
                      {passwordError}
                    </motion.p>
                  )}
                </AnimatePresence>
                {/* Password strength indicator for signup and reset */}
                {passwordStrength && passwordStrength.label && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    transition={{ duration: 0.3 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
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
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((bar) => (
                        <div
                          key={bar}
                          className={`h-1 flex-1 rounded-full transition-all duration-300 ${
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
            )}

            {(mode === 'signup' || mode === 'reset-password') && (
              <motion.div
                className="space-y-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm Password</Label>
                <div className="relative">
                  <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-200 ${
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
                    className={`pl-10 pr-10 transition-all duration-200 ${
                      confirmPasswordFocused ? 'ring-2 ring-primary/20' : ''
                    } ${passwordsMatch === false ? 'border-destructive' : ''}`}
                    required
                    autoComplete="new-password"
                  />
                  {confirmPassword && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {passwordsMatch === false ? (
                        <XCircle className="h-4 w-4 text-destructive" />
                      ) : passwordsMatch === true ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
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
                      className="text-xs text-destructive flex items-center gap-1"
                    >
                      <AlertCircle className="h-3 w-3" />
                      Passwords do not match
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
                  className="p-4 text-sm text-destructive bg-destructive/10 rounded-lg border border-destructive/20 flex items-start gap-2"
                >
                  <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="p-4 text-sm text-green-700 bg-green-50 dark:text-green-400 dark:bg-green-950/50 rounded-lg border border-green-200 dark:border-green-900 flex items-start gap-2"
                >
                  <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>{success}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.4 }}
            >
              <Button
                type="submit"
                className="w-full h-11 transition-all duration-200 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  getTitle()
                )}
              </Button>
            </motion.div>

            <AnimatePresence mode="wait">
              {mode === 'login' && (
                <motion.div
                  key="login-links"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-center text-sm pt-2 space-y-2"
                >
                  <button
                    type="button"
                    onClick={() => switchMode('forgot-password')}
                    className="text-muted-foreground hover:text-foreground transition-colors duration-200 block w-full"
                  >
                    Reset Password
                  </button>
                  <div className="border-t border-border pt-3">
                    <span className="text-muted-foreground">Need an account? </span>
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="text-primary hover:underline font-medium transition-colors duration-200"
                    >
                      Sign Up
                    </button>
                  </div>
                </motion.div>
              )}
              {mode === 'signup' && (
                <motion.div
                  key="signup-links"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-center text-sm pt-2"
                >
                  <div className="border-t border-border pt-3">
                    <span className="text-muted-foreground">Already have an account? </span>
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-primary hover:underline font-medium transition-colors duration-200"
                    >
                      Sign In
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
