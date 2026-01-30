import { CohortMember } from '@/types/platform';
import { TrendingUp, Users, Footprints, Activity } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

interface MomentumSnapshotProps {
  cohortMembers: CohortMember[];
  currentUserLevel: number;
}

export function MomentumSnapshot({ cohortMembers, currentUserLevel }: MomentumSnapshotProps) {
  const momentumAhead = cohortMembers.filter(m => m.currentLevel > currentUserLevel).length;
  const buildingWithYou = cohortMembers.filter(m => m.currentLevel === currentUserLevel).length;
  const justStarting = cohortMembers.filter(m => m.currentLevel < currentUserLevel).length;

  const metrics = [
    {
      label: 'Momentum Ahead',
      value: momentumAhead,
      icon: TrendingUp,
      colorClass: 'text-gold',
      bgClass: 'bg-gold/10',
    },
    {
      label: 'Building With You',
      value: buildingWithYou,
      icon: Users,
      colorClass: 'text-foreground',
      bgClass: 'bg-muted/50',
    },
    {
      label: 'Just Starting',
      value: justStarting,
      icon: Footprints,
      colorClass: 'text-muted-foreground',
      bgClass: 'bg-muted/30',
    },
  ];

  return (
    <div className="fixed top-16 md:top-20 right-2 md:right-4 z-50">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            size="icon"
            variant="outline"
            className="w-9 h-9 md:w-11 md:h-11 rounded-full bg-card border-border shadow-lg hover:shadow-xl transition-all duration-300"
            style={{ borderColor: 'hsl(43 79% 41%)' }}
          >
            <Activity className="w-4 h-4 md:w-5 md:h-5" style={{ color: 'hsl(43 79% 41%)' }} />
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          align="end" 
          className="w-64 p-0 border-border shadow-xl"
        >
          <div className="bg-card rounded-xl p-5">
            <h3 className="text-sm font-semibold mb-4 text-center">Momentum Snapshot</h3>
            
            <div className="space-y-4">
              {metrics.map((metric) => (
                <div key={metric.label} className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg ${metric.bgClass} flex items-center justify-center`}>
                    <metric.icon className={`w-4 h-4 ${metric.colorClass}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[11px] text-muted-foreground">{metric.label}</p>
                    <p className={`text-xl font-bold ${metric.colorClass}`}>{metric.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-border">
              <p className="text-[10px] text-muted-foreground/60 text-center">
                {cohortMembers.length} total operators in cohort
              </p>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
