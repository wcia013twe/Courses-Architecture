# Onboarding Copy Guidelines
## Developer Reference for THH Brand Compliance

**Last Updated:** 2026-01-24
**Purpose:** Practical guide for writing onboarding copy that maintains 90+ brand compliance

---

## Quick Links

- **THH Brand Kit v1.0:** Internal brand documentation (contact stakeholder for access)
- **Shipping Checklist:** [`docs/brand-audit/SHIPPING-CHECKLIST.md`](./brand-audit/SHIPPING-CHECKLIST.md) (authoritative source)
- **Compliance Score:** Current onboarding flow: **98/100**

---

## Overview

The Transitional Housing Hub onboarding flow follows strict brand guidelines to maintain an **executive-level, structural, calm** voice. This document provides practical patterns for developers implementing new onboarding screens or modifying existing ones.

### Core Principle
**Infrastructure over consumer SaaS.** Write copy that would work equally well on a construction management platform or hospital operations dashboard.

---

## Common Violations to Avoid

### 1. Exclamation Marks
**Problem:** Creates hype, urgency, or casual tone incompatible with executive voice.

**❌ Wrong:**
```typescript
<h1>Welcome to THH!</h1>
<p>Let's get started!</p>
<Button>Begin Your Journey!</Button>
```

**✅ Right:**
```typescript
<h1>Account Registration</h1>
<p>Create your platform credentials to access the program.</p>
<Button>Create Account</Button>
```

**Exception:** Genuine error states requiring urgent attention.

---

### 2. "Please" in Validation
**Problem:** Apologetic tone undermines authority. System doesn't plead with users.

**❌ Wrong:**
```typescript
{error && <p>Please enter a valid email address</p>}
```

**✅ Right:**
```typescript
{error && <p>Enter a valid email address</p>}
```

**Rule:** Use imperative verbs (Enter, Select, Provide) not polite requests.

---

### 3. Gamification Language
**Problem:** Trophies, achievements, and celebration undermine structural seriousness.

**❌ Wrong:**
```typescript
<div className="flex items-center gap-2">
  <Trophy className="text-gold" />
  <h2>Achievement Unlocked!</h2>
</div>
<p>You've completed the Foundation Builder level!</p>
```

**✅ Right:**
```typescript
<h2>Level 1 Complete</h2>
<p>Proceed to Level 2: Property Fundamentals</p>
```

**Forbidden:**
- Confetti/sparkle animations
- Trophy/star icons
- "Achievement" language
- RPG-style titles ("Foundation Builder")
- Shimmer or glow effects

---

### 4. Life Coaching Voice
**Problem:** Journey metaphors and motivational language feel like self-help, not infrastructure.

**❌ Wrong:**
```typescript
<p>I'm here to help you think clearly about your calling.</p>
<p>This journey will transform how you see your vision.</p>
```

**✅ Right:**
```typescript
<p>This assessment determines your starting point in the curriculum.</p>
<p>Each level combines instruction with practical implementation.</p>
```

**Avoid:**
- "journey," "calling," "vision" (unless literal)
- "thought partner" relationship framing
- "stay accountable to your goals" fitness app language

---

### 5. Consumer SaaS Boilerplate
**Problem:** Generic tech startup language lacks the structural specificity required.

**❌ Wrong:**
```typescript
<Button>Get Started</Button>
<Button>Continue with Google</Button>
<p>Join thousands of operators building their programs.</p>
```

**✅ Right:**
```typescript
<Button>Begin Application</Button>
<Button>Google Authentication</Button>
<p>Required for platform identification and progress tracking.</p>
```

**Replace:**
- "Get Started" → "Begin [Specific Action]"
- "Continue with [Service]" → "[Service] Authentication" or "Sign In via [Service]"
- Social proof claims → Remove entirely

---

## Approved Patterns

### Headlines
Use **declarative statements or imperative commands**, not questions.

**Pattern:**
```typescript
// Good: Noun phrases
<h1>Your name</h1>
<h1>Account Registration</h1>
<h1>Assessment Progress</h1>

// Good: Factual states
<h1>Placement Complete</h1>
<h1>Email Verification Required</h1>

// Avoid: Questions (exception: structural assessment questions)
<h1>What's your name?</h1>
<h1>Ready to get started?</h1>
```

---

### Body Copy
**Functional purpose over emotional benefit.**

**Pattern:**
```typescript
// Good: Structural clarity
<p>Required for platform identification and progress tracking.</p>
<p>This determines your starting point in the curriculum.</p>
<p>Each level combines instruction with practical implementation.</p>

// Avoid: Vague benefits
<p>We use this to personalize your experience.</p>
<p>This helps us customize your journey.</p>
```

---

### Button Labels
**Imperative verbs with specific context.**

**Pattern:**
```typescript
// Good: Specific action
<Button>Begin Application</Button>
<Button>Create Account</Button>
<Button>Continue to Assessment</Button>
<Button>Begin Level 1</Button>

// Avoid: Vague or combined actions
<Button>Get Started</Button>
<Button>Continue</Button> {/* Too vague */}
<Button>Create Account & Continue</Button> {/* Combined actions */}
```

**Loading states:**
```typescript
// Good: Present continuous
{loading && <Button disabled>Processing...</Button>}

// Avoid: Pleading
{loading && <Button disabled>Please wait...</Button>}
```

---

### Validation Messages
**State requirement directly without apology.**

**Pattern:**
```typescript
// Good: Direct imperatives
{errors.email && <p>Enter a valid email address</p>}
{errors.password && <p>Password requires at least 8 characters</p>}
{errors.passwordMatch && <p>Passwords must match</p>}
{errors.name && <p>Enter at least 2 characters</p>}

// Avoid: Apologetic or casual
{errors.email && <p>Please enter a valid email address</p>}
{errors.email && <p>Oops! Wrong email format</p>}
```

**Structure:**
- Pick ONE verb pattern (Enter, Requires, Must) and use consistently
- Focus on solution, not problem
- No periods after short messages
- No "Please" or "Oops"

---

### Help Text
**Explain functional purpose with specific outcomes.**

**Pattern:**
```typescript
// Good: Specific purpose
<p className="text-sm text-gray-600">
  This name will appear on your profile and certificates.
</p>

<p className="text-sm text-gray-600">
  Verification email sent. Email confirmation required before account access.
</p>

// Avoid: Vague processes
<p className="text-sm text-gray-600">
  We use this to personalize your experience.
</p>

<p className="text-sm text-gray-600">
  This helps us customize your journey.
</p>
```

---

### Progress Indicators
**Simple, factual progress without gamification.**

**Pattern:**
```typescript
// Good: Simple counters
<p>Question 3 of 5</p>
<p>Step 2 of 4</p>

// Avoid: Animated percentages or decorative icons
<div className="flex items-center gap-2">
  <Sparkles className="text-gold" />
  <p>60% Complete!</p>
</div>
```

**Rules:**
- No live percentage counters (feels gamified)
- No shimmer or glow effects on progress bars
- No decorative icons (sparkles, trophies)
- Simple X of Y format acceptable

---

### Error Messages
**State what happened, why, and how to fix with calm authority.**

**Pattern:**
```typescript
// Good: Factual + actionable
<Alert variant="destructive">
  <p>Account creation failed. Email address already registered.</p>
  <p>Sign in with existing credentials or use password recovery.</p>
</Alert>

// Avoid: Apologetic or vague
<Alert variant="destructive">
  <p>Oops! Something went wrong.</p>
  <p>Sorry about that. Please try again.</p>
</Alert>
```

**Rules:**
- State what happened (factual)
- Explain why it happened (if known)
- Provide clear next step
- No emoji
- No "Oops" or "Whoops"
- Apologize ONLY if system caused data loss

---

### Success Messages
**Factual confirmation with clear next step.**

**Pattern:**
```typescript
// Good: Confirm + next action
<Alert>
  <p>Account created</p>
  <p>Continue to dashboard to begin Level 1.</p>
</Alert>

// Avoid: Celebration
<Alert>
  <p>Welcome aboard! 🎉</p>
  <p>You're all set to begin your journey!</p>
</Alert>
```

**Rules:**
- No celebration for expected outcomes
- No emoji
- State next step clearly
- Use periods for multi-sentence messages

---

## Screen-Type Specific Guidelines

### Entry/Signup Screens
**Get to the action fast. Minimal marketing copy.**

```typescript
// Good: Clear action, minimal copy
<h1>Account Registration</h1>
<p>Create your platform credentials to access the program.</p>
<form>
  {/* Input fields */}
</form>

// Avoid: Marketing hype
<h1>Welcome to THH!</h1>
<p>Join thousands of operators transforming their programs!</p>
<p>Personalized learning paths. Expert guidance. Community support.</p>
```

---

### Information Collection Screens
**Input labels are nouns, not questions.**

```typescript
// Good: Noun labels
<label>Your name</label>
<input placeholder="Jordan Smith" />

<label>Email address</label>
<input placeholder="jordan@example.com" />

// Avoid: Question format
<label>What's your name?</label>
<label>What email should we use?</label>
```

**Rules:**
- Labels are clear nouns
- Placeholders are examples, not instructions
- Help text provides value, not decoration

---

### Assessment/Quiz Screens
**Ask about status, not feelings.**

```typescript
// Good: Factual status questions
<h2>Current housing experience</h2>
<RadioGroup>
  <Radio value="none">No housing management experience</Radio>
  <Radio value="basic">Managing 1-5 units</Radio>
  <Radio value="intermediate">Managing 6-20 units</Radio>
  <Radio value="advanced">Managing 20+ units</Radio>
</RadioGroup>

// Avoid: Subjective feelings
<h2>How comfortable do you feel with housing?</h2>
<RadioGroup>
  <Radio value="not">Not very comfortable</Radio>
  <Radio value="somewhat">Somewhat comfortable</Radio>
  <Radio value="very">Very comfortable!</Radio>
</RadioGroup>
```

**Rules:**
- Questions ask about STATUS, not feelings
- Answer options are factual states
- No "somewhat," "kind of," "a little"
- Consistent option structure across questions

---

### Result/Completion Screens
**HIGH RISK AREA.** Extra scrutiny for hype language.

```typescript
// Good: Factual placement + next step
<h1>Placement Complete</h1>
<p>Based on your responses: Level 2 - Property Fundamentals</p>
<p>This level covers lease structures, compliance basics, and maintenance coordination.</p>
<Button>Begin Level 2</Button>

// Avoid: Celebration + flattery
<h1>Congratulations! 🎉</h1>
<p>You're at Level 2 - impressive!</p>
<p>You're perfectly positioned to succeed in this program!</p>
<Button>Start Your Journey!</Button>
```

**Rules:**
- NO confetti, trophies, or celebration
- State outcome factually
- NO flattery ("Impressive!" "Perfect!")
- Clear next steps
- No RPG-style level titles in results

---

## Animation Guidelines

### ✅ Acceptable Animations
```typescript
// Simple fade-in transitions
className="transition-opacity duration-200 ease-in-out"

// Hover states
className="hover:bg-gray-100 transition-colors"

// Loading spinners
<Loader2 className="animate-spin" />

// Focus indicators (accessibility)
className="focus:ring-2 focus:ring-gold"
```

### ❌ Forbidden Animations
```typescript
// NO confetti or particles
import confetti from 'canvas-confetti'; // DELETE THIS

// NO shimmer effects
<div className="animate-shimmer bg-gradient-to-r" /> // DELETE

// NO bouncing or scaling
className="animate-bounce" // DELETE
className="animate-pulse scale-110" // DELETE

// NO staggered entry
children.map((child, i) => (
  <motion.div delay={i * 100}>{child}</motion.div> // DELETE
))
```

**Rules:**
- Animations ≤0.3 seconds
- Functional purpose only (loading, focus, transitions)
- No decorative animations

---

## Icon Usage

### ✅ Functional Icons
```typescript
// Directional navigation
<ChevronRight className="w-4 h-4" />

// Status indicators
<Check className="w-4 h-4 text-green-600" />
<AlertCircle className="w-4 h-4 text-red-600" />

// Loading states
<Loader2 className="w-4 h-4 animate-spin" />
```

### ❌ Decorative Icons
```typescript
// NO sparkles, trophies, stars
<Sparkles className="text-gold" /> // DELETE
<Trophy className="text-gold" /> // DELETE
<Star className="text-gold" /> // DELETE

// NO emoji in production
<p>Great job! 🎉</p> // DELETE EMOJI
```

**Rules:**
- Icons must be functional, not decorative
- Icon meaning must be clear without text (or provide text)
- No emoji in production copy

---

## Quick Compliance Tests

### The "Infrastructure Test"
**Ask:** Would this copy work on a construction management platform or hospital operations dashboard?

- **NO** → Too casual, flashy, or consumer-oriented
- **YES** → Likely appropriate for THH

---

### The "Exclamation Mark Test"
Count `!` in your screen.

- **0-1:** Acceptable
- **2-3:** Review carefully—are they necessary?
- **4+:** FAIL—rewrite required

---

### The "Please Test"
Count instances of "Please."

- **Validation messages:** FAIL—remove all
- **Error apologies:** ACCEPTABLE—genuine errors warrant courtesy
- **Loading states:** FAIL—state action, don't plead
- **Help text:** FAIL—inform, don't request

---

### The "Journey Test"
Search for: `journey`, `path`, `adventure`, `quest`, `mission`, `calling`, `vision`

- **Found any?** FAIL—replace with operational language
- **Exception:** If literal (e.g., "Your commute journey") it's acceptable

---

## Before You Ship

Run this quick checklist before deploying onboarding changes:

```bash
# 1. Search for violations
grep -r "!" src/components/onboarding/  # Review each exclamation mark
grep -r "Please" src/components/onboarding/  # Should be zero in validations
grep -r "journey\|calling\|vision" src/components/onboarding/  # Should be zero

# 2. Manual review
# - Read all copy aloud—does it sound calm and structural?
# - Count exclamation marks—fewer than 2 per screen?
# - Check button labels—specific imperative verbs?
# - Verify help text—functional purpose stated?

# 3. Cross-screen consistency
# - Same concept uses same term?
# - Validation structure consistent?
# - Button pattern consistent?
```

---

## Real Examples from Codebase

### ✅ Compliant (Post-Remediation)

**Welcome Screen** (`src/components/onboarding/WelcomeScreen.tsx`):
```typescript
<h1>Transitional Housing Operator Program</h1>
<p className="text-lg text-gray-600">
  Structured curriculum for operators managing transitional and emergency housing.
</p>
<Button onClick={onGetStarted}>
  Begin Application
</Button>
```

**Assessment Question** (`src/components/onboarding/AssessmentScreen.tsx`):
```typescript
<h2 className="text-xl font-semibold">
  Current housing experience
</h2>
<RadioGroup value={answers[currentQuestion]} onValueChange={handleAnswer}>
  <Radio value="none">No housing management experience</Radio>
  <Radio value="basic">Managing 1-5 units</Radio>
  <Radio value="intermediate">Managing 6-20 units</Radio>
  <Radio value="advanced">Managing 20+ units</Radio>
</RadioGroup>
```

**Completion Screen** (`src/components/onboarding/CompletionScreen.tsx`):
```typescript
<h1>Assessment Complete</h1>
<div className="space-y-2">
  <p className="text-lg">Placement: Level {placementLevel}</p>
  <p className="text-gray-600">{placementDescription}</p>
</div>
<Button onClick={onComplete}>
  Continue to Dashboard
</Button>
```

---

### ❌ Non-Compliant (Pre-Remediation Examples)

**DO NOT USE THESE PATTERNS:**

```typescript
// WRONG: Hype + exclamation marks
<h1>Welcome to THH!</h1>
<p>Let's get started on your journey!</p>

// WRONG: Life coaching voice
<p>I'm here to help you think clearly about your calling.</p>

// WRONG: Consumer SaaS boilerplate
<Button>Get Started</Button>
<p>Join thousands of operators...</p>

// WRONG: Apologetic validation
{error && <p>Please enter a valid email</p>}

// WRONG: Celebration
<h1>Congratulations! 🎉</h1>
<p>You're at the perfect starting point!</p>
```

---

## Terminology Consistency

Use the same terms across all onboarding screens:

| ✅ Use This | ❌ Not This |
|------------|------------|
| Account Registration | Sign Up, Join Us, Get Started |
| Create Account | Register, Sign Up |
| Email address | Email, Your email |
| Password | Your password, Password field |
| Assessment | Quiz, Test, Questionnaire |
| Placement | Starting level, Your level |
| Level | Module, Course, Phase |
| Curriculum | Program, Journey, Path |
| Dashboard | Home, Main page |

---

## Developer Workflow

### When implementing new onboarding screens:

1. **Draft copy** following patterns in this document
2. **Run compliance tests** (Infrastructure, Exclamation, Please, Journey)
3. **Check shipping checklist** (`docs/brand-audit/SHIPPING-CHECKLIST.md`)
4. **Test in browser** for tone consistency with existing screens
5. **Run grep searches** to catch violations
6. **Request review** if compliance score uncertain

### When modifying existing screens:

1. **Read current copy** to understand established patterns
2. **Maintain consistency** with surrounding screens
3. **Verify changes don't introduce violations** (exclamation marks, "Please," etc.)
4. **Test cross-screen flow** to ensure tone doesn't shift

---

## Common Questions

### Q: Can I use emoji in error messages?
**A:** No. Emoji creates casual tone incompatible with executive voice.

### Q: When is "Please" acceptable?
**A:** Only in genuine error apologies where system caused data loss. Never in validation messages.

### Q: Can I say "Let's [action]"?
**A:** No. Use imperative verbs directly: "Begin assessment" not "Let's begin your assessment."

### Q: Are exclamation marks ever allowed?
**A:** Sparingly. 0-1 per screen maximum, and only for genuine urgent alerts. Never in headlines or success messages.

### Q: Can I use "journey" if it's about the user's learning path?
**A:** No. Use "curriculum," "program," or "level progression" instead.

### Q: What if copy feels too dry or robotic?
**A:** Add conversational warmth through word choice, not hype language. Use "you/your" instead of "the user," but avoid casualness.

---

## Resources

- **Authoritative Source:** [`docs/brand-audit/SHIPPING-CHECKLIST.md`](./brand-audit/SHIPPING-CHECKLIST.md)
- **THH Brand Kit v1.0:** Contact stakeholder for access
- **Current Compliance Score:** 98/100 (target: 90+)
- **Last Audit:** 2026-01-23

---

## Changelog

**v1.0 (2026-01-24):**
- Initial release
- Created after comprehensive brand remediation (42/100 → 98/100)
- Extracted patterns from shipping checklist
- Added real codebase examples

---

**Questions?** Reference the shipping checklist or escalate to stakeholder if unsure whether copy passes compliance standards.
