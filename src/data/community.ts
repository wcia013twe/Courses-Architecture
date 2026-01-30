import { ContributionTypeConfig } from '@/types/community';
import { HelpCircle, Trophy, Lightbulb, Scale, Activity } from 'lucide-react';

export const CONTRIBUTION_TYPES: ContributionTypeConfig[] = [
  {
    id: 'request-help',
    label: 'Request Help',
    description: 'Blocked and need a solution',
    placeholder: 'Describe what you\'re blocked on and what you\'ve already tried...',
    icon: HelpCircle,
    color: 'text-orange-600',
    bg: 'bg-orange-500/10'
  },
  {
    id: 'share-win',
    label: 'Share a Win',
    description: 'Executed successfully',
    placeholder: 'What did you accomplish? Keep it factual and brief...',
    icon: Trophy,
    color: 'text-gold',
    bg: 'bg-gold/10'
  },
  {
    id: 'offer-tip',
    label: 'Offer a Tip',
    description: 'Learned something others can apply',
    placeholder: 'What insight or shortcut can you share with others at this level?',
    icon: Lightbulb,
    color: 'text-blue-600',
    bg: 'bg-blue-500/10'
  },
  {
    id: 'reality-check',
    label: 'Reality Check',
    description: 'Need perspective or validation',
    placeholder: 'What decision or direction do you need perspective on?',
    icon: Scale,
    color: 'text-purple-600',
    bg: 'bg-purple-500/10'
  },
  {
    id: 'progress-update',
    label: 'Progress Update',
    description: 'Signal movement and accountability',
    placeholder: 'What progress have you made? Keep it brief and status-oriented...',
    icon: Activity,
    color: 'text-green-600',
    bg: 'bg-green-500/10'
  },
];
