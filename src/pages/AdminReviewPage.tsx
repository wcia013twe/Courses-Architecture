/**
 * AdminReviewPage
 *
 * Main admin review queue for task submissions
 * Features: Status filtering, expandable cards, comment threads, approve/reject
 */

import { useState } from 'react';
import { useAdminSubmissions } from '@/hooks/useAdminSubmissions';
import { useAdminMutations } from '@/hooks/useAdminMutations';
import { SubmissionCommentThread } from '@/components/admin/SubmissionCommentThread';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Clock,
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { LEVELS } from '@/data/levels';
import type { TaskSubmissionWithUser } from '@/services/adminService';

type FilterStatus = 'all' | 'submitted' | 'needs_revision';

export default function AdminReviewPage() {
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('submitted');
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [comments, setComments] = useState<Record<string, string>>({});

  // Fetch submissions based on filter
  const statusFilter = filterStatus === 'all' ? undefined : filterStatus;
  const { data: submissions, isLoading } = useAdminSubmissions(statusFilter);
  const { addComment, approveSubmission, requestRevision } = useAdminMutations();

  // Stats for header cards
  const pendingCount = submissions?.filter((s) => s.status === 'submitted').length || 0;
  const revisionCount = submissions?.filter((s) => s.status === 'needs_revision').length || 0;
  const totalCount = submissions?.length || 0;

  const toggleCard = (submissionId: string) => {
    setExpandedCards((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(submissionId)) {
        newSet.delete(submissionId);
      } else {
        newSet.add(submissionId);
      }
      return newSet;
    });
  };

  const handleAddComment = async (submissionId: string) => {
    const commentText = comments[submissionId]?.trim();
    if (!commentText) return;

    await addComment.mutateAsync({ submissionId, text: commentText });
    setComments((prev) => ({ ...prev, [submissionId]: '' }));
  };

  const handleApprove = async (submission: TaskSubmissionWithUser) => {
    await approveSubmission.mutateAsync({
      submissionId: submission.id,
      userId: submission.user_id,
      taskId: submission.task_id,
      levelId: submission.level_id,
    });
  };

  const handleRequestRevision = async (submissionId: string) => {
    const commentText = comments[submissionId]?.trim();
    if (!commentText) {
      alert('Add a comment explaining what needs revision');
      return;
    }

    await requestRevision.mutateAsync({ submissionId, comment: commentText });
    setComments((prev) => ({ ...prev, [submissionId]: '' }));
  };

  // Get task details from levels data
  const getTaskDetails = (levelId: number, taskId: string) => {
    const level = LEVELS.find((l) => l.id === levelId);
    const task = level?.executionTasks?.find((t) => t.id === taskId);
    return { level, task };
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Review Queue</h1>
        <p className="text-muted-foreground mt-1">
          Review and approve task submissions from cohort members
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Needs Revision</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{revisionCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
            <CheckCircle className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={filterStatus} onValueChange={(v) => setFilterStatus(v as FilterStatus)}>
        <TabsList>
          <TabsTrigger value="submitted">Pending Review</TabsTrigger>
          <TabsTrigger value="needs_revision">Needs Revision</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Submission Cards */}
      <div className="space-y-4">
        {isLoading ? (
          // Loading skeletons
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))
        ) : submissions && submissions.length > 0 ? (
          submissions.map((submission) => {
            const { level, task } = getTaskDetails(submission.level_id, submission.task_id);
            const isExpanded = expandedCards.has(submission.id);

            return (
              <Collapsible
                key={submission.id}
                open={isExpanded}
                onOpenChange={() => toggleCard(submission.id)}
              >
                <Card>
                  <CardContent className="p-6">
                    {/* Collapsed Header */}
                    <div className="flex items-start gap-4">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={submission.user_avatar} />
                        <AvatarFallback>
                          {submission.user_name?.substring(0, 2).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{submission.user_name}</span>
                          <Badge variant="outline" className="text-xs">
                            Level {submission.level_id}
                          </Badge>
                          {submission.status === 'submitted' && (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                              <Clock className="w-3 h-3 mr-1" />
                              Pending
                            </Badge>
                          )}
                          {submission.status === 'needs_revision' && (
                            <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Needs Revision
                            </Badge>
                          )}
                        </div>

                        <p className="text-sm font-medium">{task?.title || submission.task_id}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Submitted {formatDistanceToNow(new Date(submission.submitted_at), { addSuffix: true })}
                        </p>
                      </div>

                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </Button>
                      </CollapsibleTrigger>
                    </div>

                    {/* Expanded Content */}
                    <CollapsibleContent>
                      <div className="mt-6 space-y-6 border-t pt-6">
                        {/* Task Description */}
                        {task?.description && (
                          <div>
                            <h4 className="text-sm font-semibold mb-2">Task Description:</h4>
                            <p className="text-sm text-muted-foreground">{task.description}</p>
                          </div>
                        )}

                        {/* Submission Content */}
                        <div>
                          <h4 className="text-sm font-semibold mb-2">Submission:</h4>

                          {submission.proof_text && (
                            <div className="p-4 bg-muted rounded-lg">
                              <p className="text-sm whitespace-pre-wrap">{submission.proof_text}</p>
                            </div>
                          )}

                          {submission.proof_url && (
                            <a
                              href={submission.proof_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                            >
                              <ExternalLink className="w-4 h-4" />
                              View Submission Link
                            </a>
                          )}

                          {submission.proof_file_url && (
                            <a
                              href={submission.proof_file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                            >
                              <FileText className="w-4 h-4" />
                              Download File
                            </a>
                          )}
                        </div>

                        {/* Comment Thread */}
                        <div>
                          <h4 className="text-sm font-semibold mb-3">Admin Feedback:</h4>
                          <SubmissionCommentThread submissionId={submission.id} />
                        </div>

                        {/* New Comment */}
                        <div>
                          <h4 className="text-sm font-semibold mb-2">Add Comment:</h4>
                          <Textarea
                            placeholder="Leave feedback for the student..."
                            value={comments[submission.id] || ''}
                            onChange={(e) =>
                              setComments((prev) => ({ ...prev, [submission.id]: e.target.value }))
                            }
                            rows={3}
                          />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-2">
                          <Button
                            variant="outline"
                            onClick={() => handleAddComment(submission.id)}
                            disabled={!comments[submission.id]?.trim() || addComment.isPending}
                          >
                            Add Comment
                          </Button>

                          <Button
                            variant="default"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleApprove(submission)}
                            disabled={approveSubmission.isPending}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve & Award Points
                          </Button>

                          <Button
                            variant="destructive"
                            className="bg-orange-600 hover:bg-orange-700"
                            onClick={() => handleRequestRevision(submission.id)}
                            disabled={!comments[submission.id]?.trim() || requestRevision.isPending}
                          >
                            <AlertCircle className="w-4 h-4 mr-2" />
                            Request Revision
                          </Button>
                        </div>
                      </div>
                    </CollapsibleContent>
                  </CardContent>
                </Card>
              </Collapsible>
            );
          })
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-lg font-medium">No submissions in this queue</p>
              <p className="text-sm text-muted-foreground mt-1">
                Submissions will appear here when students submit tasks
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
