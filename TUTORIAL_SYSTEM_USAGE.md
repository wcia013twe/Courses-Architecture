# Tutorial System Usage Guide

Quick reference for using the tutorial system created by Agent 1.

## Import the Hook

```typescript
import { useTutorial } from '@/hooks/useTutorial';

function MyComponent() {
  const {
    isActive,        // boolean - Is tutorial currently running?
    currentStep,     // number - Current step index (0-11)
    isCompleted,     // boolean - Has user completed tutorial?
    totalSteps,      // number - Total steps (12)
    startTutorial,   // () => void - Start from beginning
    nextStep,        // () => void - Advance to next step
    prevStep,        // () => void - Go to previous step
    skipTutorial,    // () => void - Skip and mark complete
    completeTutorial // () => void - Complete tutorial
  } = useTutorial();
  
  // Your code here
}
```

## Import Tutorial Steps

```typescript
import { tutorialSteps, getTutorialStep, SCROLL_TARGETS } from '@/components/tutorial';

// Get all steps
const allSteps = tutorialSteps; // Array of 12 steps

// Get specific step
const step5 = getTutorialStep(4); // 0-indexed

// Get scroll configuration
const scrollTargets = SCROLL_TARGETS; // For Step 11
```

## Import Types

```typescript
import { TutorialStep, TutorialState, ActivityType } from '@/types/tutorial';
```

## Example: Auto-Start on First Login

```typescript
// In DashboardLayout.tsx or similar
import { useTutorial } from '@/hooks/useTutorial';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function DashboardLayout() {
  const { isCompleted, startTutorial } = useTutorial();
  const location = useLocation();
  
  useEffect(() => {
    // Check if this is first login after onboarding
    const isFirstLogin = !isCompleted && location.pathname === '/dashboard';
    
    if (isFirstLogin) {
      // Delay to let page settle
      const timer = setTimeout(() => startTutorial(), 800);
      return () => clearTimeout(timer);
    }
  }, [isCompleted, location.pathname, startTutorial]);
  
  return <div>{/* Your layout */}</div>;
}
```

## Example: Retake Tour Button

```typescript
// In Settings.tsx
import { useTutorial } from '@/hooks/useTutorial';
import { Button } from '@/components/ui/button';

function Settings() {
  const { startTutorial } = useTutorial();
  
  const handleRetakeTour = () => {
    // Clear completion flag and restart
    localStorage.removeItem('thh_tutorial_completed');
    startTutorial();
  };
  
  return (
    <Button onClick={handleRetakeTour}>
      Retake Platform Tour
    </Button>
  );
}
```

## Example: Checking Current Step

```typescript
import { useTutorial } from '@/hooks/useTutorial';
import { getTutorialStep } from '@/components/tutorial';

function MyComponent() {
  const { isActive, currentStep } = useTutorial();
  
  if (isActive) {
    const step = getTutorialStep(currentStep);
    console.log(`Current step: ${step?.title}`);
    console.log(`Target element: ${step?.targetId}`);
  }
  
  return <div>...</div>;
}
```

## Data Attributes Required

### Sidebar Elements (Steps 1-8)
Add these to Sidebar.tsx:

```tsx
<div data-tutorial-id="nav-logo">Logo</div>
<Link data-tutorial-id="nav-dashboard" to="/dashboard">Dashboard</Link>
<Link data-tutorial-id="nav-journey" to="/journey">Journey Map</Link>
<Link data-tutorial-id="nav-journal" to="/journal">My Journal</Link>
<button data-tutorial-id="nav-resources" onClick={...}>Resources</button>
<div data-tutorial-id="nav-resources-expanded">Resource links...</div>
<div data-tutorial-id="nav-footer">Settings & Help</div>
```

### Lesson Elements (Steps 11-12)
Add these to Lesson.tsx:

```tsx
<div data-tutorial-scroll="video-section">Videos...</div>
<div data-tutorial-scroll="resources-section">Resources...</div>
<div data-tutorial-scroll="objectives-section">Objectives...</div>
<div data-tutorial-scroll="activities-section">Activities...</div>
```

## Step Configuration Properties

Each step in `tutorialSteps` has:

```typescript
{
  id: string;                    // Unique identifier
  targetId: string | null;       // data-tutorial-id to highlight
  title: string;                 // Tooltip heading
  description: string;           // Tooltip body text
  tooltipPosition: 'top' | 'right' | 'bottom' | 'left' | 'center';
  requiresInteraction?: boolean; // Wait for user to click element
  highlightPadding?: number;     // Extra space around highlight
  ctaText?: string;              // Custom button text
  autoNavigate?: string;         // Auto-navigate to route
  autoScroll?: boolean;          // Enable auto-scroll
  showActivityModal?: boolean;   // Show activity explainer
}
```

## localStorage Key

The tutorial uses: `thh_tutorial_completed`

- Set to `'true'` when completed
- Removed when tutorial restarts
- Device-specific (no Supabase sync)

## Step Flow

```
Step 1: Welcome (nav-logo)
  ↓
Step 2: Dashboard (nav-dashboard)
  ↓
Step 3: Journey Map (nav-journey)
  ↓
Step 4: Journal (nav-journal)
  ↓
Step 5: Resources Collapsed (nav-resources) [requires interaction]
  ↓
Step 6: Resources Expanded (nav-resources-expanded)
  ↓
Step 7: Footer (nav-footer)
  ↓
Step 8: Sidebar Complete [centered modal]
  ↓
Step 9: Auto-navigate to /lesson/1/orientation [auto-advance]
  ↓
Step 10: Lesson Intro (lesson-container)
  ↓
Step 11: Auto-scroll through sections [progressive highlights]
  ↓
Step 12: Activity Types Modal [final step]
```

## Auto-Navigation (Step 9)

Step 9 automatically:
1. Shows "Opening Orientation Lesson..." message
2. Waits 1 second
3. Navigates to `/lesson/1/orientation`
4. Waits 500ms for page to load
5. Auto-advances to Step 10

This is all handled by `useTutorial` hook - no extra code needed!

## Auto-Scroll (Step 11)

Use the `SCROLL_TARGETS` configuration:

```typescript
import { SCROLL_TARGETS } from '@/components/tutorial';

// In TutorialOverlay.tsx
SCROLL_TARGETS.forEach(({ id, duration }) => {
  const element = document.querySelector(`[data-tutorial-scroll="${id}"]`);
  element?.scrollIntoView({ behavior: 'smooth' });
  // Highlight for `duration` ms (or hold if null)
});
```

## Questions?

See the full implementation details in `AGENT1_IMPLEMENTATION_SUMMARY.md`.
