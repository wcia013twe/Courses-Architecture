// RPC function response types

export interface CompleteLessonResponse {
  success: boolean;
  already_completed: boolean;
  points_awarded: number;
}

export interface CompleteTaskResponse {
  success: boolean;
  already_completed: boolean;
  points_awarded: number;
}

export interface SubmitTaskResponse {
  success: boolean;
  status: 'submitted';
}

export interface LevelCompletionResponse {
  success: boolean;
  level_completed: boolean;
  already_awarded?: boolean;
  points_awarded: number;
  level_name?: string;
  completed_lessons?: number;
  total_lessons?: number;
  approved_tasks?: number;
  total_tasks?: number;
}
