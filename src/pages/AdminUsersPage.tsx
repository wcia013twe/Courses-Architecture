/**
 * AdminUsersPage
 *
 * User lookup and management interface for admins
 * Features: Search users, view detailed progress, view submission history
 */

import { useState } from 'react';
import { useAdminUsers } from '@/hooks/useAdminUsers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, User, Award, TrendingUp, Mail } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import type { UserDetails } from '@/services/adminService';

interface UserSearchResult {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  total_points: number;
}

interface LessonProgress {
  id: string;
  lesson_id: string;
  level_id: number;
}

interface TaskSubmission {
  id: string;
  task_id: string;
  status: 'submitted' | 'approved' | 'needs_revision';
  proof_text?: string;
}

export default function AdminUsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(searchQuery, 300);
  const { useSearchUsers, useUserDetails } = useAdminUsers();

  const { data: searchResults, isLoading: isSearching } = useSearchUsers(debouncedSearch);
  const { data: userDetails, isLoading: isLoadingDetails } = useUserDetails(selectedUserId || '');

  const handleUserSelect = (userId: string) => {
    setSelectedUserId(userId);
  };

  const calculateStats = (details: UserDetails | undefined) => {
    if (!details) return { completedLessons: 0, completedTasks: 0, totalPoints: 0 };

    const completedLessons = details.progress?.length || 0;
    const completedTasks = details.submissions?.filter((s: TaskSubmission) => s.status === 'approved').length || 0;
    const totalPoints = details.profile?.total_points || 0;

    return { completedLessons, completedTasks, totalPoints };
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">User Lookup</h1>
        <p className="text-muted-foreground mt-1">
          Search and view detailed information about cohort members
        </p>
      </div>

      {/* Search Section */}
      <Card>
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {searchQuery.length > 0 && searchQuery.length < 3 && (
            <p className="text-sm text-muted-foreground mt-2">Type at least 3 characters to search</p>
          )}

          {debouncedSearch.length >= 3 && (
            <div className="mt-4 space-y-2">
              {isSearching ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))
              ) : searchResults && searchResults.length > 0 ? (
                <>
                  <p className="text-sm text-muted-foreground mb-2">
                    Found {searchResults.length} user{searchResults.length !== 1 ? 's' : ''}
                  </p>
                  {searchResults.map((user: UserSearchResult) => (
                    <button
                      key={user.id}
                      onClick={() => handleUserSelect(user.id)}
                      className="w-full text-left p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={user.avatar_url} />
                          <AvatarFallback>
                            {user.full_name?.substring(0, 2).toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-medium">{user.full_name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                        <Badge variant="outline">{user.total_points || 0} points</Badge>
                      </div>
                    </button>
                  ))}
                </>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No users found matching "{debouncedSearch}"
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* User Details */}
      {selectedUserId && (
        <Card>
          <CardHeader>
            <CardTitle>User Details</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingDetails ? (
              <Skeleton className="h-64 w-full" />
            ) : userDetails ? (
              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="progress">Progress</TabsTrigger>
                  <TabsTrigger value="submissions">Submissions</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-6">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={userDetails.profile.avatar_url} />
                      <AvatarFallback className="text-2xl">
                        {userDetails.profile.full_name?.substring(0, 2).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1">
                      <h3 className="text-2xl font-bold">{userDetails.profile.full_name}</h3>
                      <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                        <Mail className="w-4 h-4" />
                        <span className="text-sm">{userDetails.profile.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-primary/10 rounded-full">
                            <Award className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Total Points</p>
                            <p className="text-2xl font-bold">{calculateStats(userDetails).totalPoints}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-full">
                            <TrendingUp className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Lessons Completed</p>
                            <p className="text-2xl font-bold">{calculateStats(userDetails).completedLessons}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-100 rounded-full">
                            <User className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Tasks Approved</p>
                            <p className="text-2xl font-bold">{calculateStats(userDetails).completedTasks}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                {/* Progress Tab */}
                <TabsContent value="progress" className="space-y-4">
                  {userDetails.progress && userDetails.progress.length > 0 ? (
                    userDetails.progress.map((lesson: LessonProgress) => (
                      <div key={lesson.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Lesson {lesson.lesson_id}</p>
                            <p className="text-sm text-muted-foreground">
                              Level {lesson.level_id}
                            </p>
                          </div>
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            Completed
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No lesson progress yet
                    </p>
                  )}
                </TabsContent>

                {/* Submissions Tab */}
                <TabsContent value="submissions" className="space-y-4">
                  {userDetails.submissions && userDetails.submissions.length > 0 ? (
                    userDetails.submissions.map((submission: TaskSubmission) => (
                      <div key={submission.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium">Task {submission.task_id}</p>
                          {submission.status === 'approved' && (
                            <Badge variant="secondary" className="bg-green-100 text-green-700">
                              Approved
                            </Badge>
                          )}
                          {submission.status === 'submitted' && (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                              Under Review
                            </Badge>
                          )}
                          {submission.status === 'needs_revision' && (
                            <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                              Needs Revision
                            </Badge>
                          )}
                        </div>
                        {submission.proof_text && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {submission.proof_text}
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No task submissions yet
                    </p>
                  )}
                </TabsContent>
              </Tabs>
            ) : (
              <p className="text-center text-muted-foreground py-8">Failed to load user details</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
