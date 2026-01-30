-- Migration: Create community threads and comments tables
-- Description: Tables for community announcements, discussions, and user interactions
-- Date: 2026-01-25

-- ============================================================================
-- COMMUNITY THREADS TABLE
-- ============================================================================
-- Stores all community posts: announcements, help requests, wins, tips, etc.

CREATE TABLE IF NOT EXISTS community_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Thread type and classification
  type TEXT NOT NULL CHECK (type IN (
    'announcement',
    'request-help',
    'share-win',
    'offer-tip',
    'reality-check',
    'progress-update'
  )),

  -- Content
  title TEXT, -- Optional, primarily for announcements
  content TEXT NOT NULL,

  -- Context and categorization
  level_id INTEGER, -- NULL for announcements, specific level for commons
  task_context TEXT, -- Optional reference to specific task

  -- Metadata
  is_pinned BOOLEAN DEFAULT FALSE,
  is_archived BOOLEAN DEFAULT FALSE,

  -- Cached counts for performance (updated by triggers)
  comments_count INTEGER DEFAULT 0,
  reactions_count INTEGER DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Indexes
  CONSTRAINT valid_level_for_non_announcements CHECK (
    (type = 'announcement' AND level_id IS NULL) OR
    (type != 'announcement')
  )
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_threads_author ON community_threads(author_id);
CREATE INDEX IF NOT EXISTS idx_threads_type ON community_threads(type);
CREATE INDEX IF NOT EXISTS idx_threads_level ON community_threads(level_id) WHERE level_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_threads_pinned ON community_threads(is_pinned) WHERE is_pinned = TRUE;
CREATE INDEX IF NOT EXISTS idx_threads_created ON community_threads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_threads_level_type ON community_threads(level_id, type) WHERE level_id IS NOT NULL;

-- ============================================================================
-- THREAD COMMENTS TABLE
-- ============================================================================
-- Stores comments/replies on community threads

CREATE TABLE IF NOT EXISTS thread_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES community_threads(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Content
  content TEXT NOT NULL,

  -- Metadata
  is_top_comment BOOLEAN DEFAULT FALSE, -- Marked by author or admin as particularly helpful
  likes_count INTEGER DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_comments_thread ON thread_comments(thread_id, created_at);
CREATE INDEX IF NOT EXISTS idx_comments_author ON thread_comments(author_id);
CREATE INDEX IF NOT EXISTS idx_comments_top ON thread_comments(thread_id, is_top_comment) WHERE is_top_comment = TRUE;

-- ============================================================================
-- THREAD REACTIONS TABLE
-- ============================================================================
-- Stores user reactions (likes, helpful marks) on threads and comments

CREATE TABLE IF NOT EXISTS thread_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- What is being reacted to
  thread_id UUID REFERENCES community_threads(id) ON DELETE CASCADE,
  comment_id UUID REFERENCES thread_comments(id) ON DELETE CASCADE,

  -- Reaction type
  reaction_type TEXT NOT NULL CHECK (reaction_type IN ('like', 'helpful')),

  -- Timestamp
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT reaction_target_check CHECK (
    (thread_id IS NOT NULL AND comment_id IS NULL) OR
    (thread_id IS NULL AND comment_id IS NOT NULL)
  ),
  CONSTRAINT unique_user_thread_reaction UNIQUE (user_id, thread_id, reaction_type),
  CONSTRAINT unique_user_comment_reaction UNIQUE (user_id, comment_id, reaction_type)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_reactions_thread ON thread_reactions(thread_id, reaction_type);
CREATE INDEX IF NOT EXISTS idx_reactions_comment ON thread_reactions(comment_id, reaction_type);
CREATE INDEX IF NOT EXISTS idx_reactions_user ON thread_reactions(user_id);

-- ============================================================================
-- TRIGGERS FOR COUNT UPDATES
-- ============================================================================

-- Update threads.comments_count when comments are added/removed
CREATE OR REPLACE FUNCTION update_thread_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE community_threads
    SET comments_count = comments_count + 1,
        updated_at = NOW()
    WHERE id = NEW.thread_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE community_threads
    SET comments_count = GREATEST(0, comments_count - 1),
        updated_at = NOW()
    WHERE id = OLD.thread_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_thread_comments_count ON thread_comments;
CREATE TRIGGER trigger_update_thread_comments_count
AFTER INSERT OR DELETE ON thread_comments
FOR EACH ROW
EXECUTE FUNCTION update_thread_comments_count();

-- Update comments.likes_count when reactions are added/removed
CREATE OR REPLACE FUNCTION update_comment_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.comment_id IS NOT NULL AND NEW.reaction_type = 'like' THEN
    UPDATE thread_comments
    SET likes_count = likes_count + 1
    WHERE id = NEW.comment_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' AND OLD.comment_id IS NOT NULL AND OLD.reaction_type = 'like' THEN
    UPDATE thread_comments
    SET likes_count = GREATEST(0, likes_count - 1)
    WHERE id = OLD.comment_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_comment_likes_count ON thread_reactions;
CREATE TRIGGER trigger_update_comment_likes_count
AFTER INSERT OR DELETE ON thread_reactions
FOR EACH ROW
EXECUTE FUNCTION update_comment_likes_count();

-- Update threads.reactions_count when reactions are added/removed
CREATE OR REPLACE FUNCTION update_thread_reactions_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.thread_id IS NOT NULL THEN
    UPDATE community_threads
    SET reactions_count = reactions_count + 1
    WHERE id = NEW.thread_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' AND OLD.thread_id IS NOT NULL THEN
    UPDATE community_threads
    SET reactions_count = GREATEST(0, reactions_count - 1)
    WHERE id = OLD.thread_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_thread_reactions_count ON thread_reactions;
CREATE TRIGGER trigger_update_thread_reactions_count
AFTER INSERT OR DELETE ON thread_reactions
FOR EACH ROW
EXECUTE FUNCTION update_thread_reactions_count();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE community_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE thread_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE thread_reactions ENABLE ROW LEVEL SECURITY;

-- Threads: Everyone can read, authenticated users can create, authors can update/delete
DROP POLICY IF EXISTS "Anyone can view threads" ON community_threads;
CREATE POLICY "Anyone can view threads"
  ON community_threads FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can create threads" ON community_threads;
CREATE POLICY "Authenticated users can create threads"
  ON community_threads FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Authors can update their own threads" ON community_threads;
CREATE POLICY "Authors can update their own threads"
  ON community_threads FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Authors can delete their own threads" ON community_threads;
CREATE POLICY "Authors can delete their own threads"
  ON community_threads FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- Comments: Everyone can read, authenticated users can create, authors can update/delete
DROP POLICY IF EXISTS "Anyone can view comments" ON thread_comments;
CREATE POLICY "Anyone can view comments"
  ON thread_comments FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can create comments" ON thread_comments;
CREATE POLICY "Authenticated users can create comments"
  ON thread_comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Authors can update their own comments" ON thread_comments;
CREATE POLICY "Authors can update their own comments"
  ON thread_comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Authors can delete their own comments" ON thread_comments;
CREATE POLICY "Authors can delete their own comments"
  ON thread_comments FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- Reactions: Everyone can read, users can manage their own reactions
DROP POLICY IF EXISTS "Anyone can view reactions" ON thread_reactions;
CREATE POLICY "Anyone can view reactions"
  ON thread_reactions FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can add their own reactions" ON thread_reactions;
CREATE POLICY "Users can add their own reactions"
  ON thread_reactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own reactions" ON thread_reactions;
CREATE POLICY "Users can delete their own reactions"
  ON thread_reactions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE community_threads IS 'Community posts including announcements, help requests, wins, tips, and updates';
COMMENT ON TABLE thread_comments IS 'Comments and replies on community threads';
COMMENT ON TABLE thread_reactions IS 'User reactions (likes, helpful marks) on threads and comments';

COMMENT ON COLUMN community_threads.type IS 'Type of post: announcement, request-help, share-win, offer-tip, reality-check, progress-update';
COMMENT ON COLUMN community_threads.level_id IS 'NULL for announcements (global), specific level ID for level-specific discussions';
COMMENT ON COLUMN community_threads.task_context IS 'Optional reference to specific task being discussed';
COMMENT ON COLUMN community_threads.is_pinned IS 'Pinned threads appear at top of feed';
COMMENT ON COLUMN community_threads.comments_count IS 'Cached count updated by trigger for performance';
COMMENT ON COLUMN community_threads.reactions_count IS 'Cached count updated by trigger for performance';

COMMENT ON COLUMN thread_comments.is_top_comment IS 'Highlighted comment marked as particularly helpful by thread author or admin';
COMMENT ON COLUMN thread_comments.likes_count IS 'Cached count updated by trigger for performance';

COMMENT ON COLUMN thread_reactions.reaction_type IS 'Type of reaction: like (general appreciation), helpful (marks solution/useful info)';
