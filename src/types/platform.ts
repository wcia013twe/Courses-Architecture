// Static level content (stored in levels.ts)
export interface LevelContent {
  id: number;
  name: string;
  description: string;
  lessons: LessonContent[];
  executionTasks: ExecutionTaskContent[];
  completionCriteria?: string[];
  whatYoureBuilding?: string;
  whyThisMatters?: string;
  orientationVideo?: string; // URL to the orientation/overview video for this level
}

// Level with computed user progress (runtime only)
export interface Level extends LevelContent {
  learningProgress: number;
  executionProgress: number;
  isUnlocked: boolean;
  isCompleted: boolean;
  lessons: Lesson[];
  executionTasks: ExecutionTask[];
}

export interface Video {
  id: string;
  url: string;
  title: string;
  duration: string;
  isWatched?: boolean;
  description?: string;
  transcript?: string;
}

// Static lesson content (stored in levels.ts)
export interface LessonContent {
  id: string;
  title: string;
  description: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  videos: Video[];
  objectives?: string[];
  keyTakeaways?: string[];
  resources: Resource[];
  duration: string;
  applyPrompt?: string;
  applyInputType?: 'short_text' | 'long_text' | '';
  completionChecklist?: {
    items: string[];
    readyWhen: string;
    heading?: string;
    readyWhenLabel?: string;
  };
  useJournalEntry?: boolean;
  buildAction?: {
    title?: string;
    instructions: string;
    submissionTypes: ('voice' | 'text' | 'file')[];
    placeholder?: string;
    required: boolean;
    acceptedFileTypes?: string[]; // e.g., ['audio/*', 'video/*', '.mp3', '.mp4']
    minFiles?: number; // Minimum number of files required (for file uploads)
    maxFiles?: number; // Maximum number of files allowed (default: 1)
  };
  journalPrompts?: {
    title?: string;
    introduction?: string;
    prompts: {
      question: string;
      context?: string;
      guidance?: string;
    }[];
  };
}

// Lesson with computed user progress (runtime only)
export interface Lesson extends LessonContent {
  isCompleted: boolean;
}

export interface Resource {
  id: string;
  title: string;
  type: 'pdf' | 'doc' | 'link' | 'video';
  url: string;
}

export type TaskStatus = 'not_started' | 'submitted' | 'approved' | 'needs_revision';

export type SubmissionType = 'text' | 'url' | 'file';

export interface TaskSubmission {
  type: SubmissionType;
  textContent?: string;
  url?: string;
  fileName?: string;
  fileUrl?: string;
  fileType?: string;
  fileSize?: number;
}

// Static execution task content (stored in levels.ts)
export interface ExecutionTaskContent {
  id: string;
  title: string;
  description: string;
  proofType: 'checkbox' | 'text' | 'file';
  linkedLessonId?: string;
  isCommunityAction?: boolean;
}

// Execution task with computed user progress (runtime only)
export interface ExecutionTask extends ExecutionTaskContent {
  isCompleted: boolean;
  proofSubmitted?: string;
  status: TaskStatus;
  adminFeedback?: string;
  submittedAt?: string;
  submission?: TaskSubmission;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar?: string;
  location?: string;
  operatorStatus?: 'preparing' | 'operating';
  currentLevel: number;
  totalPoints: number;
  streakDays: number;
  badges: Badge[];
  executionTasksCompleted: number;
  communityContributions: number;
  joinedAt: Date;
  cohortId: string;
}

export interface Badge {
  id: string;
  levelId: number;
  name: string;
  description: string;
  earnedAt?: Date;
  icon: string;
}

export interface CohortMember {
  id: string;
  name: string;
  avatar?: string;
  currentLevel: number;
  points: number;
  executionTasksCompleted: number;
}

export interface LeaderboardEntry {
  rank: number;
  user: CohortMember;
  weeklyPoints: number;
  streak: number;
}

// Database-aligned progress types
export interface UserLessonProgress {
  id: string;
  user_id: string;
  level_id: number;
  lesson_id: string;
  is_completed: boolean;
  completed_at: string | null;
  watch_progress: number;
  videos_watched: string | null; // JSON array of video IDs
  apply_response: string | null;
  apply_completed: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface UserTaskProgress {
  id: string;
  user_id: string;
  level_id: number;
  task_id: string;
  is_completed: boolean;
  completed_at: string | null;
  proof_text: string | null;
  proof_file_url: string | null;
  proof_url: string | null;
  submission_type: SubmissionType | null;
  points_earned: number;
  status: TaskStatus | null;
  admin_feedback: string | null;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  level_id: number;
  badge_name: string;
  badge_description: string | null;
  badge_icon: string | null;
  earned_at: string;
}

export type PointsSource = 
  | 'lesson_complete'
  | 'task_complete' 
  | 'badge_earned'
  | 'community_contribution'
  | 'streak_bonus'
  | 'level_complete';

export interface PointsEntry {
  id: string;
  user_id: string;
  points: number;
  source: PointsSource;
  reference_id: string | null;
  reference_level: number | null;
  description: string | null;
  created_at: string;
}

export type JournalEntryType = 'reflection' | 'custom';

export interface UserJournalEntry {
  id: string;
  user_id: string;
  lesson_id: string | null; // Null for custom entries
  prompt_index: number | null; // Null for custom entries
  entry_text: string;
  title?: string; // Question text for reflections, user-defined for custom
  entry_type: JournalEntryType; // 'reflection' or 'custom'
  created_at: string;
  updated_at: string;
}
