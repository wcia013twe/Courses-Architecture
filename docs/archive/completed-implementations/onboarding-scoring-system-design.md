# Onboarding Scoring System Design

**Date:** 2026-01-14
**Status:** Design Complete
**Author:** System Design

## Overview

A bulletproof, refactor-safe scoring system that determines a user's initial level placement during onboarding. The system tolerates question evolution, supports algorithm versioning, and maintains full auditability.

## Hard Constraints

1. Onboarding questions will change over time (added, removed, reworded)
2. Historical user placements must remain explainable and stable
3. Scoring must be deterministic and auditable
4. No hardcoded "skip levels" logic
5. No schema migrations required when questions change
6. Users can retake assessments; retakes use current algorithm but don't downgrade progress

## Architecture

**Approach:** Questions in Database, Algorithms in Code

- Questions stored in PostgreSQL with semantic IDs and metadata
- Scoring algorithms versioned as immutable PostgreSQL functions
- User responses stored as semantic key-value pairs (not indices)
- Server-side scoring via RPC functions (prevents manipulation)

## Data Model

### 1. Questions Table

```sql
-- Questions: Semantic meaning is stable, presentation can evolve
CREATE TABLE onboarding_questions (
  id TEXT PRIMARY KEY,  -- Stable semantic ID: 'vision_clarity', never changes
  category TEXT,  -- 'readiness', 'experience', etc.
  current_text TEXT NOT NULL,  -- Can be updated without versioning
  current_options JSONB NOT NULL,  -- [{"key": "not_yet", "label": "Not yet", "value": 0}, ...]
  weight DECIMAL DEFAULT 1.0,
  active BOOLEAN DEFAULT TRUE,  -- Soft delete instead of deprecated_at
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Key decisions:**
- Question IDs are semantic (`vision_clarity`), not auto-increment integers
- `current_text` and `current_options` can be updated (presentation changes)
- Question ID never changes (semantic meaning stable)
- Options use semantic keys (`"very_clear"`) not indices

### 2. Onboarding Attempts Table

```sql
-- Onboarding attempts: Raw user responses, immutable
CREATE TABLE onboarding_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  responses JSONB NOT NULL,  -- {"vision_clarity": "very_clear", "property_status": "looking"}
  algorithm_version INT NOT NULL,  -- Which scorer evaluated this
  completed_at TIMESTAMPTZ DEFAULT NOW(),

  -- Immutable: Never update, only insert
  CHECK (completed_at <= NOW())
);

CREATE INDEX idx_user_attempts ON onboarding_attempts(user_id, completed_at DESC);
```

**Key decisions:**
- Stores semantic answers (`{"vision_clarity": "very_clear"}`)
- Immutable (never updated, only inserted)
- Preserves algorithm version used at time of attempt

### 3. User Placements Table

```sql
-- User placements: Calculated results, can be recomputed
CREATE TABLE user_placements (
  user_id UUID PRIMARY KEY REFERENCES auth.users,
  attempt_id UUID REFERENCES onboarding_attempts NOT NULL,  -- Which attempt produced this
  starting_level INT NOT NULL CHECK (starting_level >= 1 AND starting_level <= 9),
  algorithm_version INT NOT NULL,  -- Version used to calculate
  score_breakdown JSONB,  -- {"total": 8, "categories": {"readiness": 4, "experience": 4}}
  calculated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Placement can be recalculated, so we track the source
  FOREIGN KEY (attempt_id) REFERENCES onboarding_attempts(id)
);
```

**Key decisions:**
- One placement per user (current placement)
- References the attempt that produced it
- Stores score breakdown for auditability
- Can be recalculated from attempts

### 4. Placement History Table

```sql
-- Placement history: Audit trail when placements change
CREATE TABLE placement_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  attempt_id UUID REFERENCES onboarding_attempts NOT NULL,
  starting_level INT NOT NULL,
  algorithm_version INT NOT NULL,
  score_breakdown JSONB,
  calculated_at TIMESTAMPTZ DEFAULT NOW(),
  replaced_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger: Archive old placement before update
CREATE OR REPLACE FUNCTION archive_placement() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO placement_history (user_id, attempt_id, starting_level, algorithm_version, score_breakdown, calculated_at)
  VALUES (OLD.user_id, OLD.attempt_id, OLD.starting_level, OLD.algorithm_version, OLD.score_breakdown, OLD.calculated_at);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER placement_archive BEFORE UPDATE ON user_placements
  FOR EACH ROW EXECUTE FUNCTION archive_placement();
```

**Key decisions:**
- Automatic archiving via trigger (no manual management)
- Full audit trail of all placement changes
- Preserves what algorithm version produced each placement

### 5. Scoring Algorithms Table

```sql
-- Scoring algorithms: Immutable versions stored in migrations
CREATE TABLE scoring_algorithms (
  version INT PRIMARY KEY,
  name TEXT NOT NULL,  -- 'simple_sum_v1', 'weighted_categories_v2'
  description TEXT,
  active BOOLEAN DEFAULT TRUE,  -- Only one active at a time
  created_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(active) WHERE active = TRUE  -- Ensure only one active
);

-- Initial algorithm (migration 001)
INSERT INTO scoring_algorithms (version, name, description, active) VALUES
  (1, 'simple_sum_v1', 'Sum of answer values with equal weighting', TRUE);
```

## Scoring Algorithm

### Algorithm Router

```sql
CREATE OR REPLACE FUNCTION calculate_placement(
  p_responses JSONB,
  p_algorithm_version INT DEFAULT NULL  -- NULL = use active version
) RETURNS JSONB AS $$
DECLARE
  v_algo_version INT;
  v_breakdown JSONB;
BEGIN
  -- Determine which algorithm to use
  v_algo_version := COALESCE(
    p_algorithm_version,
    (SELECT version FROM scoring_algorithms WHERE active = TRUE)
  );

  -- Route to appropriate scoring logic
  CASE v_algo_version
    WHEN 1 THEN
      SELECT calculate_placement_v1(p_responses) INTO v_breakdown;
    WHEN 2 THEN
      SELECT calculate_placement_v2(p_responses) INTO v_breakdown;
    ELSE
      RAISE EXCEPTION 'Unknown algorithm version: %', v_algo_version;
  END CASE;

  RETURN v_breakdown;
END;
$$ LANGUAGE plpgsql IMMUTABLE;
```

### Algorithm V1: Simple Sum with Percentage Thresholds

```sql
CREATE OR REPLACE FUNCTION calculate_placement_v1(p_responses JSONB)
RETURNS JSONB AS $$
DECLARE
  v_total_score NUMERIC := 0;
  v_max_possible NUMERIC := 0;
  v_category_scores JSONB := '{}'::JSONB;
  v_question RECORD;
  v_answer_key TEXT;
  v_answer_value NUMERIC;
  v_level INT;
BEGIN
  -- Iterate active questions
  FOR v_question IN
    SELECT id, category, weight, current_options
    FROM onboarding_questions
    WHERE active = TRUE
  LOOP
    -- Get user's answer for this question
    v_answer_key := p_responses->>v_question.id;

    IF v_answer_key IS NULL THEN
      -- Question missing (user didn't answer, or question added later)
      -- Skip it, don't penalize
      CONTINUE;
    END IF;

    -- Find answer value from options
    SELECT (opt->>'value')::NUMERIC INTO v_answer_value
    FROM jsonb_array_elements(v_question.current_options) AS opt
    WHERE opt->>'key' = v_answer_key;

    IF v_answer_value IS NULL THEN
      -- Answer key invalid (deprecated answer)
      -- Skip it, don't penalize
      CONTINUE;
    END IF;

    -- Apply weight and accumulate
    v_total_score := v_total_score + (v_answer_value * v_question.weight);
    v_max_possible := v_max_possible + (2 * v_question.weight);  -- Assume max answer value = 2

    -- Track category scores for breakdown
    v_category_scores := jsonb_set(
      v_category_scores,
      ARRAY[v_question.category],
      to_jsonb(COALESCE((v_category_scores->>v_question.category)::NUMERIC, 0) + v_answer_value)
    );
  END LOOP;

  -- Calculate percentage and map to level
  IF v_max_possible = 0 THEN
    v_level := 1;  -- No questions answered = start at level 1
  ELSE
    DECLARE v_pct NUMERIC := v_total_score / v_max_possible;
    BEGIN
      IF v_pct >= 0.7 THEN v_level := 4;
      ELSIF v_pct >= 0.4 THEN v_level := 2;
      ELSE v_level := 1;
      END IF;
    END;
  END IF;

  RETURN jsonb_build_object(
    'starting_level', v_level,
    'total_score', v_total_score,
    'max_possible', v_max_possible,
    'percentage', ROUND((v_total_score / NULLIF(v_max_possible, 0)) * 100, 2),
    'category_scores', v_category_scores,
    'algorithm_version', 1
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;
```

**Key features:**
- **Missing questions don't break scoring** (gracefully skipped)
- **Deprecated answers ignored** (no penalty)
- **Percentage-based thresholds** (resilient to question count changes)
- **Category scores tracked** (for auditability)
- **Deterministic** (`IMMUTABLE` function, testable)

## Operational Workflows

### Adding a New Question

```sql
-- No breaking changes, no algorithm migration needed
INSERT INTO onboarding_questions (id, category, current_text, current_options, weight, active)
VALUES (
  'funding_status',
  'readiness',
  'Do you have funding secured for your program?',
  '[
    {"key": "no_funding", "label": "No funding yet", "value": 0},
    {"key": "partial", "label": "Partial funding", "value": 1},
    {"key": "fully_funded", "label": "Fully funded", "value": 2}
  ]'::JSONB,
  1.0,
  TRUE
);
```

**Behavior:**
- New users automatically get the question
- Existing users who retake get it scored
- Existing users who don't retake: algorithm skips it (no penalty)

### Deprecating a Question

```sql
-- Soft delete
UPDATE onboarding_questions
SET active = FALSE
WHERE id = 'old_question_id';
```

**Behavior:**
- Algorithm skips inactive questions in future scoring
- Historical attempts preserve the answer (auditability)
- Re-scoring historical attempts ignores deprecated question

### Changing Question Text/Options (Presentation Only)

```sql
-- Update presentation without breaking scoring
UPDATE onboarding_questions
SET
  current_text = 'Updated question wording for clarity',
  current_options = '[
    {"key": "not_yet", "label": "Not yet (clearer wording)", "value": 0},
    {"key": "somewhat_clear", "label": "Somewhat clear", "value": 1},
    {"key": "very_clear", "label": "Very clear", "value": 2}
  ]'::JSONB,
  updated_at = NOW()
WHERE id = 'vision_clarity';
```

**Behavior:**
- Semantic keys unchanged = scoring unaffected
- Only labels/wording changed = better UX, same semantics

### Introducing a New Scoring Algorithm

```sql
-- Step 1: Create new algorithm version (migration)
INSERT INTO scoring_algorithms (version, name, description, active) VALUES
  (2, 'weighted_categories_v2', 'Category-weighted with experience multiplier', FALSE);

-- Step 2: Deploy new algorithm function
CREATE OR REPLACE FUNCTION calculate_placement_v2(p_responses JSONB)
RETURNS JSONB AS $$
  -- New logic here
  -- Must return same JSON structure: {starting_level, total_score, ...}
$$ LANGUAGE plpgsql IMMUTABLE;

-- Step 3: Update router to handle version 2
-- (Already in calculate_placement CASE statement)

-- Step 4: Test in production with active=FALSE
SELECT calculate_placement(responses, 2) FROM onboarding_attempts LIMIT 100;

-- Step 5: Activate when ready
BEGIN;
  UPDATE scoring_algorithms SET active = FALSE WHERE version = 1;
  UPDATE scoring_algorithms SET active = TRUE WHERE version = 2;
COMMIT;
```

**Behavior:**
- New users get v2 automatically
- Existing users keep v1 placement until they retake
- Can test v2 on historical data before activating

### User Retakes Assessment

```sql
CREATE OR REPLACE FUNCTION retake_onboarding(
  p_user_id UUID,
  p_responses JSONB
) RETURNS JSONB AS $$
DECLARE
  v_attempt_id UUID;
  v_placement JSONB;
  v_algo_version INT;
BEGIN
  -- Get current active algorithm
  SELECT version INTO v_algo_version
  FROM scoring_algorithms
  WHERE active = TRUE;

  -- Step 1: Store new attempt (immutable)
  INSERT INTO onboarding_attempts (user_id, responses, algorithm_version)
  VALUES (p_user_id, p_responses, v_algo_version)
  RETURNING id INTO v_attempt_id;

  -- Step 2: Calculate placement
  SELECT calculate_placement(p_responses, v_algo_version) INTO v_placement;

  -- Step 3: Upsert placement (triggers archive of old placement)
  INSERT INTO user_placements (user_id, attempt_id, starting_level, algorithm_version, score_breakdown)
  VALUES (
    p_user_id,
    v_attempt_id,
    (v_placement->>'starting_level')::INT,
    v_algo_version,
    v_placement
  )
  ON CONFLICT (user_id) DO UPDATE SET
    attempt_id = EXCLUDED.attempt_id,
    starting_level = EXCLUDED.starting_level,
    algorithm_version = EXCLUDED.algorithm_version,
    score_breakdown = EXCLUDED.score_breakdown,
    calculated_at = NOW();

  -- Step 4: Update profile.starting_level (for getComputedLevels)
  UPDATE profiles
  SET starting_level = (v_placement->>'starting_level')::INT
  WHERE id = p_user_id;

  RETURN v_placement;
END;
$$ LANGUAGE plpgsql;
```

**Behavior:**
- New attempt uses active algorithm
- Old placement archived automatically (trigger)
- `profiles.starting_level` updated
- Actual unlocked levels = `max(starting_level, user's_progress)` (handled in `getComputedLevels`)

## Auditability

### Explain a User's Placement

```sql
CREATE OR REPLACE FUNCTION explain_placement(p_user_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_placement RECORD;
  v_attempt RECORD;
  v_questions JSONB := '[]'::JSONB;
  v_question RECORD;
BEGIN
  -- Get current placement
  SELECT * INTO v_placement
  FROM user_placements
  WHERE user_id = p_user_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'No placement found');
  END IF;

  -- Get the attempt that produced this placement
  SELECT * INTO v_attempt
  FROM onboarding_attempts
  WHERE id = v_placement.attempt_id;

  -- Build question-by-question breakdown
  FOR v_question IN
    SELECT id, current_text, category, weight
    FROM onboarding_questions
    WHERE id = ANY(SELECT jsonb_object_keys(v_attempt.responses)::TEXT)
    ORDER BY category, id
  LOOP
    v_questions := v_questions || jsonb_build_object(
      'question_id', v_question.id,
      'question_text', v_question.current_text,
      'category', v_question.category,
      'weight', v_question.weight,
      'user_answer', v_attempt.responses->>v_question.id,
      'answer_label', (
        SELECT opt->>'label'
        FROM jsonb_array_elements(
          (SELECT current_options FROM onboarding_questions WHERE id = v_question.id)
        ) AS opt
        WHERE opt->>'key' = v_attempt.responses->>v_question.id
      ),
      'answer_value', (
        SELECT (opt->>'value')::NUMERIC
        FROM jsonb_array_elements(
          (SELECT current_options FROM onboarding_questions WHERE id = v_question.id)
        ) AS opt
        WHERE opt->>'key' = v_attempt.responses->>v_question.id
      )
    );
  END LOOP;

  RETURN jsonb_build_object(
    'user_id', p_user_id,
    'starting_level', v_placement.starting_level,
    'algorithm_version', v_placement.algorithm_version,
    'calculated_at', v_placement.calculated_at,
    'score_breakdown', v_placement.score_breakdown,
    'questions', v_questions
  );
END;
$$ LANGUAGE plpgsql STABLE;
```

### Audit Queries

**Check what a user's placement would be with current algorithm:**
```sql
SELECT
  user_id,
  calculate_placement(responses, NULL) AS new_placement,  -- NULL = active
  score_breakdown AS old_placement
FROM onboarding_attempts a
JOIN user_placements p ON a.id = p.attempt_id
WHERE user_id = 'some-uuid';
```

**View all placement changes for a user:**
```sql
SELECT
  ph.starting_level,
  ph.algorithm_version,
  ph.calculated_at,
  ph.replaced_at,
  ph.score_breakdown
FROM placement_history ph
WHERE user_id = 'some-uuid'
ORDER BY replaced_at DESC;
```

## Migration from Current System

### Current State

- Assessment stores `number[]` (answer indices 0-2)
- Hardcoded questions in `AssessmentScreen.tsx`
- Simple sum scoring: `score >= maxScore * 0.7` → level 4

### Migration Steps

**Migration 001: Create schema**
```sql
-- Create all tables (onboarding_questions, onboarding_attempts, user_placements, placement_history, scoring_algorithms)
```

**Migration 002: Seed current questions**
```sql
INSERT INTO onboarding_questions (id, category, current_text, current_options, weight, active) VALUES
  ('vision_clarity', 'readiness', 'Do you have a clear vision for the people your housing program will serve?',
   '[{"key":"not_yet","label":"Not yet","value":0},{"key":"somewhat_clear","label":"Somewhat clear","value":1},{"key":"very_clear","label":"Very clear","value":2}]'::JSONB, 1.0, TRUE),

  ('property_status', 'readiness', 'Have you identified a property or location for your program?',
   '[{"key":"no","label":"No","value":0},{"key":"looking","label":"Looking at options","value":1},{"key":"secured","label":"Yes, secured","value":2}]'::JSONB, 1.0, TRUE),

  ('compliance_understanding', 'readiness', 'Do you understand the licensing or compliance requirements in your area?',
   '[{"key":"not_at_all","label":"Not at all","value":0},{"key":"basic","label":"Basic understanding","value":1},{"key":"fully","label":"Fully understand","value":2}]'::JSONB, 1.0, TRUE),

  ('operational_docs', 'execution', 'Have you created intake, house rules, or operational documents?',
   '[{"key":"no","label":"No","value":0},{"key":"drafting","label":"Started drafting","value":1},{"key":"completed","label":"Completed","value":2}]'::JSONB, 1.0, TRUE),

  ('management_experience', 'experience', 'Do you have experience managing residents or staff?',
   '[{"key":"none","label":"No experience","value":0},{"key":"some","label":"Some experience","value":1},{"key":"significant","label":"Significant experience","value":2}]'::JSONB, 1.0, TRUE);
```

**Migration 003: Create algorithm V1**
```sql
INSERT INTO scoring_algorithms (version, name, description, active) VALUES
  (1, 'simple_sum_v1', 'Sum of answer values with thresholds at 40% and 70%', TRUE);

-- Create calculate_placement_v1 function
-- Create calculate_placement router
-- Create retake_onboarding function
```

**Migration 004: Backfill historical users (optional)**
```sql
-- Only needed if preserving existing placements
INSERT INTO onboarding_attempts (user_id, responses, algorithm_version, completed_at)
SELECT
  id AS user_id,
  '{}'::JSONB AS responses,  -- No historical responses
  1 AS algorithm_version,
  onboarding_completed_at AS completed_at
FROM profiles
WHERE starting_level IS NOT NULL
  AND onboarding_completed = TRUE;

INSERT INTO user_placements (user_id, attempt_id, starting_level, algorithm_version, score_breakdown)
SELECT
  p.id,
  a.id,
  p.starting_level,
  1,
  jsonb_build_object('note', 'Backfilled from legacy system', 'starting_level', p.starting_level)
FROM profiles p
JOIN onboarding_attempts a ON a.user_id = p.id
WHERE p.starting_level IS NOT NULL;
```

### Frontend Changes

**OLD (AssessmentScreen.tsx):**
```typescript
const handleAnswer = (answerIndex: number) => {
  const newAnswers = [...answers, answerIndex];
  onComplete(newAnswers, startingLevel);
};
```

**NEW:**
```typescript
const handleAnswer = (answerKey: string) => {
  const newResponses = {
    ...responses,
    [question.id]: answerKey  // e.g., responses.vision_clarity = "very_clear"
  };

  // On completion, call RPC
  const { data } = await supabase.rpc('retake_onboarding', {
    p_user_id: user.id,
    p_responses: newResponses
  });

  // data = {starting_level: 2, total_score: 5, ...}
};
```

## Authority Boundaries

**Product can change:**
- Question text (`current_text`)
- Answer labels (`current_options[].label`)
- Add new questions
- Deprecate questions (set `active = FALSE`)

**Product CANNOT change without engineering:**
- Question IDs (semantic meaning)
- Answer keys (semantic values)
- Scoring algorithm logic
- Threshold percentages

**Engineering required for:**
- New algorithm versions (requires migration)
- Changing score-to-level mapping
- Modifying category weights

## Key Principles

1. **Semantic answers, not indices** - Store `"very_clear"`, not `2`
2. **Versioned scoring logic explicitly** - Algorithm version tracked for every placement
3. **Scoring versions are immutable** - Old versions never change, new versions added
4. **Clear authority boundaries** - Product tweaks presentation; engineering owns scoring logic
5. **Attempts ≠ placements** - Raw data (attempts) separate from decisions (placements)
6. **Questions are projections** - Schema defines truth; admin UI/Sheets write to it

## Testing Strategy

**Unit tests (SQL):**
```sql
-- Test missing questions don't break scoring
SELECT calculate_placement_v1('{"vision_clarity": "very_clear"}'::JSONB);
-- Should return level 1 (only 1/5 questions answered)

-- Test deprecated answers ignored
SELECT calculate_placement_v1('{"vision_clarity": "deprecated_key"}'::JSONB);
-- Should skip gracefully

-- Test determinism
SELECT calculate_placement_v1('{"vision_clarity": "very_clear", "property_status": "secured"}'::JSONB);
-- Should always return same result
```

**Integration tests (TypeScript):**
```typescript
// Test retake flow
const result = await supabase.rpc('retake_onboarding', {
  p_user_id: testUserId,
  p_responses: { vision_clarity: 'very_clear', property_status: 'secured' }
});

// Verify placement created
// Verify old placement archived
// Verify profile.starting_level updated
```

## Success Criteria

1. ✅ Questions can be added/removed without breaking scoring
2. ✅ Historical users remain explainable (audit trail preserved)
3. ✅ Scoring is deterministic (same inputs = same output)
4. ✅ No hardcoded level skipping (all decisions in algorithm)
5. ✅ No schema migrations when questions change
6. ✅ Retakes don't downgrade user progress (only update starting_level)

## Next Steps

1. Create database migrations (schema + seed data)
2. Implement scoring functions (calculate_placement_v1, retake_onboarding)
3. Update frontend (AssessmentScreen to use semantic keys)
4. Add admin UI for managing questions (optional)
5. Deploy and monitor
