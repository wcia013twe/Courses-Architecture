-- Migration: Add level feedback thread type and create seed threads
-- Description: Adds 'level-feedback' type to community threads and creates feedback threads for all 9 levels
-- Date: 2026-01-28

-- ============================================================================
-- UPDATE THREAD TYPE CONSTRAINT
-- ============================================================================
-- Add 'level-feedback' to the list of allowed thread types

ALTER TABLE community_threads
DROP CONSTRAINT IF EXISTS community_threads_type_check;

ALTER TABLE community_threads
ADD CONSTRAINT community_threads_type_check CHECK (type IN (
  'announcement',
  'request-help',
  'share-win',
  'offer-tip',
  'reality-check',
  'progress-update',
  'level-feedback'
));

-- ============================================================================
-- CREATE LEVEL FEEDBACK THREADS
-- ============================================================================
-- Create a feedback thread for each of the 9 levels
-- Uses the first available user as the author

DO $$
DECLARE
  first_user_id UUID;
  level_names TEXT[] := ARRAY[
    'Foundation & Self-Advocacy',
    'Financial Literacy & Employment Readiness',
    'Health & Wellness',
    'Housing Navigation',
    'Legal & Documentation',
    'Education & Career Development',
    'Relationship & Communication Skills',
    'Community Integration',
    'Long-Term Independence'
  ];
BEGIN
  -- Get the first available user from profiles
  SELECT id INTO first_user_id
  FROM profiles
  ORDER BY created_at ASC
  LIMIT 1;

  -- Only create threads if we have a user
  IF first_user_id IS NOT NULL THEN
    -- Create a feedback thread for levels 1-9
    FOR i IN 1..9 LOOP
      INSERT INTO community_threads (
        author_id,
        type,
        title,
        content,
        level_id,
        is_pinned,
        created_at,
        updated_at
      )
      VALUES (
        first_user_id,
        'level-feedback',
        'Level ' || i || ' Feedback',
        'Share your experience with ' || level_names[i] || '. What worked well? What could be improved? Your feedback helps make this program better for everyone.',
        i,
        TRUE, -- Pin feedback threads to top of level discussions
        NOW(),
        NOW()
      )
      ON CONFLICT DO NOTHING; -- Prevent duplicates if migration runs twice
    END LOOP;
  ELSE
    RAISE NOTICE 'No users found in profiles table. Skipping thread creation. Threads will be created automatically when first user signs up.';
  END IF;
END $$;

-- ============================================================================
-- UPDATE VALIDATION CONSTRAINT
-- ============================================================================
-- Update the constraint to allow level-feedback threads to have level_id

ALTER TABLE community_threads
DROP CONSTRAINT IF EXISTS valid_level_for_non_announcements;

ALTER TABLE community_threads
ADD CONSTRAINT valid_level_for_non_announcements CHECK (
  (type = 'announcement' AND level_id IS NULL) OR
  (type != 'announcement')
);

-- ============================================================================
-- ADD INDEX FOR LEVEL FEEDBACK QUERIES
-- ============================================================================
-- Optimize queries for fetching level feedback threads

CREATE INDEX IF NOT EXISTS idx_threads_level_feedback
ON community_threads(level_id, type)
WHERE type = 'level-feedback';

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON CONSTRAINT community_threads_type_check ON community_threads IS
  'Allowed thread types including level-feedback for per-level feedback discussions';

COMMENT ON INDEX idx_threads_level_feedback IS
  'Optimizes queries for fetching level feedback threads by level_id';
