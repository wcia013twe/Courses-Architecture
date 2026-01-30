import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Safely get initials from a name string
 * Returns 'U' if name is empty/null
 */
export function getInitials(name: string | null | undefined, fallback = 'U'): string {
  if (!name || !name.trim()) return fallback;
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

/**
 * Safely get the first name from a full name string
 * Returns 'there' if name is empty/null (for greetings like "Hey there")
 */
export function getFirstName(name: string | null | undefined, fallback = 'there'): string {
  if (!name || !name.trim()) return fallback;
  return name.split(' ')[0];
}

/**
 * Format a timestamp as relative time ago (e.g., "2h ago", "3d ago")
 * Returns "recently" if timestamp is null/undefined
 */
export function formatTimeAgo(timestamp: string | null | undefined): string {
  if (!timestamp) return 'recently';

  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now.getTime() - then.getTime();

  // Handle future dates
  if (diffMs < 0) return 'just now';

  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 4) return `${diffWeeks}w ago`;
  return `${diffMonths}mo ago`;
}
