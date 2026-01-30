import { Lightbulb, BookOpen, Wrench, PenLine } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ActivityType {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  borderColor: string;
  description: string;
  isRequired: boolean;
}

const activityTypes: ActivityType[] = [
  {
    id: 'apply-now',
    name: 'Apply This Now',
    icon: Lightbulb,
    iconColor: 'text-blue-500',
    borderColor: 'border-l-blue-500',
    description: 'Share your thoughts and reflections with the community. Optional but encouraged.',
    isRequired: false,
  },
  {
    id: 'operator-journal',
    name: 'Operator Journal',
    icon: BookOpen,
    iconColor: 'text-purple-500',
    borderColor: 'border-l-purple-500',
    description: 'Required entries that build your living program documentation over time.',
    isRequired: true,
  },
  {
    id: 'build-action',
    name: 'Build Action',
    icon: Wrench,
    iconColor: 'text-orange-500',
    borderColor: 'border-l-orange-500',
    description: 'Required submissions reviewed by instructors. Key milestones in your work.',
    isRequired: true,
  },
  {
    id: 'journal-prompts',
    name: 'Journal Prompts',
    icon: PenLine,
    iconColor: 'text-purple-500',
    borderColor: 'border-l-purple-500',
    description: 'Optional reflection questions to deepen your understanding.',
    isRequired: false,
  },
];

interface ActivityTypesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ActivityTypesModal({ isOpen, onClose }: ActivityTypesModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center tutorial-activity-modal-enter">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm tutorial-overlay-enter"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative z-10 max-w-2xl w-full mx-4 bg-background rounded-lg shadow-2xl border border-border animate-scale-in">
        <div className="p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold">Understanding Lesson Activities</h2>
            <p className="text-muted-foreground">
              Each lesson includes different ways to engage with the content. Look for these colored borders:
            </p>
          </div>

          {/* Activity Cards */}
          <div className="space-y-4">
            {activityTypes.map((activity) => {
              const Icon = activity.icon;

              return (
                <div
                  key={activity.id}
                  className={`p-4 rounded-lg border-l-4 ${activity.borderColor} border-y border-r border-border bg-card hover:shadow-md transition-all`}
                >
                  <div className="flex items-start gap-4">
                    <Icon className={`w-6 h-6 ${activity.iconColor} flex-shrink-0 mt-0.5`} />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-base">{activity.name}</h3>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            activity.isRequired
                              ? 'bg-orange-500/10 text-orange-600 border border-orange-500/20'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {activity.isRequired ? 'Required' : 'Optional'}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {activity.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="flex justify-center pt-4">
            <Button
              onClick={onClose}
              size="lg"
              className="min-w-[200px]"
            >
              Got It, Let's Build
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
