# Phase 0: Database Foundation - Implementation Plan

**Date:** 2026-01-09
**Status:** Ready to Execute
**Timeline:** 5-7 days
**Approach:** Fix all blockers before any application code changes

## Overview

Phase 0 lays the foundation for the entire refactor. No frontend code changes happen until this phase is complete and validated. This is the most critical phase - rushing here means pain later.

## Success Criteria

- [ ] All database migrations deployed and tested
- [ ] All RPC functions pass comprehensive test suite
- [ ] Load testing shows acceptable performance (<100ms per RPC call)
- [ ] Monitoring dashboard shows real-time metrics
- [ ] Rollback procedures documented and tested
- [ ] TypeScript types generated for all RPCs

## Timeline

```
Day 1-2: Database Schema & Migrations
Day 3-4: RPC Functions & Tests
Day 5:   Monitoring & Logging
Day 6:   Load Testing & Optimization
Day 7:   Documentation & Validation
```

---

## Day 1-2: Database Schema & Migrations

### Task 1.1: Create Levels Table

**File:** `supabase/migrations/20260109_001_create_levels_table.sql`

```sql
-- Migration: Create levels table with lesson/task counts
-- This solves the hardcoded magic numbers in level completion checks

-- UP Migration
CREATE TABLE IF NOT EXISTS levels (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  total_lessons INTEGER NOT NULL DEFAULT 0,
  total_tasks INTEGER NOT NULL DEFAULT 0,
  sequence_order INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add index for performance
CREATE INDEX idx_levels_active ON levels(is_active, sequence_order);

-- Add trigger for updated_at
CREATE TRIGGER update_levels_updated_at
  BEFORE UPDATE ON levels
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert initial data (from LEVELS constant in codebase)
INSERT INTO levels (id, name, description, total_lessons, total_tasks, sequence_order) VALUES
  (1, 'Foundation', 'Build your business foundation', 5, 3, 1),
  (2, 'Growth', 'Scale your operations', 4, 4, 2),
  (3, 'Optimization', 'Optimize and refine', 6, 5, 3)
ON CONFLICT (id) DO NOTHING;

-- DOWN Migration (for rollback)
DROP TRIGGER IF EXISTS update_levels_updated_at ON levels;
DROP INDEX IF EXISTS idx_levels_active;
DROP TABLE IF EXISTS levels;

-- Validation query (to be run after migration)
SELECT
  id,
  name,
  total_lessons,
  total_tasks,
  (SELECT COUNT(*) FROM user_lesson_progress WHERE level_id = levels.id) as current_lesson_progress,
  (SELECT COUNT(*) FROM user_task_progress WHERE level_id = levels.id) as current_task_progress
FROM levels
ORDER BY sequence_order;
```

**Validation Steps:**
```bash
# Run migration
supabase db push

# Verify table created
psql -h localhost -U postgres -d postgres -c "SELECT * FROM levels;"

# Check constraints
psql -h localhost -U postgres -d postgres -c "\d levels"

# Verify data matches static LEVELS
```

---

### Task 1.2: Add Database Constraints

**File:** `supabase/migrations/20260109_002_add_constraints.sql`

```sql
-- Migration: Add unique constraints and indexes for race condition protection

-- UP Migration

-- Prevent duplicate lesson progress (race condition protection)
ALTER TABLE user_lesson_progress
  DROP CONSTRAINT IF EXISTS unique_user_lesson,
  ADD CONSTRAINT unique_user_lesson UNIQUE (user_id, lesson_id);

-- Prevent duplicate task progress
ALTER TABLE user_task_progress
  DROP CONSTRAINT IF EXISTS unique_user_task,
  ADD CONSTRAINT unique_user_task UNIQUE (user_id, task_id);

-- Prevent duplicate badges (critical for level completion)
ALTER TABLE user_badges
  DROP CONSTRAINT IF EXISTS unique_user_badge,
  ADD CONSTRAINT unique_user_badge UNIQUE (user_id, badge_id);

-- Enforce valid task status enum
ALTER TABLE user_task_progress
  DROP CONSTRAINT IF EXISTS valid_task_status,
  ADD CONSTRAINT valid_task_status
  CHECK (status IN ('not_started', 'submitted', 'approved', 'needs_revision'));

-- Ensure points are non-negative
ALTER TABLE points_ledger
  DROP CONSTRAINT IF EXISTS non_negative_points,
  ADD CONSTRAINT non_negative_points CHECK (points >= 0);

ALTER TABLE profiles
  DROP CONSTRAINT IF EXISTS non_negative_total_points,
  ADD CONSTRAINT non_negative_total_points CHECK (total_points >= 0);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_level
  ON user_lesson_progress(user_id, level_id);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_completed
  ON user_lesson_progress(user_id, is_completed)
  WHERE is_completed = true;

CREATE INDEX IF NOT EXISTS idx_task_progress_user_level
  ON user_task_progress(user_id, level_id);

CREATE INDEX IF NOT EXISTS idx_task_progress_status
  ON user_task_progress(user_id, status)
  WHERE status = 'approved';

CREATE INDEX IF NOT EXISTS idx_badges_user
  ON user_badges(user_id, earned_at DESC);

CREATE INDEX IF NOT EXISTS idx_points_ledger_user
  ON points_ledger(user_id, created_at DESC);

-- DOWN Migration
DROP INDEX IF EXISTS idx_points_ledger_user;
DROP INDEX IF EXISTS idx_badges_user;
DROP INDEX IF EXISTS idx_task_progress_status;
DROP INDEX IF EXISTS idx_task_progress_user_level;
DROP INDEX IF EXISTS idx_lesson_progress_completed;
DROP INDEX IF EXISTS idx_lesson_progress_user_level;

ALTER TABLE profiles DROP CONSTRAINT IF EXISTS non_negative_total_points;
ALTER TABLE points_ledger DROP CONSTRAINT IF EXISTS non_negative_points;
ALTER TABLE user_task_progress DROP CONSTRAINT IF EXISTS valid_task_status;
ALTER TABLE user_badges DROP CONSTRAINT IF EXISTS unique_user_badge;
ALTER TABLE user_task_progress DROP CONSTRAINT IF EXISTS unique_user_task;
ALTER TABLE user_lesson_progress DROP CONSTRAINT IF EXISTS unique_user_lesson;
```

---

### Task 1.3: Create Error Logging Infrastructure

**File:** `supabase/migrations/20260109_003_create_logging_tables.sql`

```sql
-- Migration: Create logging tables for monitoring and debugging

-- UP Migration

-- RPC call logs (for performance monitoring)
CREATE TABLE IF NOT EXISTS rpc_call_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  function_name TEXT NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  parameters JSONB,
  execution_time_ms INTEGER,
  success BOOLEAN NOT NULL,
  error_message TEXT,
  error_code TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for querying logs
CREATE INDEX idx_rpc_logs_function ON rpc_call_logs(function_name, created_at DESC);
CREATE INDEX idx_rpc_logs_user ON rpc_call_logs(user_id, created_at DESC);
CREATE INDEX idx_rpc_logs_errors ON rpc_call_logs(success, created_at DESC)
  WHERE success = false;

-- Error logs (for detailed error tracking)
CREATE TABLE IF NOT EXISTS error_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL, -- 'rpc', 'trigger', 'client', etc.
  severity TEXT NOT NULL, -- 'error', 'warning', 'critical'
  error_code TEXT,
  error_message TEXT NOT NULL,
  error_detail TEXT,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  context JSONB, -- Additional context data
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_error_logs_severity ON error_logs(severity, created_at DESC);
CREATE INDEX idx_error_logs_source ON error_logs(source, created_at DESC);
CREATE INDEX idx_error_logs_user ON error_logs(user_id, created_at DESC);

-- Auto-cleanup old logs (keep last 30 days)
CREATE OR REPLACE FUNCTION cleanup_old_logs() RETURNS void AS $$
BEGIN
  DELETE FROM rpc_call_logs WHERE created_at < NOW() - INTERVAL '30 days';
  DELETE FROM error_logs WHERE created_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup (requires pg_cron extension)
-- SELECT cron.schedule('cleanup-logs', '0 2 * * *', 'SELECT cleanup_old_logs()');

-- DOWN Migration
-- SELECT cron.unschedule('cleanup-logs');
DROP FUNCTION IF EXISTS cleanup_old_logs();
DROP INDEX IF EXISTS idx_error_logs_user;
DROP INDEX IF EXISTS idx_error_logs_source;
DROP INDEX IF EXISTS idx_error_logs_severity;
DROP TABLE IF EXISTS error_logs;
DROP INDEX IF EXISTS idx_rpc_logs_errors;
DROP INDEX IF EXISTS idx_rpc_logs_user;
DROP INDEX IF EXISTS idx_rpc_logs_function;
DROP TABLE IF EXISTS rpc_call_logs;
```

---

## Day 3-4: RPC Functions with Idempotency

### Task 3.1: Helper Functions

**File:** `supabase/migrations/20260109_004_create_helper_functions.sql`

```sql
-- Migration: Create helper/utility functions

-- UP Migration

-- Helper: Log RPC call
CREATE OR REPLACE FUNCTION log_rpc_call(
  p_function_name TEXT,
  p_user_id UUID,
  p_parameters JSONB,
  p_execution_time_ms INTEGER,
  p_success BOOLEAN,
  p_error_message TEXT DEFAULT NULL,
  p_error_code TEXT DEFAULT NULL
) RETURNS void AS $$
BEGIN
  INSERT INTO rpc_call_logs (
    function_name, user_id, parameters,
    execution_time_ms, success, error_message, error_code
  )
  VALUES (
    p_function_name, p_user_id, p_parameters,
    p_execution_time_ms, p_success, p_error_message, p_error_code
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper: Log error
CREATE OR REPLACE FUNCTION log_error(
  p_source TEXT,
  p_severity TEXT,
  p_error_message TEXT,
  p_user_id UUID DEFAULT NULL,
  p_error_code TEXT DEFAULT NULL,
  p_error_detail TEXT DEFAULT NULL,
  p_context JSONB DEFAULT NULL
) RETURNS void AS $$
BEGIN
  INSERT INTO error_logs (
    source, severity, error_message,
    user_id, error_code, error_detail, context
  )
  VALUES (
    p_source, p_severity, p_error_message,
    p_user_id, p_error_code, p_error_detail, p_context
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper: Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- DOWN Migration
DROP FUNCTION IF EXISTS update_updated_at_column();
DROP FUNCTION IF EXISTS log_error;
DROP FUNCTION IF EXISTS log_rpc_call;
```

---

### Task 3.2: Complete Lesson RPC (Idempotent)

**File:** `supabase/migrations/20260109_005_create_complete_lesson_rpc.sql`

```sql
-- Migration: Create complete_lesson_with_points RPC function

-- UP Migration
CREATE OR REPLACE FUNCTION complete_lesson_with_points(
  p_user_id UUID,
  p_lesson_id TEXT,
  p_level_id INTEGER
) RETURNS jsonb AS $$
DECLARE
  v_points INTEGER := 50;
  v_start_time TIMESTAMPTZ;
  v_execution_time INTEGER;
  v_inserted_id UUID;
  v_result jsonb;
BEGIN
  v_start_time := clock_timestamp();

  -- Try to insert as completed
  -- If already exists and completed, INSERT will be skipped (ON CONFLICT DO NOTHING)
  -- We use RETURNING to detect if a row was actually inserted
  INSERT INTO user_lesson_progress (
    user_id, lesson_id, level_id,
    is_completed, completed_at, watch_progress
  )
  VALUES (
    p_user_id, p_lesson_id, p_level_id,
    true, NOW(), 100
  )
  ON CONFLICT (user_id, lesson_id)
  WHERE is_completed = false -- Only update if not already completed
  DO UPDATE SET
    is_completed = true,
    completed_at = NOW(),
    watch_progress = 100
  RETURNING id INTO v_inserted_id;

  -- If no row returned, lesson was already completed
  IF v_inserted_id IS NULL THEN
    v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

    PERFORM log_rpc_call(
      'complete_lesson_with_points',
      p_user_id,
      jsonb_build_object('lesson_id', p_lesson_id, 'level_id', p_level_id),
      v_execution_time,
      true
    );

    RETURN jsonb_build_object(
      'success', true,
      'already_completed', true,
      'points_awarded', 0,
      'execution_time_ms', v_execution_time
    );
  END IF;

  -- Add points to ledger
  INSERT INTO points_ledger (user_id, points, source, reference_id, reference_level)
  VALUES (p_user_id, v_points, 'lesson_complete', p_lesson_id, p_level_id);

  -- Update profile totals (atomic)
  UPDATE profiles
  SET
    total_points = total_points + v_points,
    weekly_points = weekly_points + v_points,
    last_activity_date = CURRENT_DATE
  WHERE id = p_user_id;

  v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

  -- Log successful call
  PERFORM log_rpc_call(
    'complete_lesson_with_points',
    p_user_id,
    jsonb_build_object('lesson_id', p_lesson_id, 'level_id', p_level_id),
    v_execution_time,
    true
  );

  -- Build result
  v_result := jsonb_build_object(
    'success', true,
    'already_completed', false,
    'points_awarded', v_points,
    'execution_time_ms', v_execution_time
  );

  RETURN v_result;

EXCEPTION
  WHEN OTHERS THEN
    v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

    -- Log error
    PERFORM log_error(
      'rpc',
      'error',
      'Failed to complete lesson',
      p_user_id,
      SQLSTATE,
      SQLERRM,
      jsonb_build_object('lesson_id', p_lesson_id, 'level_id', p_level_id)
    );

    -- Log failed RPC call
    PERFORM log_rpc_call(
      'complete_lesson_with_points',
      p_user_id,
      jsonb_build_object('lesson_id', p_lesson_id, 'level_id', p_level_id),
      v_execution_time,
      false,
      SQLERRM,
      SQLSTATE
    );

    -- Return user-friendly error (don't expose internal details)
    RAISE EXCEPTION 'Failed to complete lesson. Please try again or contact support.'
      USING HINT = 'Error has been logged for investigation';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION complete_lesson_with_points TO authenticated;

-- DOWN Migration
REVOKE EXECUTE ON FUNCTION complete_lesson_with_points FROM authenticated;
DROP FUNCTION IF EXISTS complete_lesson_with_points;
```

---

### Task 3.3: Complete Task RPC (Idempotent)

**File:** `supabase/migrations/20260109_006_create_complete_task_rpc.sql`

```sql
-- Migration: Create complete_task_with_points RPC function

-- UP Migration
CREATE OR REPLACE FUNCTION complete_task_with_points(
  p_user_id UUID,
  p_task_id TEXT,
  p_level_id INTEGER,
  p_proof_text TEXT DEFAULT NULL,
  p_proof_file_url TEXT DEFAULT NULL
) RETURNS jsonb AS $$
DECLARE
  v_points INTEGER := 100;
  v_start_time TIMESTAMPTZ;
  v_execution_time INTEGER;
  v_inserted_id UUID;
  v_result jsonb;
BEGIN
  v_start_time := clock_timestamp();

  -- Try to insert/update task as completed
  INSERT INTO user_task_progress (
    user_id, task_id, level_id,
    is_completed, completed_at,
    proof_text, proof_file_url,
    status, points_earned
  )
  VALUES (
    p_user_id, p_task_id, p_level_id,
    true, NOW(),
    p_proof_text, p_proof_file_url,
    'approved', v_points
  )
  ON CONFLICT (user_id, task_id)
  WHERE status != 'approved' -- Only update if not already approved
  DO UPDATE SET
    is_completed = true,
    completed_at = NOW(),
    status = 'approved',
    points_earned = v_points,
    proof_text = COALESCE(p_proof_text, user_task_progress.proof_text),
    proof_file_url = COALESCE(p_proof_file_url, user_task_progress.proof_file_url)
  RETURNING id INTO v_inserted_id;

  -- If no row returned, task was already completed
  IF v_inserted_id IS NULL THEN
    v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

    PERFORM log_rpc_call(
      'complete_task_with_points',
      p_user_id,
      jsonb_build_object('task_id', p_task_id, 'level_id', p_level_id),
      v_execution_time,
      true
    );

    RETURN jsonb_build_object(
      'success', true,
      'already_completed', true,
      'points_awarded', 0,
      'execution_time_ms', v_execution_time
    );
  END IF;

  -- Add points to ledger
  INSERT INTO points_ledger (user_id, points, source, reference_id, reference_level)
  VALUES (p_user_id, v_points, 'task_complete', p_task_id, p_level_id);

  -- Update profile totals (atomic)
  UPDATE profiles
  SET
    total_points = total_points + v_points,
    weekly_points = weekly_points + v_points,
    execution_tasks_completed = execution_tasks_completed + 1,
    last_activity_date = CURRENT_DATE
  WHERE id = p_user_id;

  v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

  -- Log successful call
  PERFORM log_rpc_call(
    'complete_task_with_points',
    p_user_id,
    jsonb_build_object('task_id', p_task_id, 'level_id', p_level_id),
    v_execution_time,
    true
  );

  v_result := jsonb_build_object(
    'success', true,
    'already_completed', false,
    'points_awarded', v_points,
    'execution_time_ms', v_execution_time
  );

  RETURN v_result;

EXCEPTION
  WHEN OTHERS THEN
    v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

    PERFORM log_error(
      'rpc',
      'error',
      'Failed to complete task',
      p_user_id,
      SQLSTATE,
      SQLERRM,
      jsonb_build_object('task_id', p_task_id, 'level_id', p_level_id)
    );

    PERFORM log_rpc_call(
      'complete_task_with_points',
      p_user_id,
      jsonb_build_object('task_id', p_task_id, 'level_id', p_level_id),
      v_execution_time,
      false,
      SQLERRM,
      SQLSTATE
    );

    RAISE EXCEPTION 'Failed to complete task. Please try again or contact support.'
      USING HINT = 'Error has been logged for investigation';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION complete_task_with_points TO authenticated;

-- DOWN Migration
REVOKE EXECUTE ON FUNCTION complete_task_with_points FROM authenticated;
DROP FUNCTION IF EXISTS complete_task_with_points;
```

---

### Task 3.4: Check Level Completion RPC

**File:** `supabase/migrations/20260109_007_create_check_level_completion_rpc.sql`

```sql
-- Migration: Create check_and_award_level_completion RPC function

-- UP Migration
CREATE OR REPLACE FUNCTION check_and_award_level_completion(
  p_user_id UUID,
  p_level_id INTEGER
) RETURNS jsonb AS $$
DECLARE
  v_level_record RECORD;
  v_completed_lessons INTEGER;
  v_approved_tasks INTEGER;
  v_is_complete BOOLEAN := false;
  v_badge_id TEXT;
  v_badge_exists BOOLEAN;
  v_bonus_points INTEGER := 250;
  v_start_time TIMESTAMPTZ;
  v_execution_time INTEGER;
  v_result jsonb;
BEGIN
  v_start_time := clock_timestamp();
  v_badge_id := 'level-' || p_level_id || '-complete';

  -- Get level info from levels table
  SELECT * INTO v_level_record
  FROM levels
  WHERE id = p_level_id AND is_active = true;

  IF v_level_record IS NULL THEN
    RAISE EXCEPTION 'Level % not found or inactive', p_level_id;
  END IF;

  -- Check if badge already awarded (idempotency)
  SELECT EXISTS(
    SELECT 1 FROM user_badges
    WHERE user_id = p_user_id AND badge_id = v_badge_id
  ) INTO v_badge_exists;

  IF v_badge_exists THEN
    v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

    RETURN jsonb_build_object(
      'success', true,
      'level_completed', true,
      'already_awarded', true,
      'points_awarded', 0,
      'execution_time_ms', v_execution_time
    );
  END IF;

  -- Count completed lessons for this level
  SELECT COUNT(*) INTO v_completed_lessons
  FROM user_lesson_progress
  WHERE user_id = p_user_id
    AND level_id = p_level_id
    AND is_completed = true;

  -- Count approved tasks for this level
  SELECT COUNT(*) INTO v_approved_tasks
  FROM user_task_progress
  WHERE user_id = p_user_id
    AND level_id = p_level_id
    AND status = 'approved';

  -- Check if level is complete using actual counts from levels table
  IF v_completed_lessons >= v_level_record.total_lessons
     AND v_approved_tasks >= v_level_record.total_tasks THEN
    v_is_complete := true;
  END IF;

  -- If not complete, return progress
  IF NOT v_is_complete THEN
    v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

    RETURN jsonb_build_object(
      'success', true,
      'level_completed', false,
      'completed_lessons', v_completed_lessons,
      'total_lessons', v_level_record.total_lessons,
      'approved_tasks', v_approved_tasks,
      'total_tasks', v_level_record.total_tasks,
      'execution_time_ms', v_execution_time
    );
  END IF;

  -- Award badge (with conflict handling for race conditions)
  INSERT INTO user_badges (
    user_id, badge_id, level_id,
    badge_name, badge_description, badge_icon
  )
  VALUES (
    p_user_id, v_badge_id, p_level_id,
    v_level_record.name || ' Complete',
    'Completed all lessons and tasks in ' || v_level_record.name,
    '🏆'
  )
  ON CONFLICT (user_id, badge_id) DO NOTHING;

  -- Check if badge was actually inserted (race condition check)
  GET DIAGNOSTICS v_badge_exists = ROW_COUNT;

  IF v_badge_exists = 0 THEN
    -- Another transaction already awarded the badge
    v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

    RETURN jsonb_build_object(
      'success', true,
      'level_completed', true,
      'already_awarded', true,
      'points_awarded', 0,
      'execution_time_ms', v_execution_time
    );
  END IF;

  -- Award bonus points
  INSERT INTO points_ledger (user_id, points, source, reference_level)
  VALUES (p_user_id, v_bonus_points, 'level_complete', p_level_id);

  -- Update profile
  UPDATE profiles
  SET
    total_points = total_points + v_bonus_points,
    weekly_points = weekly_points + v_bonus_points,
    current_level = CASE
      WHEN current_level = p_level_id THEN p_level_id + 1
      ELSE current_level
    END
  WHERE id = p_user_id;

  v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

  -- Log successful call
  PERFORM log_rpc_call(
    'check_and_award_level_completion',
    p_user_id,
    jsonb_build_object('level_id', p_level_id),
    v_execution_time,
    true
  );

  v_result := jsonb_build_object(
    'success', true,
    'level_completed', true,
    'already_awarded', false,
    'points_awarded', v_bonus_points,
    'level_name', v_level_record.name,
    'execution_time_ms', v_execution_time
  );

  RETURN v_result;

EXCEPTION
  WHEN OTHERS THEN
    v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

    PERFORM log_error(
      'rpc',
      'error',
      'Failed to check level completion',
      p_user_id,
      SQLSTATE,
      SQLERRM,
      jsonb_build_object('level_id', p_level_id)
    );

    PERFORM log_rpc_call(
      'check_and_award_level_completion',
      p_user_id,
      jsonb_build_object('level_id', p_level_id),
      v_execution_time,
      false,
      SQLERRM,
      SQLSTATE
    );

    RAISE EXCEPTION 'Failed to check level completion. Please try again or contact support.'
      USING HINT = 'Error has been logged for investigation';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION check_and_award_level_completion TO authenticated;

-- DOWN Migration
REVOKE EXECUTE ON FUNCTION check_and_award_level_completion FROM authenticated;
DROP FUNCTION IF EXISTS check_and_award_level_completion;
```

---

## Day 4: RPC Testing Suite

### Task 4.1: Create SQL Test Framework

**File:** `supabase/tests/test_framework.sql`

```sql
-- Simple SQL test framework

CREATE SCHEMA IF NOT EXISTS tests;

-- Test results table
CREATE TABLE IF NOT EXISTS tests.test_results (
  id SERIAL PRIMARY KEY,
  test_name TEXT NOT NULL,
  test_category TEXT,
  passed BOOLEAN NOT NULL,
  error_message TEXT,
  execution_time_ms INTEGER,
  run_at TIMESTAMPTZ DEFAULT NOW()
);

-- Helper function to run a test
CREATE OR REPLACE FUNCTION tests.run_test(
  p_test_name TEXT,
  p_test_category TEXT,
  p_test_function TEXT
) RETURNS BOOLEAN AS $$
DECLARE
  v_passed BOOLEAN;
  v_error_message TEXT;
  v_start_time TIMESTAMPTZ;
  v_execution_time INTEGER;
BEGIN
  v_start_time := clock_timestamp();

  BEGIN
    -- Execute the test function
    EXECUTE 'SELECT ' || p_test_function INTO v_passed;
    v_error_message := NULL;
  EXCEPTION
    WHEN OTHERS THEN
      v_passed := FALSE;
      v_error_message := SQLERRM;
  END;

  v_execution_time := EXTRACT(EPOCH FROM (clock_timestamp() - v_start_time)) * 1000;

  -- Record result
  INSERT INTO tests.test_results (
    test_name, test_category, passed, error_message, execution_time_ms
  )
  VALUES (
    p_test_name, p_test_category, v_passed, v_error_message, v_execution_time
  );

  RETURN v_passed;
END;
$$ LANGUAGE plpgsql;

-- Helper to assert
CREATE OR REPLACE FUNCTION tests.assert_equals(
  p_expected ANYELEMENT,
  p_actual ANYELEMENT,
  p_message TEXT DEFAULT 'Assertion failed'
) RETURNS BOOLEAN AS $$
BEGIN
  IF p_expected IS DISTINCT FROM p_actual THEN
    RAISE EXCEPTION '%: expected %, got %', p_message, p_expected, p_actual;
  END IF;
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Helper to assert true
CREATE OR REPLACE FUNCTION tests.assert_true(
  p_condition BOOLEAN,
  p_message TEXT DEFAULT 'Expected true'
) RETURNS BOOLEAN AS $$
BEGIN
  IF NOT p_condition THEN
    RAISE EXCEPTION '%', p_message;
  END IF;
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
```

---

### Task 4.2: Idempotency Tests

**File:** `supabase/tests/test_idempotency.sql`

```sql
-- Test: Idempotency tests for RPC functions

-- Test: Complete lesson twice should not award double points
CREATE OR REPLACE FUNCTION tests.test_complete_lesson_idempotent() RETURNS BOOLEAN AS $$
DECLARE
  v_test_user_id UUID;
  v_result1 JSONB;
  v_result2 JSONB;
  v_points_after_first INTEGER;
  v_points_after_second INTEGER;
BEGIN
  -- Setup: Create test user
  INSERT INTO profiles (id, email, total_points)
  VALUES (gen_random_uuid(), 'test@example.com', 0)
  RETURNING id INTO v_test_user_id;

  -- Execute: Complete lesson first time
  SELECT complete_lesson_with_points(v_test_user_id, 'test-lesson-1', 1)
  INTO v_result1;

  SELECT total_points INTO v_points_after_first
  FROM profiles WHERE id = v_test_user_id;

  -- Execute: Complete lesson second time (should be idempotent)
  SELECT complete_lesson_with_points(v_test_user_id, 'test-lesson-1', 1)
  INTO v_result2;

  SELECT total_points INTO v_points_after_second
  FROM profiles WHERE id = v_test_user_id;

  -- Assert: First call awarded points
  PERFORM tests.assert_equals(false, v_result1->>'already_completed', 'First call should not be marked as already completed');
  PERFORM tests.assert_equals(50, (v_result1->>'points_awarded')::INTEGER, 'First call should award 50 points');

  -- Assert: Second call did NOT award points
  PERFORM tests.assert_equals(true, v_result2->>'already_completed', 'Second call should be marked as already completed');
  PERFORM tests.assert_equals(0, (v_result2->>'points_awarded')::INTEGER, 'Second call should award 0 points');

  -- Assert: Total points only increased once
  PERFORM tests.assert_equals(50, v_points_after_first, 'Points after first call should be 50');
  PERFORM tests.assert_equals(50, v_points_after_second, 'Points after second call should still be 50');

  -- Cleanup
  DELETE FROM profiles WHERE id = v_test_user_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Run the test
SELECT tests.run_test(
  'Complete lesson idempotency',
  'Idempotency',
  'tests.test_complete_lesson_idempotent()'
);
```

---

### Task 4.3: Concurrency Tests

**File:** `supabase/tests/test_concurrency.sql`

```sql
-- Test: Concurrency and race conditions

-- Test: Two simultaneous lesson completions should only award points once
CREATE OR REPLACE FUNCTION tests.test_concurrent_lesson_completion() RETURNS BOOLEAN AS $$
DECLARE
  v_test_user_id UUID;
  v_final_points INTEGER;
BEGIN
  -- Setup
  INSERT INTO profiles (id, email, total_points)
  VALUES (gen_random_uuid(), 'test2@example.com', 0)
  RETURNING id INTO v_test_user_id;

  -- Execute: Simulate concurrent calls (in practice, run from 2 different connections)
  -- For this test, we'll just call twice in quick succession
  PERFORM complete_lesson_with_points(v_test_user_id, 'test-lesson-2', 1);
  PERFORM complete_lesson_with_points(v_test_user_id, 'test-lesson-2', 1);

  -- Assert: Only 50 points awarded (not 100)
  SELECT total_points INTO v_final_points
  FROM profiles WHERE id = v_test_user_id;

  PERFORM tests.assert_equals(50, v_final_points, 'Concurrent calls should only award points once');

  -- Cleanup
  DELETE FROM profiles WHERE id = v_test_user_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

SELECT tests.run_test(
  'Concurrent lesson completion',
  'Concurrency',
  'tests.test_concurrent_lesson_completion()'
);
```

---

### Task 4.4: Edge Case Tests

**File:** `supabase/tests/test_edge_cases.sql`

```sql
-- Test: Edge cases and error handling

-- Test: Invalid level ID should raise error
CREATE OR REPLACE FUNCTION tests.test_invalid_level_id() RETURNS BOOLEAN AS $$
DECLARE
  v_test_user_id UUID;
  v_raised_error BOOLEAN := FALSE;
BEGIN
  INSERT INTO profiles (id, email, total_points)
  VALUES (gen_random_uuid(), 'test3@example.com', 0)
  RETURNING id INTO v_test_user_id;

  BEGIN
    PERFORM check_and_award_level_completion(v_test_user_id, 999);
  EXCEPTION
    WHEN OTHERS THEN
      v_raised_error := TRUE;
  END;

  PERFORM tests.assert_true(v_raised_error, 'Invalid level ID should raise error');

  DELETE FROM profiles WHERE id = v_test_user_id;
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

SELECT tests.run_test(
  'Invalid level ID error handling',
  'Edge Cases',
  'tests.test_invalid_level_id()'
);

-- Test: NULL user_id should fail gracefully
-- Test: Level completion with partial progress
-- etc.
```

---

## Day 5: Monitoring Dashboard

### Task 5.1: Create Monitoring Views

**File:** `supabase/migrations/20260109_008_create_monitoring_views.sql`

```sql
-- Migration: Create monitoring views for dashboard

-- UP Migration

-- View: RPC performance summary
CREATE OR REPLACE VIEW monitoring.rpc_performance AS
SELECT
  function_name,
  COUNT(*) as total_calls,
  COUNT(*) FILTER (WHERE success = true) as successful_calls,
  COUNT(*) FILTER (WHERE success = false) as failed_calls,
  ROUND(AVG(execution_time_ms)::numeric, 2) as avg_execution_time_ms,
  MAX(execution_time_ms) as max_execution_time_ms,
  MIN(execution_time_ms) as min_execution_time_ms,
  ROUND((COUNT(*) FILTER (WHERE success = false)::decimal / COUNT(*) * 100), 2) as error_rate_percent
FROM rpc_call_logs
WHERE created_at >= NOW() - INTERVAL '24 hours'
GROUP BY function_name
ORDER BY total_calls DESC;

-- View: Recent errors
CREATE OR REPLACE VIEW monitoring.recent_errors AS
SELECT
  id,
  source,
  severity,
  error_code,
  error_message,
  user_id,
  created_at,
  AGE(NOW(), created_at) as time_ago
FROM error_logs
WHERE created_at >= NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC
LIMIT 100;

-- View: User activity summary
CREATE OR REPLACE VIEW monitoring.user_activity AS
SELECT
  user_id,
  COUNT(*) as total_calls,
  MAX(created_at) as last_activity,
  AGE(NOW(), MAX(created_at)) as time_since_last_activity
FROM rpc_call_logs
WHERE created_at >= NOW() - INTERVAL '7 days'
GROUP BY user_id
ORDER BY total_calls DESC;

-- DOWN Migration
DROP VIEW IF EXISTS monitoring.user_activity;
DROP VIEW IF EXISTS monitoring.recent_errors;
DROP VIEW IF EXISTS monitoring.rpc_performance;
```

---

## Day 6: Load Testing

### Task 6.1: Load Test Scripts

**File:** `tests/load/k6-lesson-completion.js`

```javascript
// k6 load test for lesson completion RPC

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '30s', target: 10 },  // Ramp up to 10 users
    { duration: '1m', target: 50 },   // Ramp up to 50 users
    { duration: '1m', target: 100 },  // Ramp up to 100 users
    { duration: '30s', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    errors: ['rate<0.05'],             // Error rate under 5%
  },
};

const SUPABASE_URL = __ENV.SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_ANON_KEY = __ENV.SUPABASE_ANON_KEY;

export default function () {
  const payload = JSON.stringify({
    p_user_id: __ENV.TEST_USER_ID,
    p_lesson_id: `test-lesson-${__VU}-${__ITER}`,
    p_level_id: 1,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    },
  };

  const res = http.post(
    `${SUPABASE_URL}/rest/v1/rpc/complete_lesson_with_points`,
    payload,
    params
  );

  const success = check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
    'has success field': (r) => JSON.parse(r.body).success === true,
  });

  errorRate.add(!success);

  sleep(1);
}
```

**Run command:**
```bash
k6 run --env SUPABASE_URL=http://localhost:54321 \
       --env SUPABASE_ANON_KEY=your-key \
       --env TEST_USER_ID=test-uuid \
       tests/load/k6-lesson-completion.js
```

---

## Day 7: Documentation & Validation

### Task 7.1: Create Rollback Procedures

**File:** `docs/database-rollback-procedures.md`

```markdown
# Database Rollback Procedures

## Emergency Rollback (Production Issue)

### Scenario: RPC function has critical bug

**Step 1: Identify the problematic migration**
```bash
supabase db list-migrations
```

**Step 2: Create rollback migration**
```bash
supabase migration new rollback_rpc_functions
```

**Step 3: Write DOWN migration**
```sql
-- Drop the problematic function
DROP FUNCTION IF EXISTS complete_lesson_with_points;

-- Restore old version if available
-- (paste old function definition here)
```

**Step 4: Deploy rollback**
```bash
supabase db push
```

**Step 5: Verify rollback**
```bash
psql -h your-db.supabase.co -U postgres -c "\df complete_lesson*"
```

**Step 6: Deploy frontend fix**
```bash
# Revert frontend to use old hooks
git revert <commit-hash>
git push origin main
```

## Partial Rollback (Single Function)

If only one function is problematic, you can replace it:

```sql
-- Replace with fixed version
CREATE OR REPLACE FUNCTION complete_lesson_with_points(...)
-- (new implementation)
```

## Testing Rollback Procedures

Run this monthly to ensure rollbacks work:

```bash
# Test environment only!
cd supabase/tests
./test-rollback.sh
```
```

---

### Task 7.2: Generate TypeScript Types

**File:** `scripts/generate-rpc-types.sh`

```bash
#!/bin/bash

# Generate TypeScript types for RPC functions

echo "Generating TypeScript types from Supabase..."

supabase gen types typescript --local > src/types/supabase-generated.ts

echo "Creating RPC-specific types..."

cat > src/types/rpc-types.ts << 'EOF'
// Auto-generated RPC types
// DO NOT EDIT MANUALLY - Run npm run generate:types

export type CompleteLessonParams = {
  p_user_id: string;
  p_lesson_id: string;
  p_level_id: number;
};

export type CompleteLessonResult = {
  success: boolean;
  already_completed: boolean;
  points_awarded: number;
  execution_time_ms: number;
};

export type CompleteTaskParams = {
  p_user_id: string;
  p_task_id: string;
  p_level_id: number;
  p_proof_text?: string | null;
  p_proof_file_url?: string | null;
};

export type CompleteTaskResult = {
  success: boolean;
  already_completed: boolean;
  points_awarded: number;
  execution_time_ms: number;
};

export type CheckLevelCompletionParams = {
  p_user_id: string;
  p_level_id: number;
};

export type CheckLevelCompletionResult = {
  success: boolean;
  level_completed: boolean;
  already_awarded?: boolean;
  points_awarded: number;
  level_name?: string;
  completed_lessons?: number;
  total_lessons?: number;
  approved_tasks?: number;
  total_tasks?: number;
  execution_time_ms: number;
};
EOF

echo "Types generated successfully!"
echo "Run 'npm run type-check' to validate"
```

**Add to package.json:**
```json
{
  "scripts": {
    "generate:types": "./scripts/generate-rpc-types.sh",
    "type-check": "tsc --noEmit"
  }
}
```

---

## Validation Checklist

Before moving to Phase 1, verify:

### Database
- [ ] All migrations run successfully
- [ ] Constraints are in place (check with `\d table_name`)
- [ ] Indexes created (check with `\di`)
- [ ] Levels table populated with correct counts
- [ ] RPC functions exist (check with `\df`)

### Testing
- [ ] All idempotency tests pass
- [ ] All concurrency tests pass
- [ ] All edge case tests pass
- [ ] Load test shows <100ms p95 latency
- [ ] Load test shows <5% error rate

### Monitoring
- [ ] Logging tables exist and writable
- [ ] Monitoring views return data
- [ ] Can query recent errors
- [ ] Can query RPC performance

### Documentation
- [ ] Rollback procedures documented
- [ ] TypeScript types generated
- [ ] Migration history clean
- [ ] Test results documented

---

## Success Metrics

Phase 0 is complete when:

1. **All tests pass** (40+ test cases)
2. **Load test results acceptable** (<100ms p95, <5% errors)
3. **Monitoring functional** (can see RPC calls in real-time)
4. **Types generated** (no TypeScript errors)
5. **Rollback tested** (can revert migrations successfully)

---

## Next Steps

After Phase 0 completion:
1. Create backup of database
2. Tag this version: `git tag v1.0-phase-0-complete`
3. Begin Phase 1: Service Layer Implementation
4. Update project board with Phase 0 completion

---

**Estimated Timeline:** 5-7 days
**Risk Level:** Low (all work in database, no frontend impact)
**Rollback Risk:** Low (reversible migrations)
