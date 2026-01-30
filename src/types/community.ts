export type ContributionType = 'request-help' | 'share-win' | 'offer-tip' | 'reality-check' | 'progress-update' | 'lesson-reflection';

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  timestamp: Date;
  isTopComment: boolean;
  likes: number;
}

export interface Thread {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorRole: 'admin' | 'operator' | 'member';
  authorStatus?: 'aspiring' | 'operating';
  authorLevel?: number;
  type: ContributionType | 'announcement';
  title?: string;
  content: string;
  timestamp: Date;
  isPinned: boolean;
  levelId?: number;
  taskContext?: string;
  comments: Comment[];
  commentsCount: number;
  helpful?: number;
  lessonId?: string;
  lessonTitle?: string;
}

export interface ContributionTypeConfig {
  id: ContributionType;
  label: string;
  description: string;
  placeholder: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}
