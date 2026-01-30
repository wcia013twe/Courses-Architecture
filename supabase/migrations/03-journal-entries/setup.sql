-- =====================================================
-- Journal Entries System
-- Consolidated from:
--   - 05-journal-entries/20260121000000 (create table)
--   - 05-journal-entries/20260123000001 (add question)
--   - 05-journal-entries/20260124000000 (add types)
--   - 05-journal-entries/20260124000001 (fix constraint)
-- =====================================================
-- This migration creates the journal entries system that
-- allows users to write reflections on lesson prompts and
-- create custom personal journal entries.
-- =====================================================

-- =====================================================
-- 1. CREATE JOURNAL ENTRIES TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS user_journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Lesson reflection fields (NULL for custom entries)
  lesson_id TEXT,
  prompt_index INTEGER,
  question TEXT,  -- The prompt question text

  -- Entry content
  title TEXT,
  entry_text TEXT NOT NULL,
  entry_type TEXT DEFAULT 'reflection',

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT unique_user_lesson_prompt UNIQUE(user_id, lesson_id, prompt_index)
);

-- Add question column if it doesn't exist (for existing tables)
ALTER TABLE user_journal_entries
  ADD COLUMN IF NOT EXISTS question TEXT;

-- Add check constraints
ALTER TABLE user_journal_entries
  DROP CONSTRAINT IF EXISTS check_entry_type,
  ADD CONSTRAINT check_entry_type
  CHECK (entry_type IN ('reflection', 'custom'));

ALTER TABLE user_journal_entries
  DROP CONSTRAINT IF EXISTS check_reflection_fields,
  ADD CONSTRAINT check_reflection_fields
  CHECK (
    (entry_type = 'reflection' AND lesson_id IS NOT NULL AND prompt_index IS NOT NULL)
    OR
    (entry_type = 'custom')
  );

-- =====================================================
-- 2. CREATE INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_journal_entries_user_id
  ON user_journal_entries(user_id);

CREATE INDEX IF NOT EXISTS idx_journal_entries_lesson_id
  ON user_journal_entries(lesson_id);

CREATE INDEX IF NOT EXISTS idx_journal_entries_user_lesson
  ON user_journal_entries(user_id, lesson_id);

CREATE INDEX IF NOT EXISTS idx_journal_entries_type
  ON user_journal_entries(user_id, entry_type);

-- =====================================================
-- 3. ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE user_journal_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own journal entries" ON user_journal_entries;
CREATE POLICY "Users can view own journal entries"
  ON user_journal_entries FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own journal entries" ON user_journal_entries;
CREATE POLICY "Users can insert own journal entries"
  ON user_journal_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own journal entries" ON user_journal_entries;
CREATE POLICY "Users can update own journal entries"
  ON user_journal_entries FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own journal entries" ON user_journal_entries;
CREATE POLICY "Users can delete own journal entries"
  ON user_journal_entries FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- 4. TRIGGERS
-- =====================================================

CREATE OR REPLACE FUNCTION update_journal_entry_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS journal_entry_updated_at ON user_journal_entries;
CREATE TRIGGER journal_entry_updated_at
  BEFORE UPDATE ON user_journal_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_journal_entry_updated_at();

-- =====================================================
-- 5. COMMENTS
-- =====================================================

COMMENT ON TABLE user_journal_entries IS
  'Stores user journal entries: lesson reflections and custom personal entries';

COMMENT ON COLUMN user_journal_entries.lesson_id IS
  'Lesson ID for reflection entries, NULL for custom entries';

COMMENT ON COLUMN user_journal_entries.prompt_index IS
  'Index of the prompt within the lesson (0-based), NULL for custom entries';

-- Only comment if the column exists (it may not in older schemas)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_journal_entries' AND column_name = 'question'
  ) THEN
    COMMENT ON COLUMN user_journal_entries.question IS
      'The actual question/prompt text for reflections';
  END IF;
END $$;

COMMENT ON COLUMN user_journal_entries.title IS
  'Entry title: question text for reflections, user-defined for custom entries';

COMMENT ON COLUMN user_journal_entries.entry_type IS
  'Type of entry: "reflection" (from lesson prompts) or "custom" (user-created)';

COMMENT ON CONSTRAINT unique_user_lesson_prompt ON user_journal_entries IS
  'Ensures one reflection per user+lesson+prompt. Custom entries (with NULL lesson_id/prompt_index) are allowed multiple times due to SQL NULL behavior.';

-- =====================================================
-- Migration Complete
-- =====================================================
