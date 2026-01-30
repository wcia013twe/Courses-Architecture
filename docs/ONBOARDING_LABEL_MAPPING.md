# Onboarding Label Mapping

This document defines the mapping between user-facing labels (presentation layer) and internal database values (data layer) for the onboarding flow.

## Purpose

Internal implementation details (enum keys, IDs, algorithm versions) are kept in the codebase and database but **never** exposed to users in the UI. This separation ensures:
- Clean, professional user experience
- Flexibility to change internal values without UI updates
- Better UX through human-readable, decision-oriented labels

## Mapping Tables

### Operator Status
| Internal Value | User-Facing Label |
|---------------|-------------------|
| `preparing` | "Preparing to launch" |
| `operating` | "Already operating" |

**Location in code:**
- Component: `src/components/onboarding/OperatorStatusScreen.tsx`
- Display mapping: `src/components/SettingsView.tsx:157-160`
- TypeScript types: `src/types/onboarding-scoring.ts`

### Experience Level
| Internal Value | User-Facing Label |
|---------------|-------------------|
| `beginner` | "Just getting started" |
| `some` | "Some experience" |
| `experienced` | "Experienced but want structure" |

**Location in code:**
- Component: `src/components/onboarding/ExperienceScreen.tsx`
- Display mapping: `src/components/SettingsView.tsx:161-165`
- TypeScript types: `src/types/onboarding-scoring.ts`

### Pace Commitment
| Internal Value | User-Facing Label |
|---------------|-------------------|
| `casual` | "Casual" |
| `regular` | "Regular" |
| `intensive` | "Intensive" |

**Location in code:**
- Component: `src/components/onboarding/PaceScreen.tsx`
- Display mapping: `src/components/SettingsView.tsx:166-170`
- TypeScript types: `src/types/onboarding-scoring.ts`

### Notifications
| Internal Value | User-Facing Label |
|---------------|-------------------|
| `true` | "Enable notifications" |
| `false` | "I'll check in manually" |

**Location in code:**
- Component: `src/components/onboarding/NotificationsScreen.tsx`

## Assessment Questions

Assessment questions use a dynamic system:
- **Internal**: Questions have `id`, `key`, `value` fields stored in database
- **User-facing**: Only `label` text is shown to users
- **Mapping location**: `src/components/onboarding/AssessmentScreenV2.tsx` renders `option.label` only

## Implementation Notes

### Where Mapping Happens

1. **Onboarding Screens** (components/onboarding/*)
   - Internal: Each option has an `id` field with the database enum value
   - Display: Each option has `title` and `description` fields for user display
   - The `onChange` handler receives the `id` value for state management

2. **Settings View** (components/SettingsView.tsx)
   - Function: `formatSettingValue(value, type)` handles all mappings
   - Takes internal enum value and type, returns user-friendly label
   - Falls back to simple capitalization for unmapped values

3. **Assessment Screen** (components/onboarding/AssessmentScreenV2.tsx)
   - Questions fetched from database with internal keys/values
   - Only `option.label` is rendered to users
   - Debug display removed (previously showed key/value in development mode)

### What Was Removed

**Before refactor:**
```tsx
// AssessmentScreenV2.tsx - REMOVED
{process.env.NODE_ENV === 'development' && (
  <span className="block text-xs text-muted-foreground mt-1">
    (key: {option.key}, value: {option.value})
  </span>
)}
```

```tsx
// ResultScreenV2.tsx - REMOVED
<p className="text-xs text-muted-foreground">
  Placement calculated using algorithm v{placementResult.algorithm_version}
</p>
```

**After refactor:**
- Clean labels only, no internal metadata visible
- Algorithm version removed from UI (still tracked in database)
- Debug information completely removed from production code

## Backend Contracts

**No changes** were made to:
- Database schemas
- API contracts
- Supabase RPC functions
- TypeScript type definitions
- Analytics tracking
- Data models

Only the presentation layer (React components) was modified.

## Testing Checklist

When making changes to labels:
- [ ] Update component option arrays
- [ ] Update SettingsView mapping function
- [ ] Test reconfigure flow shows correct labels
- [ ] Verify database still receives correct enum values
- [ ] Check no internal values leak to DOM (inspect element)
