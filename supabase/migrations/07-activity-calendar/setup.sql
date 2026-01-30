-- =====================================================
-- Activity Calendar Function
-- Consolidated from:
--   - 10-activity-calendar/20260124000001
-- =====================================================
-- This migration creates the activity calendar RPC
-- function for contribution graph visualization.
-- =====================================================

-- =====================================================
-- 1. CREATE ACTIVITY CALENDAR FUNCTION
-- =====================================================

CREATE OR REPLACE FUNCTION public.get_user_activity_calendar(
  p_user_id UUID,
  p_days INTEGER DEFAULT 365
)
RETURNS TABLE (
  activity_date DATE,
  total_points INTEGER,
  activity_count BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    DATE(created_at) as activity_date,
    SUM(points)::INTEGER as total_points,
    COUNT(*)::BIGINT as activity_count
  FROM public.points_ledger
  WHERE user_id = p_user_id
    AND created_at >= CURRENT_DATE - p_days
  GROUP BY DATE(created_at)
  ORDER BY activity_date DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_user_activity_calendar(UUID, INTEGER) TO authenticated;

-- =====================================================
-- 2. COMMENTS
-- =====================================================

COMMENT ON FUNCTION public.get_user_activity_calendar IS
  'Returns daily activity data for contribution graph visualization. Groups points_ledger entries by date.';

-- =====================================================
-- Migration Complete
-- =====================================================
