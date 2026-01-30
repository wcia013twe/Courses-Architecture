-- Migration: Community RPC Functions
-- Description: Functions for fetching and managing community content
-- Date: 2026-01-25

-- ============================================================================
-- GET THREADS FOR FEED
-- ============================================================================
-- Fetches threads with author info, optimized for feed display

CREATE OR REPLACE FUNCTION get_community_threads(
  p_level_id INTEGER DEFAULT NULL,
  p_type TEXT DEFAULT NULL,
  p_limit INTEGER DEFAULT 20,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  author_id UUID,
  author_name TEXT,
  author_avatar TEXT,
  author_role TEXT,
  author_status TEXT,
  author_level INTEGER,
  type TEXT,
  title TEXT,
  content TEXT,
  level_id INTEGER,
  task_context TEXT,
  is_pinned BOOLEAN,
  comments_count INTEGER,
  reactions_count INTEGER,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    t.id,
    t.author_id,
    p.full_name AS author_name,
    p.avatar_url AS author_avatar,
    CASE
      WHEN p.is_admin THEN 'admin'
      WHEN p.operator_status = 'operating' THEN 'operator'
      ELSE 'member'
    END AS author_role,
    p.operator_status AS author_status,
    p.current_level AS author_level,
    t.type,
    t.title,
    t.content,
    t.level_id,
    t.task_context,
    t.is_pinned,
    t.comments_count,
    t.reactions_count,
    t.created_at,
    t.updated_at
  FROM community_threads t
  INNER JOIN profiles p ON t.author_id = p.id
  WHERE
    (p_level_id IS NULL OR t.level_id = p_level_id)
    AND (p_type IS NULL OR t.type = p_type)
    AND t.is_archived = FALSE
  ORDER BY
    t.is_pinned DESC, -- Pinned threads first
    t.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION get_community_threads IS 'Fetches community threads with author info for feed display. Filters by level and/or type.';

-- ============================================================================
-- GET ANNOUNCEMENTS
-- ============================================================================
-- Fetches announcement threads only

CREATE OR REPLACE FUNCTION get_announcements(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  author_id UUID,
  author_name TEXT,
  author_avatar TEXT,
  author_role TEXT,
  title TEXT,
  content TEXT,
  is_pinned BOOLEAN,
  comments_count INTEGER,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    t.id,
    t.author_id,
    p.full_name AS author_name,
    p.avatar_url AS author_avatar,
    CASE
      WHEN p.is_admin THEN 'admin'
      WHEN p.operator_status = 'operating' THEN 'operator'
      ELSE 'member'
    END AS author_role,
    t.title,
    t.content,
    t.is_pinned,
    t.comments_count,
    t.created_at,
    t.updated_at
  FROM community_threads t
  INNER JOIN profiles p ON t.author_id = p.id
  WHERE
    t.type = 'announcement'
    AND t.is_archived = FALSE
  ORDER BY
    t.is_pinned DESC,
    t.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION get_announcements IS 'Fetches announcement threads only, ordered by pinned status and date';

-- ============================================================================
-- GET THREAD WITH COMMENTS
-- ============================================================================
-- Fetches a single thread with its comments and author info

CREATE OR REPLACE FUNCTION get_thread_with_comments(
  p_thread_id UUID,
  p_comments_limit INTEGER DEFAULT 50
)
RETURNS JSON AS $$
DECLARE
  v_result JSON;
BEGIN
  SELECT json_build_object(
    'thread', (
      SELECT json_build_object(
        'id', t.id,
        'author_id', t.author_id,
        'author_name', p.full_name,
        'author_avatar', p.avatar_url,
        'author_role', CASE
          WHEN p.is_admin THEN 'admin'
          WHEN p.operator_status = 'operating' THEN 'operator'
          ELSE 'member'
        END,
        'author_status', p.operator_status,
        'author_level', p.current_level,
        'type', t.type,
        'title', t.title,
        'content', t.content,
        'level_id', t.level_id,
        'task_context', t.task_context,
        'is_pinned', t.is_pinned,
        'comments_count', t.comments_count,
        'reactions_count', t.reactions_count,
        'created_at', t.created_at,
        'updated_at', t.updated_at
      )
      FROM community_threads t
      INNER JOIN profiles p ON t.author_id = p.id
      WHERE t.id = p_thread_id
    ),
    'comments', (
      SELECT COALESCE(json_agg(
        json_build_object(
          'id', c.id,
          'author_id', c.author_id,
          'author_name', p.full_name,
          'author_avatar', p.avatar_url,
          'content', c.content,
          'is_top_comment', c.is_top_comment,
          'likes_count', c.likes_count,
          'created_at', c.created_at,
          'updated_at', c.updated_at
        )
        ORDER BY
          c.is_top_comment DESC,
          c.likes_count DESC,
          c.created_at ASC
      ), '[]'::json)
      FROM thread_comments c
      INNER JOIN profiles p ON c.author_id = p.id
      WHERE c.thread_id = p_thread_id
      LIMIT p_comments_limit
    )
  ) INTO v_result;

  RETURN v_result;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION get_thread_with_comments IS 'Fetches a thread with all its comments, sorted by top comment flag, likes, then chronological';

-- ============================================================================
-- CREATE THREAD
-- ============================================================================
-- Creates a new community thread

CREATE OR REPLACE FUNCTION create_community_thread(
  p_author_id UUID,
  p_type TEXT,
  p_content TEXT,
  p_title TEXT DEFAULT NULL,
  p_level_id INTEGER DEFAULT NULL,
  p_task_context TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_thread_id UUID;
BEGIN
  -- Validate thread type
  IF p_type NOT IN ('announcement', 'request-help', 'share-win', 'offer-tip', 'reality-check', 'progress-update') THEN
    RAISE EXCEPTION 'Invalid thread type: %', p_type;
  END IF;

  -- Validate that announcements don't have level_id
  IF p_type = 'announcement' AND p_level_id IS NOT NULL THEN
    RAISE EXCEPTION 'Announcements cannot be associated with a specific level';
  END IF;

  -- Insert thread
  INSERT INTO community_threads (
    author_id,
    type,
    title,
    content,
    level_id,
    task_context
  ) VALUES (
    p_author_id,
    p_type,
    p_title,
    p_content,
    p_level_id,
    p_task_context
  )
  RETURNING id INTO v_thread_id;

  RETURN v_thread_id;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION create_community_thread IS 'Creates a new community thread. Validates type and level constraints.';

-- ============================================================================
-- CREATE COMMENT
-- ============================================================================
-- Adds a comment to a thread

CREATE OR REPLACE FUNCTION create_thread_comment(
  p_thread_id UUID,
  p_author_id UUID,
  p_content TEXT
)
RETURNS UUID AS $$
DECLARE
  v_comment_id UUID;
BEGIN
  -- Check that thread exists
  IF NOT EXISTS (SELECT 1 FROM community_threads WHERE id = p_thread_id) THEN
    RAISE EXCEPTION 'Thread not found: %', p_thread_id;
  END IF;

  -- Insert comment
  INSERT INTO thread_comments (
    thread_id,
    author_id,
    content
  ) VALUES (
    p_thread_id,
    p_author_id,
    p_content
  )
  RETURNING id INTO v_comment_id;

  RETURN v_comment_id;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION create_thread_comment IS 'Creates a new comment on a thread. Comment count updated by trigger.';

-- ============================================================================
-- TOGGLE REACTION
-- ============================================================================
-- Adds or removes a reaction (like, helpful) on a thread or comment

CREATE OR REPLACE FUNCTION toggle_reaction(
  p_user_id UUID,
  p_reaction_type TEXT,
  p_thread_id UUID DEFAULT NULL,
  p_comment_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  v_exists BOOLEAN;
BEGIN
  -- Validate reaction type
  IF p_reaction_type NOT IN ('like', 'helpful') THEN
    RAISE EXCEPTION 'Invalid reaction type: %', p_reaction_type;
  END IF;

  -- Must specify either thread_id or comment_id, but not both
  IF (p_thread_id IS NULL AND p_comment_id IS NULL) OR
     (p_thread_id IS NOT NULL AND p_comment_id IS NOT NULL) THEN
    RAISE EXCEPTION 'Must specify exactly one of thread_id or comment_id';
  END IF;

  -- Check if reaction already exists
  SELECT EXISTS (
    SELECT 1 FROM thread_reactions
    WHERE user_id = p_user_id
      AND reaction_type = p_reaction_type
      AND COALESCE(thread_id, '00000000-0000-0000-0000-000000000000'::UUID) =
          COALESCE(p_thread_id, '00000000-0000-0000-0000-000000000000'::UUID)
      AND COALESCE(comment_id, '00000000-0000-0000-0000-000000000000'::UUID) =
          COALESCE(p_comment_id, '00000000-0000-0000-0000-000000000000'::UUID)
  ) INTO v_exists;

  IF v_exists THEN
    -- Remove reaction
    DELETE FROM thread_reactions
    WHERE user_id = p_user_id
      AND reaction_type = p_reaction_type
      AND COALESCE(thread_id, '00000000-0000-0000-0000-000000000000'::UUID) =
          COALESCE(p_thread_id, '00000000-0000-0000-0000-000000000000'::UUID)
      AND COALESCE(comment_id, '00000000-0000-0000-0000-000000000000'::UUID) =
          COALESCE(p_comment_id, '00000000-0000-0000-0000-000000000000'::UUID);
    RETURN FALSE; -- Reaction removed
  ELSE
    -- Add reaction
    INSERT INTO thread_reactions (
      user_id,
      reaction_type,
      thread_id,
      comment_id
    ) VALUES (
      p_user_id,
      p_reaction_type,
      p_thread_id,
      p_comment_id
    );
    RETURN TRUE; -- Reaction added
  END IF;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION toggle_reaction IS 'Adds or removes a reaction. Returns TRUE if added, FALSE if removed.';

-- ============================================================================
-- MARK COMMENT AS TOP
-- ============================================================================
-- Marks a comment as a "top comment" (only thread author or admin can do this)

CREATE OR REPLACE FUNCTION mark_top_comment(
  p_comment_id UUID,
  p_user_id UUID,
  p_is_top BOOLEAN DEFAULT TRUE
)
RETURNS BOOLEAN AS $$
DECLARE
  v_thread_author_id UUID;
  v_is_admin BOOLEAN;
BEGIN
  -- Get thread author and check if user is admin
  SELECT
    t.author_id,
    p.is_admin
  INTO v_thread_author_id, v_is_admin
  FROM thread_comments c
  INNER JOIN community_threads t ON c.thread_id = t.id
  LEFT JOIN profiles p ON p.id = p_user_id
  WHERE c.id = p_comment_id;

  -- Check if user is thread author or admin
  IF p_user_id != v_thread_author_id AND NOT COALESCE(v_is_admin, FALSE) THEN
    RAISE EXCEPTION 'Only thread author or admin can mark top comments';
  END IF;

  -- Update comment
  UPDATE thread_comments
  SET is_top_comment = p_is_top,
      updated_at = NOW()
  WHERE id = p_comment_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION mark_top_comment IS 'Marks a comment as top comment. Only callable by thread author or admin.';

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION get_community_threads TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_announcements TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_thread_with_comments TO authenticated, anon;
GRANT EXECUTE ON FUNCTION create_community_thread TO authenticated;
GRANT EXECUTE ON FUNCTION create_thread_comment TO authenticated;
GRANT EXECUTE ON FUNCTION toggle_reaction TO authenticated;
GRANT EXECUTE ON FUNCTION mark_top_comment TO authenticated;
