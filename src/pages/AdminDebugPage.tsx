/**
 * AdminDebugPage
 *
 * Diagnostic page to debug admin authorization issues
 * Shows step-by-step what's happening with auth
 */

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';

interface DiagnosticStep {
  name: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  details?: unknown;
}

export default function AdminDebugPage() {
  const { user } = useAuth();
  const [steps, setSteps] = useState<DiagnosticStep[]>([
    { name: 'User Authentication', status: 'pending', message: 'Checking...' },
    { name: 'Email from JWT', status: 'pending', message: 'Checking...' },
    { name: 'Admin Users Table', status: 'pending', message: 'Checking...' },
    { name: 'Admin Check RPC', status: 'pending', message: 'Checking...' },
    { name: 'Admin Submissions RPC', status: 'pending', message: 'Checking...' },
  ]);
  const [triggerRefresh, setTriggerRefresh] = useState(0);

  const updateStep = (index: number, updates: Partial<DiagnosticStep>) => {
    setSteps((prev) =>
      prev.map((step, i) => (i === index ? { ...step, ...updates } : step))
    );
  };

  useEffect(() => {
    const runDiagnostics = async () => {
      // Reset all steps
      setSteps((prev) => prev.map((step) => ({ ...step, status: 'pending', message: 'Checking...' })));

      // Step 1: Check user authentication
      try {
        if (!user) {
          updateStep(0, {
            status: 'error',
            message: 'No user authenticated',
            details: 'You must be logged in',
          });
          return;
        }

        updateStep(0, {
          status: 'success',
          message: `Authenticated as: ${user.email}`,
          details: { userId: user.id, email: user.email },
        });
      } catch (error) {
        updateStep(0, {
          status: 'error',
          message: 'Failed to get user',
          details: error,
        });
        return;
      }

      // Step 2: Get email from JWT
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const jwtEmail = session?.user?.email;

        if (!jwtEmail) {
          updateStep(1, {
            status: 'error',
            message: 'No email in JWT token',
            details: { session },
          });
          return;
        }

        updateStep(1, {
          status: 'success',
          message: `JWT email: ${jwtEmail}`,
          details: { jwtEmail, userId: session?.user?.id },
        });
      } catch (error) {
        updateStep(1, {
          status: 'error',
          message: 'Failed to get JWT',
          details: error,
        });
        return;
      }

      // Step 3: Check admin_users table
      try {
        const { data, error } = await supabase
          .from('admin_users')
          .select('*')
          .eq('email', user?.email);

        if (error) {
          updateStep(2, {
            status: 'error',
            message: `Database error: ${error.message}`,
            details: error,
          });
          return;
        }

        if (!data || data.length === 0) {
          updateStep(2, {
            status: 'error',
            message: `Email "${user?.email}" NOT found in admin_users table`,
            details: {
              message: 'You need to add yourself to admin_users table',
              sql: `INSERT INTO admin_users (user_id, email, created_by)\nSELECT id, email, id\nFROM auth.users\nWHERE email = '${user?.email}';`
            },
          });
          return;
        }

        updateStep(2, {
          status: 'success',
          message: `Found in admin_users table`,
          details: data[0],
        });
      } catch (error) {
        updateStep(2, {
          status: 'error',
          message: 'Failed to query admin_users',
          details: error,
        });
        return;
      }

      // Step 4: Test is_user_admin RPC
      try {
        const { data, error } = await supabase.rpc('is_user_admin', {
          p_email: user?.email,
        });

        if (error) {
          updateStep(3, {
            status: 'error',
            message: `RPC error: ${error.message}`,
            details: error,
          });
          return;
        }

        if (data === true) {
          updateStep(3, {
            status: 'success',
            message: 'is_user_admin() returns TRUE',
            details: { result: data },
          });
        } else {
          updateStep(3, {
            status: 'error',
            message: 'is_user_admin() returns FALSE',
            details: { result: data },
          });
          return;
        }
      } catch (error) {
        updateStep(3, {
          status: 'error',
          message: 'Failed to call is_user_admin',
          details: error,
        });
        return;
      }

      // Step 5: Test get_admin_submissions RPC
      try {
        const { data, error } = await supabase.rpc('get_admin_submissions', {
          p_status: null,
        });

        if (error) {
          updateStep(4, {
            status: 'error',
            message: `RPC error: ${error.message}`,
            details: error,
          });
          return;
        }

        updateStep(4, {
          status: 'success',
          message: `Successfully fetched ${data?.length || 0} submissions`,
          details: { count: data?.length, sample: data?.[0] },
        });
      } catch (error) {
        updateStep(4, {
          status: 'error',
          message: 'Failed to call get_admin_submissions',
          details: error,
        });
      }
    };

    if (user) {
      runDiagnostics();
    }
  }, [user, triggerRefresh]);

  const handleRerunDiagnostics = () => {
    setTriggerRefresh(prev => prev + 1);
  };

  const getStatusIcon = (status: DiagnosticStep['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'pending':
        return <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />;
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Authorization Debug</h1>
        <p className="text-muted-foreground mt-1">
          Diagnose why admin access is failing
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Diagnostic Steps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={handleRerunDiagnostics}>Re-run Diagnostics</Button>

          {steps.map((step, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-start gap-3">
                {getStatusIcon(step.status)}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold">
                      Step {index + 1}: {step.name}
                    </h3>
                    <Badge
                      variant={
                        step.status === 'success'
                          ? 'default'
                          : step.status === 'error'
                          ? 'destructive'
                          : 'secondary'
                      }
                    >
                      {step.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{step.message}</p>

                  {step.details && (
                    <details className="mt-2">
                      <summary className="text-sm text-blue-600 cursor-pointer hover:underline">
                        Show details
                      </summary>
                      <pre className="mt-2 p-3 bg-muted rounded text-xs overflow-x-auto">
                        {typeof step.details === 'string'
                          ? step.details
                          : JSON.stringify(step.details, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Common Fixes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex gap-2 items-start">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-yellow-900 mb-2">
                  If Step 3 fails: Email not in admin_users table
                </h4>
                <p className="text-sm text-yellow-800 mb-2">
                  Run this SQL in Supabase Dashboard → SQL Editor:
                </p>
                <pre className="p-3 bg-white border border-yellow-300 rounded text-xs overflow-x-auto">
                  {user?.email
                    ? `INSERT INTO admin_users (user_id, email, created_by)
SELECT id, email, id
FROM auth.users
WHERE email = '${user.email}';`
                    : 'Loading...'}
                </pre>
              </div>
            </div>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex gap-2 items-start">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-blue-900 mb-2">
                  If Step 4 fails: RPC function not found
                </h4>
                <p className="text-sm text-blue-800">
                  Run the migration file in Supabase:
                  <br />
                  <code className="text-xs bg-white px-1 py-0.5 rounded">
                    supabase/migrations/07-admin-system/20260126000000_admin_system.sql
                  </code>
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex gap-2 items-start">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-green-900 mb-2">
                  If all steps pass but still seeing errors
                </h4>
                <p className="text-sm text-green-800">
                  1. Hard refresh your browser (Cmd+Shift+R / Ctrl+Shift+R)
                  <br />
                  2. Clear React Query cache by logging out and back in
                  <br />
                  3. Check browser console for different error messages
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
