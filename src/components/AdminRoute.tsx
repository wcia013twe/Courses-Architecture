/**
 * AdminRoute Component
 *
 * Authorization wrapper for admin-only routes
 * Checks if user has admin privileges before rendering content
 * Redirects to dashboard with toast notification if unauthorized
 */

import { ReactNode, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface AdminRouteProps {
  children: ReactNode;
}

export function AdminRoute({ children }: AdminRouteProps) {
  const { data: isAdmin, isLoading, isFetching, error } = useAdminAuth();
  const { toast } = useToast();

  useEffect(() => {
    console.log('[AdminRoute] Auth state:', { isAdmin, isLoading, isFetching, error });
  }, [isAdmin, isLoading, isFetching, error]);

  useEffect(() => {
    // Show error toast if authorization check failed
    if (error) {
      console.log('[AdminRoute] Error detected, showing toast');
      toast({
        title: 'Access Denied',
        description: 'You do not have admin privileges',
        variant: 'destructive',
      });
    }
  }, [error, toast]);

  // Loading state - wait for query to complete OR if data is undefined and still fetching
  if (isLoading || isFetching || isAdmin === undefined) {
    console.log('[AdminRoute] Loading... isLoading:', isLoading, 'isFetching:', isFetching, 'isAdmin:', isAdmin);
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not admin - redirect to dashboard
  if (isAdmin !== true) {
    console.log('[AdminRoute] Not admin, redirecting to dashboard. isAdmin:', isAdmin);
    return <Navigate to="/dashboard" replace />;
  }

  // Authorized - render admin content
  console.log('[AdminRoute] Authorized! Rendering admin content');
  return <>{children}</>;
}
