interface DomainHeaderProps {
  name: string;
  description: string;
}

export function DomainHeader({ name, description }: DomainHeaderProps) {
  return (
    <div className="relative py-4 mb-2">
      <div className="absolute inset-0 bg-muted/20 -mx-4 rounded-lg" />
      <div className="relative text-center">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/70">
          {name}
        </h3>
        <p className="text-[10px] text-muted-foreground/50 mt-0.5">
          {description}
        </p>
      </div>
    </div>
  );
}
