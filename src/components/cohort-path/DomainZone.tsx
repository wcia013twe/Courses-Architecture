import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface DomainZoneProps {
  name: string;
  description: string;
  domainIndex: number;
  children: ReactNode;
}

// Domain zone visual configurations
const DOMAIN_CONFIGS = [
  { 
    name: 'Foundations',
    bgClass: 'bg-muted/[0.03]',
  },
  { 
    name: 'Structure',
    bgClass: 'bg-gold/[0.02]',
  },
  { 
    name: 'Operations',
    bgClass: 'bg-muted/[0.04]',
  },
  { 
    name: 'Leadership',
    bgClass: 'bg-gold/[0.03]',
  },
];

export function DomainZone({ name, description, domainIndex, children }: DomainZoneProps) {
  const config = DOMAIN_CONFIGS[domainIndex] || DOMAIN_CONFIGS[0];

  return (
    <div className="relative">
      {/* Background zone band */}
      <div 
        className={cn(
          "absolute inset-0 -mx-3 md:-mx-4 lg:-mx-12 rounded-xl md:rounded-2xl transition-colors duration-500",
          config.bgClass
        )}
      />

      {/* Zone header label */}
      <div className="relative py-2 md:py-3 text-center bg-gradient-to-r from-transparent via-muted/40 to-transparent">
        <div className="inline-flex items-center gap-2 md:gap-3 mb-1 md:mb-2">
          <div className="w-6 md:w-12 h-px bg-border/50" />
          <h3 className="text-xs md:text-base font-semibold uppercase tracking-[0.1em] md:tracking-[0.15em] text-foreground">
            {name}
          </h3>
          <div className="w-6 md:w-12 h-px bg-border/50" />
        </div>
        <p className="text-[10px] md:text-sm text-muted-foreground">
          {description}
        </p>
      </div>

      {/* Children (level stations) */}
      <div className="relative pb-4 md:pb-8">
        {children}
      </div>

      {/* Zone transition gradient at bottom */}
      {domainIndex < 3 && (
        <div className="absolute bottom-0 left-0 right-0 h-8 md:h-16 bg-gradient-to-b from-transparent to-background/50 pointer-events-none" />
      )}
    </div>
  );
}
