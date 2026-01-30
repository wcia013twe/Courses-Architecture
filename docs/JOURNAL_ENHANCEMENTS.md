# Journal Enhancements - Entry Types & Titles

## Overview

Enhanced the journal system to support two types of entries with titles:

### 1. **Reflection Entries** (from lesson prompts)
- **Title**: The question text from the lesson prompt
- **Type**: `reflection`
- **Linked to**: Specific lesson and prompt index
- **Created from**: Lesson page journal prompts
- **Read-only**: Cannot be edited or deleted (managed through lesson interface)

### 2. **Custom Entries** (user-created)
- **Title**: User-defined
- **Type**: `custom`
- **Standalone**: Not linked to any lesson
- **Created from**: Journal page "New Entry" button
- **Editable**: Can be edited and deleted by the user

## Database Changes

### Migration File
`supabase/migrations/05-journal-entries/20260124000000_add_journal_entry_types.sql`

### Schema Updates
```sql
-- New columns
title TEXT                    -- Entry title
entry_type TEXT               -- 'reflection' or 'custom'

-- Updated constraints
lesson_id NULLABLE            -- Required for reflections, null for custom
prompt_index NULLABLE         -- Required for reflections, null for custom

-- New constraint
CHECK (entry_type IN ('reflection', 'custom'))

-- Reflection validation
CHECK (
  (entry_type = 'reflection' AND lesson_id IS NOT NULL AND prompt_index IS NOT NULL)
  OR (entry_type = 'custom')
)
```

## Code Changes

### 1. TypeScript Types (`src/types/platform.ts`)
```typescript
export type JournalEntryType = 'reflection' | 'custom';

export interface UserJournalEntry {
  id: string;
  user_id: string;
  lesson_id: string | null;       // Null for custom entries
  prompt_index: number | null;    // Null for custom entries
  entry_text: string;
  title?: string;                 // Question text or user-defined
  entry_type: JournalEntryType;   // 'reflection' or 'custom'
  created_at: string;
  updated_at: string;
}
```

### 2. Service Layer (`src/services/journalService.ts`)

**Updated Functions:**
- `saveJournalEntry()` - Now accepts `title` parameter, sets `entry_type: 'reflection'`

**New Functions:**
- `createCustomEntry(userId, title, entryText)` - Create custom entries
- `updateCustomEntry(entryId, title, entryText)` - Update custom entries
- `deleteJournalEntryById(userId, entryId)` - Delete by ID (for custom entries)

### 3. Lesson Page (`src/pages/Lesson.tsx`)

**Changes:**
- `handleSaveJournalEntry()` now extracts the question text and passes it as `title`
- Reflection entries automatically tagged as `entry_type: 'reflection'`

### 4. Journal Page (`src/pages/Journal.tsx`)

**New Features:**
- "New Entry" button in header
- Separate sections for custom entries and reflections
- Custom entries show at the top with edit/delete buttons
- Badge indicators: "Personal Entries" (purple) and "Lesson Reflections" (gold)
- Entry titles displayed prominently
- Create/edit dialog for custom entries with title and text fields

**UI Organization:**
1. **Personal Entries Section** (if any exist)
   - Purple badge indicator
   - Sorted by most recent first
   - Title displayed as heading
   - Edit and Delete buttons
   - Regular paragraph text (not blockquote)

2. **Lesson Reflections Section** (if any exist)
   - Gold badge indicator (if custom entries also present)
   - Grouped by lesson
   - Question displayed as subtitle under date
   - Blockquote style for reflection text
   - Read-only (no edit/delete)

## Migration Instructions

### 1. Run Database Migration

**Option A: Supabase Dashboard**
1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of `supabase/migrations/05-journal-entries/20260124000000_add_journal_entry_types.sql`
3. Execute the migration
4. Verify: Check that `user_journal_entries` table has `title` and `entry_type` columns

**Option B: Supabase CLI**
```bash
supabase db push
```

### 2. Verify Migration Success

Run this query to check:
```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'user_journal_entries'
ORDER BY ordinal_position;
```

Expected new columns:
- `title` (text, nullable)
- `entry_type` (text, not nullable, default 'reflection')

### 3. Data Migration (Existing Entries)

All existing entries will automatically have:
- `entry_type` = `'reflection'` (via DEFAULT)
- `title` = `NULL` (existing reflections won't have titles until re-saved)

**Optional**: Backfill titles for existing reflections by matching prompt indices with lesson data (requires custom script).

### 4. Test the Features

**Reflection Entries:**
1. Navigate to any lesson with journal prompts
2. Open a journal prompt and write a reflection
3. Save the entry
4. Go to "My Journal" page
5. Verify the entry shows with the question as the title

**Custom Entries:**
1. Navigate to "My Journal" page
2. Click "New Entry" button
3. Enter a title and content
4. Save the entry
5. Verify it appears in the "Personal Entries" section
6. Test editing and deleting the entry

## User Experience Flow

### Creating Reflections (Lesson Page)
```
1. User watches lesson videos
2. Scrolls to "Journal Prompts" section
3. Clicks "Open Journal" on a prompt
4. Dialog shows: Question, Context, Guidance
5. User writes reflection
6. Clicks "Save Entry"
   → Saved with: title = question, entry_type = 'reflection'
7. Status shows "✓ Entry saved"
```

### Creating Custom Entries (Journal Page)
```
1. User navigates to "My Journal"
2. Clicks "New Entry" button
3. Dialog opens
4. User enters:
   - Title: "My thoughts on..."
   - Content: "Today I realized..."
5. Clicks "Save Entry"
   → Saved with: entry_type = 'custom', no lesson linkage
6. Entry appears in "Personal Entries" section
```

### Viewing Journal (Journal Page)
```
Personal Entries (purple badge, if any)
  ├─ "My thoughts on progress" - Jan 24, 2026
  │   [Edit] [Delete]
  └─ "Week 1 Reflections" - Jan 20, 2026
      [Edit] [Delete]

Lesson Reflections (gold badge, if any)
  ├─ Level 1 - Your Gap Statement
  │   └─ Jan 23, 2026 • Reflection 1
  │       "What specific problem does my gap statement solve..."
  │       → User's reflection text
  └─ Level 1 - Why You Can't Walk Away
      └─ Jan 22, 2026 • Reflection 1
          "What personal stake do I have in this work..."
          → User's reflection text
```

## Benefits

1. **Clarity**: Users can see what question they were reflecting on
2. **Flexibility**: Users can journal about anything, not just lesson prompts
3. **Organization**: Clear separation between structured reflections and free-form entries
4. **Searchability**: Titles make it easier to find specific entries
5. **Context**: Question titles provide context when reviewing old reflections

## Future Enhancements

Potential future additions:
- Tags/categories for custom entries
- Rich text editing for entries
- Attach media to custom entries
- Export journal as PDF
- Share entries with cohort members
- Private vs. public entry visibility
