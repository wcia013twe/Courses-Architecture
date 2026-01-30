# Sidebar Tutorial System - Design Document

**Date:** 2026-01-28
**Status:** Implementation Ready

## Overview

An interactive, skippable tutorial system that guides new users through the platform's sidebar navigation with component highlighting, background shadowing, and contextual tooltips.

## Requirements

### Trigger Points
1. **Automatic (First Login)**: After onboarding completion, auto-start tutorial on `/dashboard` after 800ms delay
2. **Manual**: "Retake Platform Tour" button in Settings page

### Persistence
- Store completion state in `localStorage` (`tutorial_completed: 'true'`)
- Device-specific (no Supabase sync)
- Manually retriggerable by clearing localStorage flag

### User Interaction
- Users can advance by clicking highlighted element OR "Next" button in tooltip
- Clicking outside/background shows confirmation dialog to exit tutorial
- "Skip Tour" button available on every step

### Visual Style
- **Spotlight style**: Dark overlay with backdrop-blur
- Highlighted component with glowing gold border
- Tooltip with arrow pointing to element
- Smooth transitions between steps

### Content Tone
- Conversational and welcoming
- Educational without being condescending
- Aligned with THH brand (no gamification language)

## Tutorial Flow (8 Steps)

### Step 1: Welcome
- **Target**: Logo area
- **Content**: "Welcome to the Transitional Housing Maximized platform! Let's take a quick tour of your navigation. Click Next or any highlighted area to continue."
- **Tooltip Position**: Below logo, centered

### Step 2: Dashboard
- **Target**: Dashboard nav item (`data-tutorial-id="nav-dashboard"`)
- **Content**: "Your Dashboard is home base - see your progress, recent activity, and what to tackle next. This is where you'll start each session."
- **Tooltip Position**: Right of item

### Step 3: Journey Map
- **Target**: Journey Map nav item (`data-tutorial-id="nav-journey"`)
- **Content**: "The Journey Map shows your path through all 9 levels. Track completed lessons, see what's unlocked, and plan your next steps."
- **Tooltip Position**: Right of item

### Step 4: Journal
- **Target**: My Journal nav item (`data-tutorial-id="nav-journal"`)
- **Content**: "Your Journal is where you'll reflect on lessons and complete execution tasks. Keep track of your thoughts and submissions here."
- **Tooltip Position**: Right of item

### Step 5: Resources (Collapsed)
- **Target**: Resources button (`data-tutorial-id="nav-resources"`)
- **Content**: "Click Resources to access the Skool Community, podcasts, certifications, and more. Let's expand it now."
- **Tooltip Position**: Right of item
- **Special**: Requires interaction - user must click to expand

### Step 6: Resources (Expanded)
- **Target**: Resources dropdown section (`data-tutorial-id="nav-resources-expanded"`)
- **Content**: "Here you'll find community links, learning resources, and ways to connect with other cohort members. External links open in new tabs."
- **Tooltip Position**: Right of section

### Step 7: Settings & Help
- **Target**: Settings + Help buttons in footer (`data-tutorial-id="nav-footer"`)
- **Content**: "Settings lets you manage your profile and preferences. Help & Support connects you with the team if you need assistance."
- **Tooltip Position**: Above highlighted area

### Step 8: Complete
- **Target**: None (full overlay)
- **Content**: "You're all set! Start your journey from the Dashboard or explore the Journey Map to see your path ahead."
- **Tooltip Position**: Centered modal
- **CTA**: "Start Learning" button (closes tutorial, marks complete)

## Architecture

### Component Structure

```
src/components/tutorial/
├── TutorialOverlay.tsx      # Main overlay with spotlight effect
├── TutorialTooltip.tsx      # Tooltip with Next/Skip buttons
├── TutorialProgress.tsx     # Progress indicator (1/8, 2/8...)
├── tutorialSteps.ts         # Step definitions and config
└── index.ts                 # Barrel export
```

### Hook Structure

```
src/hooks/
└── useTutorial.ts           # State management & localStorage
```

### Type Definitions

```typescript
// src/types/tutorial.ts

export interface TutorialStep {
  id: string;
  targetId: string; // data-tutorial-id value, or null for centered steps
  title: string;
  description: string;
  tooltipPosition: 'top' | 'right' | 'bottom' | 'left' | 'center';
  requiresInteraction?: boolean; // Step waits for user to click target
  highlightPadding?: number; // Extra padding around highlighted element
  ctaText?: string; // Custom button text (default: "Next")
}

export interface TutorialState {
  isActive: boolean;
  currentStep: number;
  isCompleted: boolean;
}
```

### Data Flow

```
useTutorial Hook
  ├── State: currentStep, isActive, isCompleted
  ├── Actions: startTutorial(), nextStep(), prevStep(), skipTutorial(), completeTutorial()
  ├── Effects: Load from localStorage on mount
  └── Storage: localStorage.setItem('tutorial_completed', 'true')

TutorialOverlay Component
  ├── Receives: currentStep, totalSteps, onNext, onSkip, onClose
  ├── Calculates: Target element position via getBoundingClientRect()
  ├── Renders: Backdrop + spotlight + tooltip + progress
  └── Handles: Click outside → confirmation dialog

TutorialTooltip Component
  ├── Receives: step, onNext, onSkip, showProgress
  ├── Positions: Smart placement based on viewport space
  └── Renders: Card with arrow, content, action buttons
```

## Technical Implementation

### Spotlight Effect

**Approach**: Dual-div overlay with calculated cutout

```tsx
// Dark backdrop
<div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100]" />

// Highlighted area (positioned absolutely)
<div
  className="absolute border-4 border-gold/50 rounded-lg shadow-[0_0_30px_rgba(217,183,109,0.6)]"
  style={{
    top: rect.top - padding,
    left: rect.left - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
  }}
/>
```

**Alternative**: Single div with `clip-path` for cutout (more performant but less flexible)

### Element Targeting

Add `data-tutorial-id` attributes to sidebar elements:

```tsx
// In Sidebar.tsx
<Link
  data-tutorial-id="nav-dashboard"
  to="/dashboard"
  ...
>
  Dashboard
</Link>

<button
  data-tutorial-id="nav-resources"
  onClick={() => setMoreExpanded(!moreExpanded)}
  ...
>
  Resources
</button>
```

Query elements: `document.querySelector('[data-tutorial-id="nav-dashboard"]')`

### Positioning Logic

```typescript
function calculateTooltipPosition(
  targetRect: DOMRect,
  tooltipPosition: TutorialStep['tooltipPosition']
): { top: number; left: number } {
  const padding = 16;

  switch (tooltipPosition) {
    case 'right':
      return {
        top: targetRect.top,
        left: targetRect.right + padding,
      };
    case 'bottom':
      return {
        top: targetRect.bottom + padding,
        left: targetRect.left,
      };
    // ... other positions
  }
}
```

### localStorage Keys

```typescript
const TUTORIAL_KEYS = {
  COMPLETED: 'thh_tutorial_completed',
  LAST_STEP: 'thh_tutorial_last_step', // Optional: resume support
};
```

### Click Detection

```tsx
// Overlay intercepts all clicks
<div onClick={handleBackdropClick}>
  {/* Highlighted element gets click-through */}
  <div
    className="pointer-events-auto"
    onClick={handleElementClick}
  >
    {/* Target element */}
  </div>
</div>
```

## Integration Points

### 1. Dashboard Auto-Trigger

In `DashboardLayout.tsx` or `App.tsx`:

```tsx
const { isActive, startTutorial, isCompleted } = useTutorial();

useEffect(() => {
  // Check if user just completed onboarding
  const isFirstLogin = !isCompleted && location.pathname === '/dashboard';

  if (isFirstLogin) {
    // Delay to let page settle
    setTimeout(() => startTutorial(), 800);
  }
}, []);

return (
  <>
    {isActive && <TutorialOverlay />}
    {/* ... rest of layout */}
  </>
);
```

### 2. Settings Page Trigger

In `Settings.tsx`:

```tsx
const { startTutorial } = useTutorial();

const handleRetakeTour = () => {
  localStorage.removeItem('thh_tutorial_completed');
  startTutorial();
};

return (
  <Button onClick={handleRetakeTour}>
    Retake Platform Tour
  </Button>
);
```

### 3. Sidebar Data Attributes

Modify `Sidebar.tsx` to add `data-tutorial-id` to key elements (see Element Targeting section above).

## Styling

### Theme Integration

Use existing Tailwind theme:
- Gold accent: `border-gold`, `text-gold`
- Dark overlay: `bg-black/70`
- Backdrop blur: `backdrop-blur-sm`
- Sidebar colors: `bg-sidebar`, `text-sidebar-foreground`

### Animations

```css
/* Tutorial transitions */
.tutorial-enter {
  opacity: 0;
  transform: scale(0.95);
}

.tutorial-enter-active {
  opacity: 1;
  transform: scale(1);
  transition: all 300ms ease-out;
}

/* Spotlight pulse (optional) */
@keyframes spotlight-pulse {
  0%, 100% { box-shadow: 0 0 30px rgba(217, 183, 109, 0.6); }
  50% { box-shadow: 0 0 40px rgba(217, 183, 109, 0.8); }
}
```

### Mobile Responsiveness

- On mobile (< 768px), tooltip positions default to `bottom` or `center`
- Reduce highlight padding on small screens
- Ensure tutorial doesn't interfere with mobile sidebar behavior

## Testing Plan

### Manual Testing
1. Fresh user flow: Clear localStorage, complete onboarding, verify auto-start
2. Click through all 8 steps, verify highlighting and tooltips
3. Test "Skip Tour" confirmation dialog
4. Test clicking outside (backdrop click)
5. Test clicking highlighted elements to advance
6. Verify Resources expansion behavior (Step 5)
7. Test "Retake Tour" from Settings
8. Mobile responsive testing (iOS Safari, Android Chrome)

### Edge Cases
- Tutorial + sidebar already open on mobile
- Tutorial + navigation to different page mid-flow
- Tutorial + admin view toggle
- Multiple tabs (localStorage sync)
- Browser back button during tutorial

## Implementation Task Breakdown

### Agent 1: Core Tutorial System
- [ ] Create `src/types/tutorial.ts` with interfaces
- [ ] Create `src/hooks/useTutorial.ts` with state management
- [ ] Create `src/components/tutorial/tutorialSteps.ts` with step definitions
- [ ] Implement localStorage persistence logic
- [ ] Add unit tests for hook logic

### Agent 2: Visual Components
- [ ] Create `src/components/tutorial/TutorialOverlay.tsx`
- [ ] Create `src/components/tutorial/TutorialTooltip.tsx`
- [ ] Create `src/components/tutorial/TutorialProgress.tsx`
- [ ] Create confirmation dialog component for skip/exit
- [ ] Add barrel export `src/components/tutorial/index.ts`

### Agent 3: Integration & Triggers
- [ ] Add `data-tutorial-id` attributes to `Sidebar.tsx`
- [ ] Integrate tutorial into `DashboardLayout.tsx` for auto-trigger
- [ ] Add "Retake Tour" button to Settings page
- [ ] Handle first-login detection logic
- [ ] Test navigation during active tutorial

### Agent 4: Styling & Polish
- [ ] Create tutorial-specific Tailwind classes
- [ ] Implement spotlight glow animation
- [ ] Add transitions between steps
- [ ] Ensure z-index layering works with modals
- [ ] Mobile responsiveness testing and fixes

## Success Criteria

- [ ] Tutorial auto-starts on first login to dashboard
- [ ] All 8 steps highlight correct elements
- [ ] Tooltips position correctly and adapt to viewport
- [ ] Users can advance by clicking Next OR highlighted element
- [ ] Clicking outside shows exit confirmation
- [ ] Tutorial state persists in localStorage
- [ ] "Retake Tour" button works from Settings
- [ ] Mobile experience is smooth (no layout breaks)
- [ ] Tutorial doesn't interfere with normal navigation
- [ ] Resources expansion step requires interaction before advancing

## Future Enhancements (Out of Scope)

- Keyboard navigation (arrow keys, Escape to skip)
- Resume tutorial from last step
- Per-section tutorials (e.g., "Journey Map Tour")
- Tutorial analytics tracking (Supabase events)
- A/B testing different tutorial flows
- Video tooltips instead of text
- Multi-language support
