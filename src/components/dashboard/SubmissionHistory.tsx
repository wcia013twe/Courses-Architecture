import { useState } from 'react';
import { useProgressV2 as useProgress } from '@/hooks/useProgressV2';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, FileText, CheckCircle2, XCircle, Clock } from 'lucide-react';

interface SubmissionHistoryProps {
  taskId: string;
}

interface SubmissionAttempt {
  attempt: number;
  status: string;
  submitted_at: string;
  proof_text?: string;
  proof_file_url?: string;
  admin_feedback?: string;
}

interface SubmissionHistoryData {
  has_submissions: boolean;
  current_attempt: number;
  allowed_attempts: number;
  can_resubmit: boolean;
  attempts: SubmissionAttempt[];
}

/**
 * SubmissionHistory Component
 *
 * Displays Canvas-style submission attempts for a task.
 * Shows all previous submissions with timestamps, proof, and status.
 */
export function SubmissionHistory({ taskId }: SubmissionHistoryProps) {
  const { fetchSubmissionHistory } = useProgress();
  const [history, setHistory] = useState<SubmissionHistoryData | null>(null);
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await fetchSubmissionHistory(taskId);
      setHistory(data);
    } catch {
      // Error already handled by service layer
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'needs_revision':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'submitted':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <FileText className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      approved: 'default',
      submitted: 'secondary',
      needs_revision: 'destructive',
    };
    return (
      <Badge variant={variants[status] || 'outline'}>
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  if (!history) {
    return (
      <Button onClick={loadHistory} disabled={loading} variant="outline">
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        View Submission History
      </Button>
    );
  }

  if (!history.has_submissions) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-muted-foreground">
          No submissions yet
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Submission History</span>
          <div className="text-sm font-normal text-muted-foreground">
            {history.current_attempt} / {history.allowed_attempts === -1 ? '∞' : history.allowed_attempts} attempts
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {history.attempts.map((attempt: SubmissionAttempt, index: number) => (
            <div
              key={index}
              className="flex items-start gap-4 p-4 border rounded-lg"
            >
              <div className="flex-shrink-0">
                {getStatusIcon(attempt.status)}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-medium">
                    Attempt #{attempt.attempt}
                  </div>
                  {getStatusBadge(attempt.status)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {new Date(attempt.submitted_at).toLocaleString()}
                </div>
                {attempt.proof_text && (
                  <div className="text-sm bg-muted p-3 rounded">
                    {attempt.proof_text}
                  </div>
                )}
                {attempt.proof_file_url && (
                  <div className="text-sm">
                    <a
                      href={attempt.proof_file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      View submitted file
                    </a>
                  </div>
                )}
                {attempt.admin_feedback && (
                  <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <div className="font-medium text-sm text-yellow-900">
                      Admin Feedback:
                    </div>
                    <div className="text-sm text-yellow-800 mt-1">
                      {attempt.admin_feedback}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {!history.can_resubmit && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-900">
            Maximum attempts reached. Contact your instructor if you need additional attempts.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
