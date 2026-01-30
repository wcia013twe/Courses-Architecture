# Onboarding Copy Shipping Checklist
## THH Brand Kit v1.0 Compliance

**Last Updated:** 2026-01-23
**Purpose:** Ensure all new onboarding copy meets brand standards before deployment

---

## MANDATORY PRE-SHIP CHECKS

Before shipping ANY onboarding copy, every line must pass ALL checks below.

### ❌ FORBIDDEN PATTERNS (Zero Tolerance)

#### Hype Language
- [ ] **NO exclamation marks** except for genuine errors or critical alerts
- [ ] NO "amazing," "awesome," "incredible," "fantastic"
- [ ] NO "can't wait," "excited," "thrilled"
- [ ] NO "perfect," "ideal," "exactly right"
- [ ] NO celebratory language for normal user actions

#### Gamification
- [ ] NO confetti, sparkles, or trophy animations
- [ ] NO "Achievement Unlocked" language
- [ ] NO RPG-style titles ("Foundation Builder," "Vision Shaper")
- [ ] NO score counters with animations
- [ ] NO shimmer or glow effects on UI elements

#### Motivational/Life Coaching
- [ ] NO "journey" metaphors
- [ ] NO "vision & calling" spiritual language
- [ ] NO "help you think clearly" coaching speak
- [ ] NO "stay accountable to your goals" fitness app language
- [ ] NO "thought partner" or relationship framing

#### Consumer SaaS Boilerplate
- [ ] NO "Get Started" (use "Begin Application")
- [ ] NO "Continue with..." (use "Sign In via..." or "[Service] Authentication")
- [ ] NO "Join thousands of..." social proof
- [ ] NO "personalize your experience" or "customize your experience"
- [ ] NO "Let's get started!" or "Let's go!"

#### Apologetic/Softening Language
- [ ] NO "Please" in validation messages (exception: genuine apologies for errors)
- [ ] NO "Oops!" or "Whoops!"
- [ ] NO "Sorry!" unless system caused data loss
- [ ] NO unnecessary "we're here to help" hand-holding
- [ ] NO "just" or "simply" minimizers

---

## ✅ REQUIRED PATTERNS

### Voice & Tone
- [ ] Calm authority maintained (no manufactured urgency)
- [ ] Professional tone throughout (executive, not flashy)
- [ ] Conversational warmth WITHOUT casualness
- [ ] Trustworthy consistency (no tone shifts between screens)

### Language Precision
- [ ] Clarity over cleverness (no clever wordplay)
- [ ] Direct over softened (imperative verbs, not questions)
- [ ] Functional over decorative (every word serves purpose)
- [ ] Concrete over vague (specific outcomes, not metaphors)

### Structural Clarity
- [ ] Logical information hierarchy (H1 = main action, body = context)
- [ ] Clear expectations set (time required, what happens next)
- [ ] Consistent terminology (same terms for same concepts)
- [ ] No jargon without definition (or avoid entirely)

### Typography Voice
- [ ] Headings use Inter 600-700 weight
- [ ] Body uses Inter 400
- [ ] Text never below 16px on mobile
- [ ] Gold used ONLY for emphasis, not decoration
- [ ] No additional typefaces introduced

---

## PATTERN-SPECIFIC CHECKS

### Headlines
- [ ] Use imperative or declarative statements, NOT questions
- [ ] Exception: Assessment questions can use question format if structural
- [ ] NO first-person simulation ("What's your name?" → "Your name")
- [ ] NO greeting language ("Welcome!" → Remove entirely)

### Button Labels
- [ ] Primary action = imperative verb ("Begin Assessment" not "Get Started")
- [ ] NO ampersands combining actions ("Create & Continue" → "Create Account")
- [ ] NO vague "Continue" without context (add specificity: "Continue to Dashboard")
- [ ] Loading state = present continuous ("Processing..." not "Please wait...")

### Validation Messages
- [ ] State requirement directly ("Enter a valid email" not "Please enter...")
- [ ] Consistent verb structure (pick one: "requires," "must," "enter")
- [ ] NO periods after short validation messages
- [ ] Focus on solution, not problem ("Password requires 8 characters" not "Password too short")

### Progress Indicators
- [ ] NO live percentages (feels gamified)
- [ ] NO animated progress bars with shimmer effects
- [ ] Simple X of Y format acceptable ("Question 3 of 5")
- [ ] NO sparkles or decorative icons

### Help Text
- [ ] Explains functional purpose, not emotional benefit
- [ ] NO "This helps us personalize..." (use "Required for...")
- [ ] NO "We use this to..." (use "This determines...")
- [ ] Specific outcomes over vague processes

### Error Messages
- [ ] State what happened, why, and how to fix
- [ ] NO apologizing for user errors ("Invalid email" not "Oops! Wrong email")
- [ ] Calm tone even for critical errors
- [ ] NO emoji in error messages

### Success Messages
- [ ] Factual confirmation ("Account created" not "Welcome aboard!")
- [ ] State next step clearly ("Continue to dashboard")
- [ ] NO celebration for expected outcomes

---

## SCREEN-TYPE SPECIFIC CHECKS

### Entry/Signup Screens
- [ ] NO marketing hype or value prop language
- [ ] Clear action labels ("Account Registration" not "Join Us")
- [ ] Minimal copy—get to the action fast
- [ ] NO social proof or urgency tactics

### Information Collection Screens
- [ ] Input labels are clear nouns ("Your name" not "What's your name?")
- [ ] Placeholders are examples, not instructions
- [ ] Help text provides value, not decoration
- [ ] NO first-person prompts

### Assessment/Quiz Screens
- [ ] Questions ask about STATUS, not feelings
- [ ] Answer options are factual states, not subjective ratings
- [ ] NO "somewhat," "kind of," "a little"—be specific
- [ ] Consistent option structure across all questions

### Result/Completion Screens
- [ ] **HIGH RISK AREA** - extra scrutiny for hype
- [ ] NO confetti, trophies, or celebration
- [ ] State outcome factually ("Placement: Level 2")
- [ ] NO flattery ("Impressive!" → Remove)
- [ ] Next steps clearly stated

---

## ANIMATION & VISUAL RHETORIC CHECKS

### Acceptable Animations
- [ ] Simple fade-in for screen transitions
- [ ] Hover state changes (color, slight shadow)
- [ ] Loading spinners for async operations
- [ ] Focus indicators for accessibility

### Forbidden Animations
- [ ] Confetti or particle systems
- [ ] Shimmer/shine effects
- [ ] Bouncing, scaling, or rotating elements (except loading spinners)
- [ ] Staggered entry animations
- [ ] Any animation lasting >0.3 seconds

### Icons
- [ ] Functional icons only (checkmarks, arrows, alerts)
- [ ] NO sparkles, trophies, stars, or decorative icons
- [ ] NO emoji in production copy
- [ ] Icon meaning must be clear without text (or provide text)

---

## COMPARISON TESTS

### The "Would This Work for Infrastructure?" Test
Ask: "Would this copy work on a construction management platform or hospital operations dashboard?"

- If NO → Too casual, too flashy, or too consumer-oriented
- If YES → Likely appropriate for THH

### The "Exclamation Mark" Test
Count exclamation marks in your copy.

- **0-1 per screen:** Acceptable
- **2-3 per screen:** Review carefully—are they necessary?
- **4+ per screen:** FAIL—hype language, rewrite required

### The "Please" Test
Count instances of "Please" in your copy.

- **Validation messages:** FAIL—remove all "Please"
- **Error apologies:** ACCEPTABLE—genuine errors warrant courtesy
- **Loading states:** FAIL—state action, don't plead
- **Help text:** FAIL—inform, don't request

### The "Journey" Test
Search for metaphors: journey, path, adventure, quest, mission, calling, vision

- **Found any?** FAIL—replace with operational language
- **Exception:** If it's literal (e.g., "Your commute journey") it's acceptable

---

## FINAL VERIFICATION

Before marking copy as ship-ready, verify:

### Cross-Screen Consistency
- [ ] Same concept uses same term across all screens
- [ ] Tone is consistent (no personality shifts)
- [ ] Button labels follow same pattern
- [ ] Validation messages use same structure

### Brand Alignment Score
Run the copy through the scoring rubric:

**Voice & Tone (40 points):**
- Calm authority: /10
- Executive professionalism: /10
- Human warmth: /10
- Trustworthy consistency: /10

**Language Patterns (30 points):**
- Clarity over cleverness: /10
- Direct over softened: /10
- Functional over decorative: /10

**Structural Integrity (20 points):**
- Logical hierarchy: /10
- Clear expectations: /10

**Consistency (10 points):**
- Pattern consistency: /5
- Terminology consistency: /5

**TOTAL: ___ / 100**

**Acceptable Score: 90+**
**Needs Revision: 70-89**
**FAIL: <70**

---

## APPROVED EXAMPLES (Reference)

Use these as templates for compliant copy:

### ✅ Headlines
- "Your name"
- "Account Registration"
- "Assessment Progress"
- "Placement Complete"

### ✅ Body Copy
- "Required for platform identification and progress tracking."
- "This determines your starting point in the curriculum."
- "Each level combines instruction with practical implementation."
- "Progress is measured through completion of lessons and execution of tasks."

### ✅ Buttons
- "Begin Application"
- "Create Account"
- "Continue"
- "Sign In"
- "Begin Level 1"

### ✅ Validation
- "Enter a valid email address"
- "Password requires at least 8 characters"
- "Passwords must match"
- "Enter at least 2 characters"

### ✅ Help Text
- "This name will appear on your profile and certificates."
- "Verification email sent. Email confirmation required before account access."
- "Each program phase includes completion tasks with verification requirements."

---

## REJECTED EXAMPLES (Learn From)

### ❌ Headlines
- "What's your name?" (too casual)
- "Welcome!" (unnecessary greeting)
- "Let's get started!" (hype + exclamation)
- "This Is Not Another Housing Program" (defensive negation)

### ❌ Body Copy
- "We'll use this to personalize your experience" (consumer marketing)
- "Join thousands of operators building their programs" (social proof hype)
- "You're at the perfect starting point!" (flattery + exclamation)
- "I'm here to help you think clearly" (life coach voice)

### ❌ Buttons
- "Get Started" (consumer SaaS)
- "Create Account & Continue" (combined actions)
- "Start Your Journey" (metaphor + hype)
- "Continue with Toni" (relationship framing)

### ❌ Validation
- "Please enter a valid email address" (apologetic)
- "Oops! Something went wrong" (casual + vague)
- "Looking good!" (hype)

### ❌ Help Text
- "This helps us customize your experience" (vague benefit)
- "Consistency builds momentum. We're here to help." (motivational coaching)
- "I evolve with your workflow" (AI marketing hype)

---

## EMERGENCY ESCALATION

If you're unsure whether copy passes, ask:

1. **Is this calm?** (Not hype, not urgent, not flashy)
2. **Is this structural?** (Infrastructure-level clarity, not consumer marketing)
3. **Is this trustworthy?** (Honest, clear, professional)
4. **Is this human?** (Conversational warmth without casualness)
5. **Is this executive?** (Sophisticated, not promotional)

If ANY answer is NO → Revise before shipping.

---

## SIGN-OFF PROCESS

Before deploying onboarding copy:

**Copywriter/Developer:**
- [ ] I have reviewed every line against this checklist
- [ ] Score is 90+ on brand alignment rubric
- [ ] No forbidden patterns present
- [ ] All required patterns met

**Code Reviewer:**
- [ ] Copy reviewed for brand compliance
- [ ] Tone is consistent with approved examples
- [ ] No hype language detected
- [ ] Technical implementation supports calm UX

**Stakeholder Approval:**
- [ ] Copy reviewed by brand/product owner
- [ ] Approved for deployment

---

**Version:** 1.0
**Last Audit:** 2026-01-23
**Next Review:** After first production deployment

---

## APPENDIX: Quick Find & Replace

Run these searches before deploying to catch common violations:

**Search for these terms and FIX:**
- `!` (exclamation marks—review each one)
- `Please` (in validation—remove)
- `journey` (replace with specific action)
- `Let's` (replace with imperative)
- `amazing|awesome|incredible|fantastic` (remove or replace)
- `personalize|customize` (replace with specific function)
- `Get Started` (replace with "Begin [specific action]")
- `Oops|Whoops` (replace with factual error message)

**If found, IMMEDIATE REWRITE REQUIRED**
