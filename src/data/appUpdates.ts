/**
 * App Update Release Notes
 *
 * This file contains version history and release notes that appear in the
 * AppUpdatePopup component. The popup shows once per version to users.
 *
 * **How to add a new release:**
 * 1. Update the version in package.json (e.g., "0.0.0" -> "1.0.0")
 * 2. Add a new entry to the `appUpdates` array below
 * 3. The popup will automatically show to users on next deploy
 *
 * **Note:** The most recent version should be first in the array.
 */

export interface AppUpdate {
  version: string;
  date: string; // ISO date format: "2026-01-26"
  title?: string; // Optional custom title, defaults to "What's New in v{version}"
  description?: string; // Optional subtitle/description
  gif?: string; // Optional GIF URL to show at bottom of release notes
  features: {
    title: string;
    description: string;
    type?: 'new' | 'improvement' | 'fix' | 'feature' | 'performance' | 'design' | 'security' | 'update' | 'removal'; // Badge type with icon
  }[];
  breaking?: string[]; // Optional breaking changes
  migration?: string; // Optional migration instructions
}

/**
 * App update history
 * Most recent version should be first
 */
export const appUpdates: AppUpdate[] = [
  {
    version: '1.0.0',
    date: '2026-01-26',
    title: 'Welcome to THH Platform',
    description: 'Our first major release is here',
    // gif: 'https://example.com/welcome.gif',  // Optional: Add a GIF to showcase features
    features: [
      {
        title: 'Progress Tracking System',
        description: 'Complete lessons and tasks to earn points and badges. Your progress is securely tracked server-side.',
        type: 'feature'
      },
      {
        title: 'Level-Based Learning',
        description: 'Work through 9 comprehensive levels of transitional housing education with structured lessons and execution tasks.',
        type: 'new'
      },
      {
        title: 'Modern, Intuitive Design',
        description: 'Clean interface built with shadcn/ui components for a beautiful learning experience.',
        type: 'design'
      },
      {
        title: 'Community Features',
        description: 'Connect with your cohort, share progress on the feed, and compete on the leaderboard.',
        type: 'feature'
      },
      {
        title: 'Secure Authentication',
        description: 'Protected routes with Supabase auth and server-side data validation.',
        type: 'security'
      },
      {
        title: 'Admin Review System',
        description: 'Admins can review and approve task submissions with feedback and revision requests.',
        type: 'new'
      }
    ]
  },

  // Add future versions here:
  // {
  //   version: '1.1.0',
  //   date: '2026-02-15',
  //   title: 'February Update',
  //   gif: 'https://example.com/demo.gif',  // Optional: showcase the new feature
  //   features: [
  //     {
  //       title: 'New Chat Feature',
  //       description: 'Real-time messaging with your cohort members',
  //       type: 'new'  // Options: 'new' | 'feature' | 'improvement' | 'performance' | 'design' | 'security' | 'update' | 'fix' | 'removal'
  //     },
  //     {
  //       title: 'Faster Page Loads',
  //       description: '50% faster loading times across the platform',
  //       type: 'performance'
  //     },
  //     {
  //       title: 'Refreshed Dashboard',
  //       description: 'Cleaner layout with improved navigation',
  //       type: 'design'
  //     },
  //     {
  //       title: 'Two-Factor Authentication',
  //       description: 'Enhanced security with optional 2FA',
  //       type: 'security'
  //     }
  //   ],
  //   breaking: ['Old API removed - use new endpoints'],  // Optional
  //   migration: 'Update your profile settings after login'  // Optional
  // }
];

/**
 * Get the latest app update
 */
export function getLatestUpdate(): AppUpdate | undefined {
  return appUpdates[0];
}

/**
 * Get update by version
 */
export function getUpdateByVersion(version: string): AppUpdate | undefined {
  return appUpdates.find(update => update.version === version);
}
