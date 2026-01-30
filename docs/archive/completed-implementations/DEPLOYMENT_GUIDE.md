# Onboarding Scoring System - Deployment Guide

## Overview

This guide covers the deployment of the new onboarding scoring system that replaces the index-based assessment with a semantic, version-controlled scoring system.

## Files Created

### Database Migrations
1. `supabase/migrations/20260114150505_onboarding_scoring_schema.sql` - Creates all tables and RLS policies
2. `supabase/migrations/20260114150604_onboarding_scoring_functions.sql` - Creates scoring functions and RPC endpoints
3. `supabase/migrations/20260114150807_onboarding_scoring_seed.sql` - Seeds initial questions and algorithm

### TypeScript Implementation
1. `src/types/onboarding-scoring.ts` - Type definitions for the new system
2. `src/services/onboardingScoringService.ts` - Service layer for RPC functions
3. `src/components/onboarding/AssessmentScreenV2.tsx` - Updated assessment component
4. `src/components/onboarding/ResultScreenV2.tsx` - Updated results display
5. `src/pages/OnboardingV2.tsx` - Updated onboarding flow

### Testing
1. `test-scoring-functions.sql` - SQL test scripts
2. `src/tests/onboarding-scoring.test.ts` - TypeScript integration tests

## Deployment Steps

### Step 1: Deploy Database Migrations

#### For Local Development
```bash
# Start Docker Desktop first
npx supabase start
npx supabase db push
```

#### For Production
```bash
# Link to your production project
npx supabase link --project-ref YOUR_PROJECT_REF

# Push migrations to production
npx supabase db push --linked
```

### Step 2: Verify Database Setup

Run the SQL test script to verify everything is working:

```bash
# Connect to your database and run:
psql -U postgres -d postgres -f test-scoring-functions.sql
```

Or via Supabase Dashboard:
1. Go to SQL Editor
2. Copy contents of `test-scoring-functions.sql`
3. Run and verify all tests pass

### Step 3: Update Frontend Code

The system is designed for gradual migration:

#### Option A: Complete Switch (Recommended for new deployments)
1. Replace imports in your routing:
   ```typescript
   // Before
   import Onboarding from '@/pages/Onboarding';
   import AssessmentScreen from '@/components/onboarding/AssessmentScreen';

   // After
   import OnboardingV2 from '@/pages/OnboardingV2';
   import AssessmentScreenV2 from '@/components/onboarding/AssessmentScreenV2';
   ```

2. Update your routes:
   ```typescript
   <Route path="/onboarding" element={<OnboardingV2 />} />
   ```

#### Option B: Gradual Migration (For existing users)
1. Keep both systems running temporarily
2. Use feature flag or user cohort to determine which version to show
3. Run migration script to backfill existing users (already in seed migration)

### Step 4: Environment Configuration

No new environment variables needed - uses existing Supabase configuration.

### Step 5: Testing

Run the TypeScript tests:
```bash
npm test src/tests/onboarding-scoring.test.ts
```

### Step 6: Monitor and Verify

After deployment, monitor:

1. **Check questions are loading:**
   ```sql
   SELECT * FROM public.onboarding_questions WHERE active = TRUE;
   ```

2. **Check algorithm is active:**
   ```sql
   SELECT * FROM public.scoring_algorithms WHERE active = TRUE;
   ```

3. **Monitor new attempts:**
   ```sql
   SELECT COUNT(*) FROM public.onboarding_attempts
   WHERE completed_at > NOW() - INTERVAL '1 hour';
   ```

4. **Verify placements are being calculated:**
   ```sql
   SELECT * FROM public.user_placements
   ORDER BY calculated_at DESC LIMIT 10;
   ```

## Key Features of New System

### 1. Semantic Question IDs
- Questions use semantic IDs like `vision_clarity` instead of array indices
- Allows questions to be added/removed without breaking existing data

### 2. Versioned Algorithms
- Scoring algorithms are versioned and immutable
- Can deploy new algorithms without affecting historical data
- Each placement records which algorithm version was used

### 3. Audit Trail
- All attempts are preserved in `onboarding_attempts`
- Placement history tracked in `placement_history`
- Can explain any user's placement with `explain_placement` function

### 4. Graceful Evolution
- Missing questions don't break scoring
- Invalid answers are skipped
- Questions can be updated without migrations

## Migration from Legacy System

The seed migration includes automatic backfilling:
- Existing users with `starting_level` are preserved
- Creates placeholder attempts with empty responses
- Maintains historical data integrity

## Rollback Plan

If issues arise:

1. **Database Rollback:**
   ```sql
   -- Disable new system (keeps data intact)
   UPDATE public.scoring_algorithms SET active = FALSE WHERE version = 1;
   ```

2. **Frontend Rollback:**
   - Revert to original components by switching imports back
   - Data remains in new tables for debugging

3. **Complete Rollback:**
   ```bash
   # Revert migrations (CAUTION: loses data)
   npx supabase db reset
   ```

## API Reference

### RPC Functions

#### `get_onboarding_questions()`
Returns all active questions with their options.

#### `retake_onboarding(p_user_id, p_responses)`
Submits responses and calculates placement.

#### `explain_placement(p_user_id)`
Returns detailed breakdown of user's placement calculation.

### TypeScript Services

```typescript
import {
  getOnboardingQuestions,
  submitOnboardingResponses,
  getPlacementExplanation
} from '@/services/onboardingScoringService';
```

## Troubleshooting

### Common Issues

1. **"No active algorithm" error**
   - Run seed migration to insert algorithm v1

2. **Questions not appearing**
   - Check questions are marked `active = TRUE`
   - Verify RLS policies allow reading

3. **Placement not calculating**
   - Check user is authenticated
   - Verify responses use correct semantic keys

## Future Enhancements

The system is designed to support:

1. **New Algorithm Versions**: Add v2, v3 etc. without breaking v1
2. **A/B Testing**: Run multiple algorithms in parallel
3. **Question Management UI**: Admin interface to add/edit questions
4. **Advanced Analytics**: Track which questions best predict success

## Support

For issues or questions:
1. Check test results in `test-scoring-functions.sql`
2. Review TypeScript tests for usage examples
3. Check RLS policies if getting permission errors

---

Last Updated: 2026-01-14
System Version: 1.0.0