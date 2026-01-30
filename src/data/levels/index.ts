/**
 * Main export file for all levels
 *
 * This file combines all individual level files into a single LEVELS array.
 * Each level is defined in its own file for better maintainability.
 */

import { level1 } from "./level-1";
import { level2 } from "./level-2";
import { level3 } from "./level-3";
import { level4 } from "./level-4";
import { level5 } from "./level-5";
import { level6 } from "./level-6";
import { level7 } from "./level-7";
import { level8 } from "./level-8";
import { level9 } from "./level-9";
import { level10 } from "./level-10";
import { level11 } from "./level-11";
import { level12 } from "./level-12";
import { level13 } from "./level-13";
import { level14 } from "./level-14";

/**
 * All levels in the Builder Path curriculum
 * Ordered from Level 1 (Foundation) to Level 14 (Growth & Sustainability)
 */
export const LEVELS = [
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
];

// Re-export individual levels for direct access if needed
export {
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
};