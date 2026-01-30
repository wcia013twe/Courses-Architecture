/**
 * Main export file for levels data
 *
 * This file re-exports all level data from the organized levels directory.
 * Levels are now split into individual files for better maintainability.
 *
 * Structure:
 * - src/data/levels/level-1.ts through level-9.ts - Individual level content
 * - src/data/levels/index.ts - Combines all levels
 * - src/data/levels/helpers.ts - Shared helper functions
 * - src/data/mock-data.ts - Mock user and leaderboard data
 * - src/data/transcripts.ts - Video transcripts
 */

// Re-export levels from the organized structure
export {
  LEVELS,
  level1,
  level2,
  level3,
  level4,
  level5,
  level6,
  level7,
  level8,
  level9,
  level10,
  level11,
  level12,
  level13,
  level14,
} from "./levels/index";

// Re-export assets for backward compatibility
export const phase1Thumbnail = '/placeholder.svg';
export const placeholderThumbnail = '/placeholder.svg';
