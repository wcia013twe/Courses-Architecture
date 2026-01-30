import { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authenticateWithCloudflare, CloudflareAuthProfile } from '@/services/cloudflareAuthService';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { Loader2 } from 'lucide-react';

interface CloudflareProtectedRouteProps {
  children: React.ReactNode;
  requireOnboarding?: boolean;
}

/**
 * Hybrid route guard that adapts to development vs production environments
 *
 * **Development Mode**:
 * - Uses traditional Supabase auth (useAuth hook)
 * - Redirects unauthenticated users to `/auth`
 * - Checks onboarding status via useProfile hook
 *
 * **Production Mode**:
 * - Attempts Cloudflare Access authentication first
 * - If Cloudflare JWT exists → auto-authenticates
 * - If no JWT → falls back to `/auth` page
 * - Checks onboarding status from Cloudflare profile or Supabase
 *
 * @param requireOnboarding - If true, requires onboarding to be completed
 */
export function CloudflareProtectedRoute({
  children,
  requireOnboarding = true
}: CloudflareProtectedRouteProps) {
  const isDevelopment = import.meta.env.DEV;
  const location = useLocation();

  // Traditional auth (used in dev mode)
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { profile, isLoading: profileLoading } = useProfile();

  // Cloudflare auth state (used in production)
  const [cloudflareChecking, setCloudflareChecking] = useState(!isDevelopment);
  const [cloudflareProfile, setCloudflareProfile] = useState<CloudflareAuthProfile | null>(null);
  const [cloudflareAuthFailed, setCloudflareAuthFailed] = useState(false);

  // Check Cloudflare auth in production
  useEffect(() => {
    if (isDevelopment) {
      console.log('🛡️ [CloudflareProtectedRoute] Development mode - using traditional Supabase auth');
      return; // Skip in development
    }

    const checkCloudflareAuth = async () => {
      console.log('🛡️ [CloudflareProtectedRoute] Production mode - checking Cloudflare Access authentication');
      try {
        const result = await authenticateWithCloudflare();
        if (result) {
          console.log('🛡️ [CloudflareProtectedRoute] ✓ Cloudflare auth succeeded - user authenticated via Cloudflare Access JWT', {
            email: result.profile.email,
            userId: result.profile.id,
            isNewUser: result.isNewUser
          });
          setCloudflareProfile(result.profile);
        } else {
          // No Cloudflare JWT - fall back to traditional auth
          console.log('🛡️ [CloudflareProtectedRoute] No Cloudflare JWT detected - falling back to traditional Supabase auth');
          setCloudflareAuthFailed(true);
        }
      } catch (error) {
        // Cloudflare auth failed - fall back to traditional auth
        console.error('🛡️ [CloudflareProtectedRoute] Cloudflare auth FAILED - falling back to traditional auth:', error);
        setCloudflareAuthFailed(true);
      } finally {
        setCloudflareChecking(false);
      }
    };

    checkCloudflareAuth();
  }, [isDevelopment]);

  // Development mode: Use traditional Supabase auth
  if (isDevelopment) {
    // Still loading auth or profile
    if (authLoading || (isAuthenticated && profileLoading)) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      );
    }

    // Not authenticated - redirect to auth
    if (!isAuthenticated) {
      return <Navigate to="/auth" replace />;
    }

    // Check onboarding requirement
    if (profile && requireOnboarding && !profile.onboarding_completed && location.pathname !== '/onboarding') {
      return <Navigate to="/onboarding" replace />;
    }

    // If we're on onboarding page but onboarding is already complete, redirect to dashboard
    if (profile && !requireOnboarding && profile.onboarding_completed && location.pathname === '/onboarding') {
      return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
  }

  // Production mode: Use Cloudflare auth with fallback
  if (cloudflareChecking || (cloudflareAuthFailed && authLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // If Cloudflare auth worked, use cloudflare profile
  if (cloudflareProfile) {
    console.log('🛡️ [CloudflareProtectedRoute] Using Cloudflare-authenticated session for user authorization', {
      email: cloudflareProfile.email,
      path: location.pathname,
      requireOnboarding,
      onboardingCompleted: cloudflareProfile.onboarding_completed
    });

    // Check onboarding requirement
    if (requireOnboarding && !cloudflareProfile.onboarding_completed) {
      console.log('🛡️ [CloudflareProtectedRoute] Redirecting to onboarding (Cloudflare session active, onboarding incomplete)');
      return <Navigate to="/onboarding" replace />;
    }

    // If we're on onboarding page but onboarding is already complete, redirect to dashboard
    if (!requireOnboarding && cloudflareProfile.onboarding_completed && location.pathname === '/onboarding') {
      console.log('🛡️ [CloudflareProtectedRoute] Redirecting to dashboard (Cloudflare session active, onboarding complete)');
      return <Navigate to="/dashboard" replace />;
    }

    console.log('🛡️ [CloudflareProtectedRoute] ✓ Route access granted via Cloudflare session');
    return <>{children}</>;
  }

  // If Cloudflare auth failed, fall back to traditional auth
  if (cloudflareAuthFailed) {
    console.log('🛡️ [CloudflareProtectedRoute] Using traditional Supabase auth (Cloudflare auth not available)');

    // Not authenticated - redirect to auth
    if (!isAuthenticated) {
      console.log('🛡️ [CloudflareProtectedRoute] No active session - redirecting to /auth');
      return <Navigate to="/auth" replace />;
    }

    console.log('🛡️ [CloudflareProtectedRoute] Traditional Supabase session active', {
      userId: profile?.id,
      path: location.pathname
    });

    // Check onboarding requirement using traditional profile
    if (profile && requireOnboarding && !profile.onboarding_completed && location.pathname !== '/onboarding') {
      console.log('🛡️ [CloudflareProtectedRoute] Redirecting to onboarding (traditional session, onboarding incomplete)');
      return <Navigate to="/onboarding" replace />;
    }

    // If we're on onboarding page but onboarding is already complete, redirect to dashboard
    if (profile && !requireOnboarding && profile.onboarding_completed && location.pathname === '/onboarding') {
      console.log('🛡️ [CloudflareProtectedRoute] Redirecting to dashboard (traditional session, onboarding complete)');
      return <Navigate to="/dashboard" replace />;
    }

    console.log('🛡️ [CloudflareProtectedRoute] ✓ Route access granted via traditional Supabase session');
    return <>{children}</>;
  }

  // Default: show loading
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}
