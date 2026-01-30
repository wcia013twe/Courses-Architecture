import { ExternalLink } from 'lucide-react';

export function GlobalFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-border/40 bg-background/30">
      <div className="container flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 py-5 text-[11px] text-muted-foreground/60">
        <a
          href="/docs/privacy-policy.pdf"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Read our Privacy Policy"
          className="inline-flex items-center gap-1 hover:text-muted-foreground transition-colors duration-150 focus:outline-none focus:text-foreground rounded"
        >
          Privacy Policy
          <ExternalLink className="w-2.5 h-2.5" />
        </a>

        <span className="hidden sm:inline text-muted-foreground/30">•</span>

        <a
          href="/terms"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Read our Terms and Conditions"
          className="inline-flex items-center gap-1 hover:text-muted-foreground transition-colors duration-150 focus:outline-none focus:text-foreground rounded"
        >
          Terms and Conditions
          <ExternalLink className="w-2.5 h-2.5" />
        </a>

        <span className="hidden sm:inline text-muted-foreground/30">•</span>

        <span className="text-muted-foreground/50">© {currentYear} Transitional Housing Hub</span>
      </div>
    </footer>
  );
}
