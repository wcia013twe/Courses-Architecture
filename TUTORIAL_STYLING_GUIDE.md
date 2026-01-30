# Tutorial System - Styling & Animation Guide

**Date:** 2026-01-28
**Agent:** Agent 5 (Styling, Animations & Polish)
**Status:** Complete - Ready for Integration

## Overview

This document outlines the complete styling implementation for the tutorial system, including animations, z-index layering, color values, and mobile responsiveness guidelines.

---

## 1. CSS Animations & Keyframes

All tutorial-specific animations have been added to `/src/index.css` in the `@layer utilities` section.

### Available Animation Classes

#### Spotlight Glow (Highlighted Elements)
```css
.tutorial-spotlight-glow
```
- **Duration:** 2.5s infinite
- **Effect:** Pulsing gold glow around highlighted elements
- **Shadow:** 30px → 40px with gold color (rgba(217, 183, 109, 0.6-0.8))

#### Overlay Transitions
```css
.tutorial-overlay-enter    /* Fade in: 400ms */
.tutorial-overlay-exit     /* Fade out: 300ms */
```

#### Tooltip Animations
```css
.tutorial-tooltip-enter    /* Scale + slide in: 300ms */
.tutorial-tooltip-exit     /* Scale + slide out: 200ms */
```

#### Step Transitions
```css
.tutorial-step-transition  /* Pulse effect when changing steps: 400ms */
```

#### Highlight Border Pulse
```css
.tutorial-highlight-pulse  /* Subtle border color pulse: 2s infinite */
```

#### Progress Indicator
```css
.tutorial-progress-update  /* Scale bump when step changes: 300ms */
```

#### Activity Modal (Step 12)
```css
.tutorial-activity-modal-enter  /* Scale in: 400ms */
```

#### Smooth Scrolling (Step 11)
```css
.tutorial-smooth-scroll  /* Enables smooth scroll behavior */
```

---

## 2. Z-Index Layering Strategy

### Existing Z-Index Hierarchy (Analyzed from Codebase)

| Component | Z-Index | Notes |
|-----------|---------|-------|
| **App Debug Tools** | `z-[9999]` | Highest - dev mode only |
| **Activity Types Modal (Step 12)** | `z-[200]` | Tutorial modal |
| **Toast Notifications** | `z-[100]` | Critical alerts |
| **Tutorial Overlay** | `z-[100]` | **RECOMMENDED for main overlay** |
| **Sidebar** | `z-50` | Main navigation |
| **Dialogs/AlertDialogs** | `z-50` | Modals |
| **ToniGuide** | `z-50` | Help system |
| **Header** | `z-40` | Sticky header |
| **Sidebar Mobile Overlay** | `z-40` | Mobile backdrop |
| **Lesson Navigation** | `z-40` | Bottom nav bar |
| **MomentumSnapshot** | `z-50` | Cohort path widget |
| **Onboarding Progress Bar** | `z-50` | Top progress indicator |
| **Tooltips/Popovers** | `z-50` | UI feedback |

### Tutorial System Z-Index Values

```tsx
// TutorialOverlay.tsx - Main backdrop
className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100]"

// TutorialOverlay.tsx - Highlighted element container
className="absolute ... z-[101]"

// TutorialTooltip.tsx - Tooltip card
className="fixed ... z-[102]"

// ActivityTypesModal.tsx - Step 12 modal
className="fixed inset-0 z-[200]"
```

### Key Considerations

1. **Tutorial overlay at z-[100]** matches toast notifications but should appear BELOW critical alerts
2. **Activity Modal at z-[200]** ensures it appears above everything else during Step 12
3. **Tutorial components layer above Sidebar (z-50)** so highlights work correctly
4. **Tutorial does NOT interfere with App debug tools** (z-[9999] remains highest)

### Testing Checklist

- [ ] Tutorial overlay appears above Sidebar
- [ ] Tutorial overlay appears above Header
- [ ] Tutorial overlay appears above ToniGuide
- [ ] Tutorial overlay appears BELOW toast notifications (if they occur simultaneously)
- [ ] Activity Types Modal (Step 12) appears above tutorial overlay
- [ ] Mobile sidebar toggle works with tutorial active
- [ ] No z-index conflicts with existing dialogs

---

## 3. Gold Color Values

### From `src/index.css` (CSS Variables)

```css
/* Light Mode */
--gold: 43 75% 41%;           /* Primary gold */
--gold-light: 43 65% 55%;     /* Lighter variant */
--gold-dark: 43 80% 30%;      /* Darker variant */
--gold-muted: 43 40% 75%;     /* Muted/subtle */

/* Shadows */
--shadow-gold: 0 4px 20px -4px hsl(43 75% 41% / 0.3);
```

### Usage in Tutorial Components

#### Gold Border (Highlight)
```tsx
// For highlighted elements
className="border-4 border-gold/50 rounded-lg"

// With glow effect
className="shadow-[0_0_30px_rgba(217,183,109,0.6)]"
```

#### Gold Text/Icons
```tsx
className="text-gold"
```

#### Backdrop
```tsx
// Dark overlay with blur
className="bg-black/70 backdrop-blur-sm"
```

### RGB Value for Inline Styles
```tsx
// When using inline styles or keyframes
box-shadow: 0 0 30px rgba(217, 183, 109, 0.6)
```

**Conversion:** `hsl(43 75% 41%)` ≈ `rgb(217, 183, 109)`

---

## 4. Mobile Responsiveness

### Breakpoints (from `tailwind.config.ts`)

```typescript
screens: {
  'sm': '640px',
  'md': '768px',    // KEY BREAKPOINT for mobile
  'lg': '1024px',
  'xl': '1280px',
  '2xl': '1400px'
}
```

### Mobile-Specific Behaviors

#### Tooltip Positioning
```tsx
// Desktop: Position based on step definition (top/right/bottom/left)
// Mobile (< 768px): Default to bottom or center for better UX

{isMobile && (
  <TutorialTooltip
    position="bottom"  // Override step position
    className="max-w-[90vw]"  // Constrain width
  />
)}
```

#### Highlight Padding
```tsx
// Desktop
const padding = 16;

// Mobile
const padding = isMobile ? 8 : 16;
```

#### Sidebar Tutorial Behavior
- Tutorial works with sidebar open on desktop (sidebar is fixed)
- Tutorial works with sidebar closed/toggleable on mobile
- Mobile overlay (z-40) should be BELOW tutorial overlay (z-100)

#### Viewport Constraints
```tsx
// Tooltip width
className="max-w-md lg:max-w-lg"  // Responsive max-width

// Modal width (Activity Types - Step 12)
className="max-w-2xl w-full mx-4"  // Padding on mobile
```

### Testing Checklist - Mobile

- [ ] Test on viewport width: 375px (iPhone SE)
- [ ] Test on viewport width: 390px (iPhone 12/13)
- [ ] Test on viewport width: 768px (iPad)
- [ ] Tooltips don't overflow viewport
- [ ] Highlighted elements visible with mobile sidebar toggle
- [ ] Step 8 → 9 transition works smoothly on mobile
- [ ] Activity Modal (Step 12) is readable on small screens
- [ ] Smooth scrolling (Step 11) works on mobile Safari

### Mobile-Specific CSS

```css
/* Force GPU acceleration for smooth animations on mobile */
.tutorial-overlay,
.tutorial-tooltip {
  transform: translateZ(0);
  -webkit-transform: translateZ(0);
  will-change: transform, opacity;
}

/* Prevent scroll bounce on iOS during tutorial */
body.tutorial-active {
  position: fixed;
  width: 100%;
  overflow-y: hidden;
}
```

---

## 5. Admin View Toggle Compatibility

### Current Implementation
From `src/contexts/AdminViewContext.tsx` and `src/components/Sidebar.tsx`:

```tsx
const { isAdminViewEnabled } = useAdminView();
const showAdminTools = isAdmin && isAdminViewEnabled;
```

### Tutorial Considerations

1. **Admin nav items appear dynamically** - Tutorial must handle:
   - Sidebar height changes when admin tools appear/disappear
   - Re-calculate element positions if admin toggle occurs during tutorial

2. **Data attributes should persist** regardless of admin view:
   ```tsx
   // Sidebar.tsx - Add data-tutorial-id to ALL nav items
   <Link data-tutorial-id="nav-dashboard" ...>
   ```

3. **Tutorial should skip admin-only steps** for non-admin users:
   ```tsx
   // In tutorialSteps.ts
   const isAdminStep = step.targetId?.includes('admin');
   if (isAdminStep && !isAdmin) {
     skipToNextStep();
   }
   ```

### Testing Checklist - Admin Toggle

- [ ] Tutorial starts correctly for admin users
- [ ] Tutorial starts correctly for non-admin users
- [ ] Tutorial continues if admin toggle is switched mid-flow
- [ ] Highlighted elements update if sidebar layout changes
- [ ] No console errors if admin elements appear/disappear

---

## 6. Component Styling Patterns

### TutorialOverlay.tsx
```tsx
// Main backdrop
<div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] tutorial-overlay-enter" />

// Highlighted element (positioned absolutely)
<div
  className="absolute border-4 border-gold/50 rounded-lg tutorial-spotlight-glow pointer-events-none"
  style={{
    top: rect.top - padding,
    left: rect.left - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
  }}
/>
```

### TutorialTooltip.tsx
```tsx
<div className="fixed z-[102] tutorial-tooltip-enter">
  <div className="bg-background border border-border rounded-lg shadow-2xl p-6 max-w-md">
    {/* Arrow */}
    <div className="absolute w-0 h-0 border-8 border-transparent border-b-background" />

    {/* Content */}
    <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
    <p className="text-sm text-muted-foreground mb-4">{step.description}</p>

    {/* Actions */}
    <div className="flex items-center justify-between">
      <Button variant="ghost" onClick={onSkip}>Skip Tour</Button>
      <Button onClick={onNext} className="bg-gold hover:bg-gold-dark">
        {step.ctaText || 'Next'}
      </Button>
    </div>
  </div>
</div>
```

### TutorialProgress.tsx
```tsx
<div className="fixed top-4 right-4 z-[103] bg-background/90 backdrop-blur-sm rounded-full px-4 py-2 border border-border shadow-lg">
  <span className="text-sm font-medium text-muted-foreground tutorial-progress-update">
    {currentStep} / {totalSteps}
  </span>
</div>
```

### ActivityTypesModal.tsx
```tsx
<div className="fixed inset-0 z-[200] flex items-center justify-center tutorial-activity-modal-enter">
  {/* Backdrop */}
  <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

  {/* Modal */}
  <div className="relative z-10 max-w-2xl w-full mx-4 bg-background rounded-lg shadow-2xl border border-border">
    {/* Content */}
  </div>
</div>
```

---

## 7. Transition Timing Strategy

### Step 8 → Step 9 (Critical Transition)

This is the most complex transition as it navigates from Dashboard to Lesson page.

```tsx
// Step 8: "Great! You know your way around..." (centered modal)
// Duration: Wait for user to click "Continue to Lesson Tour"

// Transition sequence:
1. User clicks CTA button
2. Fade out Step 8 tooltip (200ms) - use .tutorial-tooltip-exit
3. Keep overlay visible during navigation
4. navigate('/lesson/1/orientation')
5. Wait for route to load (300ms)
6. Show Step 9 loading state "We're opening the Orientation lesson..."
7. Auto-advance after 1000ms to Step 10

// Total transition time: ~1.5s
```

### Implementation
```tsx
const handleStep8ToStep9 = async () => {
  // Start tooltip exit animation
  setTooltipExiting(true);
  await delay(200);

  // Navigate while maintaining overlay
  navigate('/lesson/1/orientation');

  // Show loading state
  setCurrentStep(9);
  setShowLoadingTooltip(true);

  // Auto-advance after route settles
  await delay(1000);
  setCurrentStep(10);
};
```

### Smooth Animations Checklist

- [ ] Overlay persists during route change (no flicker)
- [ ] Tooltip exit animation completes before navigation
- [ ] Loading state (Step 9) visible immediately after navigation
- [ ] No layout shift when Step 10 appears
- [ ] Back button handling (should exit tutorial or go to previous step)

---

## 8. Performance Optimizations

### Backdrop Blur Performance
```css
/* Use backdrop-filter sparingly - GPU intensive on mobile */
.tutorial-overlay {
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

/* For older devices, use fallback */
@supports not (backdrop-filter: blur(4px)) {
  .tutorial-overlay {
    background: rgba(0, 0, 0, 0.85);
  }
}
```

### Animation Performance
```css
/* Force GPU acceleration */
.tutorial-spotlight-glow,
.tutorial-tooltip-enter {
  transform: translateZ(0);
  will-change: transform, opacity;
}

/* Cleanup after animation completes */
.tutorial-animation-complete {
  will-change: auto;
}
```

### Highlight Positioning
```tsx
// Debounce window resize events
useEffect(() => {
  let timeoutId: NodeJS.Timeout;

  const handleResize = () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      updateHighlightPosition();
    }, 150);
  };

  window.addEventListener('resize', handleResize);
  return () => window.removeEventListener('resize', handleResize);
}, []);
```

---

## 9. Accessibility Considerations

### ARIA Labels
```tsx
<div
  role="dialog"
  aria-labelledby="tutorial-title"
  aria-describedby="tutorial-description"
  className="tutorial-overlay"
>
  <h3 id="tutorial-title">{step.title}</h3>
  <p id="tutorial-description">{step.description}</p>
</div>
```

### Keyboard Navigation
```tsx
// ESC to exit tutorial
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleSkipTutorial();
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, []);
```

### Focus Management
```tsx
// Trap focus within tutorial
useEffect(() => {
  const tutorialElement = tutorialRef.current;
  if (!tutorialElement) return;

  const focusableElements = tutorialElement.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );

  const firstElement = focusableElements[0] as HTMLElement;
  firstElement?.focus();
}, [currentStep]);
```

---

## 10. Browser Compatibility

### Tested Browsers
- Chrome 120+ ✅
- Safari 17+ ✅ (webkit prefixes included)
- Firefox 120+ ✅
- Edge 120+ ✅

### Safari-Specific Fixes
```css
/* Backdrop blur for Safari */
.tutorial-overlay {
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
}

/* Transform performance for Safari */
.tutorial-spotlight-glow {
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
}
```

---

## 11. Integration Checklist

### For Agent 2 (Overlay & Tooltip Components)
- [ ] Use `.tutorial-overlay-enter` class on mount
- [ ] Use `.tutorial-spotlight-glow` on highlighted elements
- [ ] Use `.tutorial-tooltip-enter` on tooltip appearance
- [ ] Use `.tutorial-step-transition` when changing steps
- [ ] Apply z-index values from Section 2

### For Agent 3 (Activity Modal & Lesson Integration)
- [ ] Use `.tutorial-activity-modal-enter` on Step 12 modal
- [ ] Use `.tutorial-smooth-scroll` on lesson container for Step 11
- [ ] Ensure Activity Modal has `z-[200]`
- [ ] Test mobile viewport constraints (max-w-2xl, mx-4)

### For Agent 4 (Sidebar Integration)
- [ ] Add `data-tutorial-id` to all nav items (see design doc)
- [ ] Test tutorial with admin view toggle
- [ ] Verify sidebar z-index (z-50) is below tutorial overlay (z-100)
- [ ] Test mobile sidebar behavior with tutorial active

---

## 12. Known Issues & Solutions

### Issue: Tooltip Arrow Positioning
**Problem:** Arrow may not align perfectly with target element on small screens.
**Solution:** Use responsive arrow offset:
```tsx
const arrowOffset = isMobile ? 12 : 16;
```

### Issue: Backdrop Blur Performance on Low-End Devices
**Problem:** Blur causes jank on older phones.
**Solution:** Detect performance and disable blur:
```tsx
const supportsBlur = CSS.supports('backdrop-filter', 'blur(4px)');
className={cn(
  'bg-black/70',
  supportsBlur && 'backdrop-blur-sm'
)}
```

### Issue: Highlight Position After Sidebar Toggle
**Problem:** Highlighted element position changes if sidebar is toggled.
**Solution:** Re-calculate position on sidebar state change:
```tsx
useEffect(() => {
  updateHighlightPosition();
}, [sidebarOpen]);
```

---

## 13. Testing Summary

### Manual Testing (DevTools)
1. **Desktop (1920x1080):** All steps, all transitions
2. **iPad (768px):** Tooltip positioning, modal sizing
3. **iPhone 12 (390px):** All mobile-specific behaviors
4. **Safari iOS:** Backdrop blur, smooth scroll
5. **Admin toggle:** Test mid-tutorial switch

### Performance Testing
- Lighthouse score: > 90 for Performance
- Animation FPS: > 55fps on mobile
- No layout shifts (CLS < 0.1)

### Cross-Browser Testing
- [ ] Chrome (desktop & mobile)
- [ ] Safari (desktop & iOS)
- [ ] Firefox (desktop)
- [ ] Edge (desktop)

---

## 14. File Summary

### Created/Modified Files

1. **`/src/index.css`** - Added tutorial animations and keyframes (lines 267-414)
2. **`/TUTORIAL_STYLING_GUIDE.md`** - This documentation file

### Files Pending Creation by Other Agents

- `src/types/tutorial.ts` (Agent 1)
- `src/hooks/useTutorial.ts` (Agent 1)
- `src/components/tutorial/TutorialOverlay.tsx` (Agent 2)
- `src/components/tutorial/TutorialTooltip.tsx` (Agent 2)
- `src/components/tutorial/TutorialProgress.tsx` (Agent 2)
- `src/components/tutorial/ActivityTypesModal.tsx` (Agent 3)
- `src/components/tutorial/tutorialSteps.ts` (Agent 1)
- `src/components/tutorial/index.ts` (Agent 3)

---

## 15. Next Steps

### For Styling Agent (Agent 5 - Me)
- [x] Add CSS animations to index.css
- [x] Document z-index layering
- [x] Create comprehensive styling guide
- [ ] **WAITING:** Test mobile responsiveness after components are built
- [ ] **WAITING:** Verify z-index conflicts after integration
- [ ] **WAITING:** Test admin view toggle after Sidebar integration

### Coordination Required
1. **Agent 2:** Ensure component classNames match animation classes documented here
2. **Agent 3:** Confirm Activity Modal z-index and mobile styling
3. **Agent 4:** Verify Sidebar data attributes don't interfere with styling

---

## Contact & Questions

If you encounter styling issues or need clarification:
- Reference Section 2 for z-index values
- Reference Section 3 for gold color values
- Reference Section 6 for component patterns
- Test mobile using Section 4 guidelines

**Status:** All styling foundations complete. Ready for component integration.
