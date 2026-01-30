# Levels Directory

This directory contains all level content for the Builder Path curriculum, organized into individual files for better maintainability and performance.

## Structure

```
src/data/levels/
├── README.md               # This file
├── helpers.ts             # Shared helper functions (e.g., getYouTubeThumbnail)
├── index.ts               # Main export - combines all levels into LEVELS array
├── level-1.ts             # Level 1: The Foundation That Comes From Your Story
├── level-2.ts             # Level 2: Define Your Mission
├── level-3.ts             # Level 3: Program Design & Fundability
├── level-4.ts             # Level 4: Legal & Business Structure
├── level-5.ts             # Level 5: Program–Property Fit
├── level-6.ts             # Level 6: Systems & Daily Operations
├── level-7.ts             # Level 7: Team & Leadership Development
├── level-8.ts             # Level 8: Launch & Outcomes
└── level-9.ts             # Level 9: Scale & Legacy Building
```

## How to Use

### Importing All Levels

```typescript
import { LEVELS } from '@/data/levels';
```

### Importing a Specific Level

```typescript
import { level1 } from '@/data/levels';
// or
import { level1 } from '@/data/levels/level-1';
```

### Using Helper Functions

```typescript
import { getYouTubeThumbnail } from '@/data/levels';

const thumbnail = getYouTubeThumbnail('videoId123');
```

## Benefits of This Structure

1. **Better Performance**: Individual level files can be lazy-loaded if needed
2. **Easier Maintenance**: Find and edit specific levels quickly
3. **Reduced Git Conflicts**: Multiple people can edit different levels simultaneously
4. **Better Code Organization**: Each file is focused and manageable (~200-600 lines)
5. **Faster Development**: No need to scroll through 3000+ lines to find Level 5

## Adding a New Level

1. Create a new file: `level-N.ts` (where N is the level number)
2. Follow the same structure as existing levels
3. Import it in `index.ts` and add to the LEVELS array
4. Export it from `index.ts`

## Modifying an Existing Level

1. Navigate to the appropriate `level-N.ts` file
2. Make your changes
3. Save - no other files need to be modified

## Notes

- All transcripts are stored separately in `src/data/transcripts.ts`
- Mock data is stored in `src/data/mock-data.ts`
- The main `src/data/levels.ts` file re-exports everything for backward compatibility
