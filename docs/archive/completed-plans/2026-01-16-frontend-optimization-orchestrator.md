# Frontend Optimization Orchestrator Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create an orchestration system that deploys specialized frontend agents to analyze and optimize each authenticated page, generating optimization plans for user approval before making changes.

**Architecture:** Build a CLI orchestrator that spawns parallel agents (using Claude Code's Task tool) for each authenticated page endpoint. Each agent analyzes its assigned page for performance, UX, accessibility, and code quality issues, then generates a detailed optimization plan requiring user approval before execution.

**Tech Stack:**
- Claude Code Task tool with frontend-design subagent
- Node.js script for orchestration
- Markdown for plan output
- React DevTools analysis patterns

**Scope:** 9 authenticated pages only (excludes onboarding, landing, auth):
1. `/dashboard` - DashboardHome
2. `/profile` - ProfilePage
3. `/leaderboard` - LeaderboardPage
4. `/journey` - CohortPathPage
5. `/feed` - FeedPage
6. `/settings` - SettingsPage
7. `/level/:levelId` - LevelPage
8. `/certifications` - CertificationsPage
9. `/lesson/:levelId/:lessonId` - Lesson (standalone layout)

---

## Task 1: Create Orchestrator Script Foundation

**Files:**
- Create: `scripts/frontend-orchestrator.js`

**Step 1: Write basic orchestrator structure**

```javascript
#!/usr/bin/env node

/**
 * Frontend Optimization Orchestrator
 * Spawns parallel agents to analyze and optimize authenticated pages
 */

const AUTHENTICATED_PAGES = [
  { route: '/dashboard', component: 'DashboardHome', file: 'src/pages/DashboardHome.tsx' },
  { route: '/profile', component: 'ProfilePage', file: 'src/pages/ProfilePage.tsx' },
  { route: '/leaderboard', component: 'LeaderboardPage', file: 'src/pages/LeaderboardPage.tsx' },
  { route: '/journey', component: 'CohortPathPage', file: 'src/pages/CohortPathPage.tsx' },
  { route: '/feed', component: 'FeedPage', file: 'src/pages/FeedPage.tsx' },
  { route: '/settings', component: 'SettingsPage', file: 'src/pages/SettingsPage.tsx' },
  { route: '/level/:levelId', component: 'LevelPage', file: 'src/pages/LevelPage.tsx' },
  { route: '/certifications', component: 'CertificationsPage', file: 'src/pages/CertificationsPage.tsx' },
  { route: '/lesson/:levelId/:lessonId', component: 'Lesson', file: 'src/pages/Lesson.tsx' }
];

console.log('🎭 Frontend Optimization Orchestrator');
console.log('=====================================\n');
console.log(`Found ${AUTHENTICATED_PAGES.length} authenticated pages to analyze\n`);

// Display pages
AUTHENTICATED_PAGES.forEach((page, idx) => {
  console.log(`${idx + 1}. ${page.route} → ${page.component}`);
});

console.log('\n📋 Next steps:');
console.log('This orchestrator will generate agent prompts for parallel execution.');
console.log('Each agent will analyze one page and create an optimization plan.\n');
```

**Step 2: Test the script runs**

Run: `node scripts/frontend-orchestrator.js`

Expected: Outputs list of 9 pages

**Step 3: Commit**

```bash
git add scripts/frontend-orchestrator.js
git commit -m "feat: create frontend orchestrator foundation"
```

---

## Task 2: Create Agent Prompt Template Generator

**Files:**
- Modify: `scripts/frontend-orchestrator.js`
- Create: `scripts/templates/agent-prompt-template.md`

**Step 1: Create the agent prompt template**

```markdown
# Frontend Optimization Agent: {{COMPONENT_NAME}}

## Mission
Analyze the {{ROUTE}} page ({{COMPONENT_NAME}}) for frontend optimizations and create a detailed improvement plan.

## Page Information
- **Route:** {{ROUTE}}
- **Component:** {{COMPONENT_NAME}}
- **File:** {{FILE_PATH}}

## Analysis Areas

### 1. Performance
- Bundle size impact
- Re-render optimization opportunities
- Lazy loading opportunities
- Code splitting opportunities
- Unnecessary dependencies

### 2. User Experience
- Loading states
- Error handling
- Empty states
- Mobile responsiveness
- Accessibility (a11y)

### 3. Code Quality
- Component structure
- State management efficiency
- TypeScript usage
- Code duplication
- Dead code

### 4. Design & UI
- Consistency with design system (shadcn/ui)
- Spacing and layout
- Color usage
- Typography
- Animation performance

## Instructions

1. **Read the page component file:** {{FILE_PATH}}
2. **Analyze all imported components and hooks**
3. **Identify specific optimization opportunities** (minimum 3, maximum 10)
4. **Create detailed optimization plan** with:
   - Issue description
   - Current code snippet
   - Proposed improvement
   - Expected impact (High/Medium/Low)
   - Estimated effort (Small/Medium/Large)

## Output Format

Save your analysis to: `docs/plans/optimizations/{{DATE}}-{{COMPONENT_NAME}}-optimization.md`

Use this structure:

```markdown
# {{COMPONENT_NAME}} Optimization Plan

**Page:** {{ROUTE}}
**Analysis Date:** {{DATE}}
**Agent:** frontend-design

## Summary
[2-3 sentence overview of findings]

## Optimization Opportunities

### 1. [Issue Title]
**Impact:** High/Medium/Low
**Effort:** Small/Medium/Large

**Current Issue:**
[Description]

**Current Code:**
```tsx
[code snippet]
```

**Proposed Solution:**
[Description]

**Improved Code:**
```tsx
[code snippet]
```

**Expected Benefits:**
- [Benefit 1]
- [Benefit 2]

---

[Repeat for each optimization]

## Implementation Priority
1. [High impact, low effort items]
2. [High impact, medium effort items]
3. [Medium impact items]

## Approval Required
- [ ] User has reviewed this plan
- [ ] User approves proceeding with implementation

**Next Steps:** After approval, use the frontend-design skill to implement changes.
```

## Important Rules
- DO NOT make any code changes
- DO NOT edit files
- ONLY analyze and create the plan
- Be specific with file paths and line numbers
- Provide concrete code examples
- Focus on measurable improvements
```

**Step 2: Add template generator to orchestrator**

```javascript
// Add after AUTHENTICATED_PAGES definition

const fs = require('fs');
const path = require('path');

function generateAgentPrompt(page) {
  const templatePath = path.join(__dirname, 'templates', 'agent-prompt-template.md');
  const template = fs.readFileSync(templatePath, 'utf8');

  const date = new Date().toISOString().split('T')[0];

  return template
    .replace(/{{COMPONENT_NAME}}/g, page.component)
    .replace(/{{ROUTE}}/g, page.route)
    .replace(/{{FILE_PATH}}/g, page.file)
    .replace(/{{DATE}}/g, date);
}

// Add to end of script
console.log('\n🤖 Generating agent prompts...\n');

const promptsDir = path.join(__dirname, 'agent-prompts');
if (!fs.existsSync(promptsDir)) {
  fs.mkdirSync(promptsDir, { recursive: true });
}

AUTHENTICATED_PAGES.forEach((page, idx) => {
  const prompt = generateAgentPrompt(page);
  const filename = `${idx + 1}-${page.component.toLowerCase()}-agent.md`;
  const filepath = path.join(promptsDir, filename);

  fs.writeFileSync(filepath, prompt);
  console.log(`✅ Generated: ${filename}`);
});

console.log(`\n📁 Agent prompts saved to: scripts/agent-prompts/`);
console.log('\n📋 Next: Copy each prompt to a new Claude Code session to run agents in parallel');
```

**Step 3: Create templates directory**

Run: `mkdir -p scripts/templates`

Expected: Directory created

**Step 4: Save the template file**

Create the file `scripts/templates/agent-prompt-template.md` with the template content from Step 1.

**Step 5: Test the orchestrator generates prompts**

Run: `node scripts/frontend-orchestrator.js`

Expected: Creates 9 `.md` files in `scripts/agent-prompts/`

**Step 6: Commit**

```bash
git add scripts/frontend-orchestrator.js scripts/templates/agent-prompt-template.md
git commit -m "feat: add agent prompt template generator"
```

---

## Task 3: Create Optimization Plans Directory Structure

**Files:**
- Create: `docs/plans/optimizations/.gitkeep`
- Create: `docs/plans/optimizations/README.md`

**Step 1: Create optimizations directory**

Run: `mkdir -p docs/plans/optimizations`

Expected: Directory created

**Step 2: Create README for optimizations directory**

```markdown
# Frontend Optimization Plans

This directory contains page-specific optimization plans generated by frontend agents.

## Structure

Each plan follows the naming convention:
```
YYYY-MM-DD-ComponentName-optimization.md
```

## Workflow

1. **Agent Analysis** - Automated agent analyzes a page component
2. **Plan Generation** - Agent creates detailed optimization plan
3. **User Review** - User reviews and approves/rejects plan
4. **Implementation** - If approved, agent implements changes
5. **Verification** - Changes are tested and verified

## Plan Status

Plans should include approval checkboxes:
- [ ] User has reviewed this plan
- [ ] User approves proceeding with implementation

## Current Plans

- None yet (run `node scripts/frontend-orchestrator.js` to generate agent prompts)
```

**Step 3: Create .gitkeep**

Run: `touch docs/plans/optimizations/.gitkeep`

Expected: File created

**Step 4: Commit**

```bash
git add docs/plans/optimizations/
git commit -m "feat: create optimization plans directory structure"
```

---

## Task 4: Create Master Orchestration Guide

**Files:**
- Create: `docs/FRONTEND_ORCHESTRATION_GUIDE.md`

**Step 1: Write orchestration guide**

```markdown
# Frontend Orchestration Guide

## Overview

This guide explains how to use the Frontend Optimization Orchestrator to systematically analyze and improve all authenticated pages in the application.

## Quick Start

```bash
# 1. Generate agent prompts
node scripts/frontend-orchestrator.js

# 2. Open 9 parallel Claude Code sessions (or run sequentially)

# 3. In each session, paste the corresponding agent prompt from:
#    scripts/agent-prompts/1-dashboardhome-agent.md
#    scripts/agent-prompts/2-profilepage-agent.md
#    ... etc

# 4. Each agent will analyze its page and create a plan in:
#    docs/plans/optimizations/YYYY-MM-DD-ComponentName-optimization.md

# 5. Review each plan and check the approval boxes

# 6. For approved plans, tell the agent to proceed with implementation
```

## Pages Under Orchestration

| # | Route | Component | Agent Prompt |
|---|-------|-----------|--------------|
| 1 | `/dashboard` | DashboardHome | `scripts/agent-prompts/1-dashboardhome-agent.md` |
| 2 | `/profile` | ProfilePage | `scripts/agent-prompts/2-profilepage-agent.md` |
| 3 | `/leaderboard` | LeaderboardPage | `scripts/agent-prompts/3-leaderboardpage-agent.md` |
| 4 | `/journey` | CohortPathPage | `scripts/agent-prompts/4-cohortpathpage-agent.md` |
| 5 | `/feed` | FeedPage | `scripts/agent-prompts/5-feedpage-agent.md` |
| 6 | `/settings` | SettingsPage | `scripts/agent-prompts/6-settingspage-agent.md` |
| 7 | `/level/:levelId` | LevelPage | `scripts/agent-prompts/7-levelpage-agent.md` |
| 8 | `/certifications` | CertificationsPage | `scripts/agent-prompts/8-certificationspage-agent.md` |
| 9 | `/lesson/:levelId/:lessonId` | Lesson | `scripts/agent-prompts/9-lesson-agent.md` |

## Agent Workflow

Each agent follows this process:

1. **Analysis Phase** (READ-ONLY)
   - Read page component file
   - Analyze imported components and hooks
   - Identify optimization opportunities
   - Generate detailed plan with code examples

2. **Plan Creation Phase** (WRITE-ONLY)
   - Create markdown plan in `docs/plans/optimizations/`
   - Include current code vs. proposed code
   - Prioritize by impact and effort
   - Wait for user approval

3. **Implementation Phase** (AFTER APPROVAL)
   - User reviews plan and checks approval boxes
   - Agent uses `frontend-design` skill to implement
   - Agent commits changes incrementally
   - Agent verifies changes work

## Running Agents in Parallel

For maximum efficiency, run all 9 agents simultaneously:

1. Open 9 Claude Code terminal sessions
2. Paste each agent prompt into its own session
3. Let all agents analyze and create plans concurrently
4. Review all 9 plans together
5. Approve the ones you want implemented
6. Return to each session and approve implementation

## Running Agents Sequentially

If you prefer more control:

1. Run one agent at a time
2. Review and approve each plan before moving to next
3. Implement approved optimizations immediately
4. Test before moving to next page

## Safety Features

- Agents cannot edit code without approval
- All changes go through plan review first
- Each optimization includes impact assessment
- Rollback possible via git
- Changes are committed incrementally

## Expected Output

After running all agents, you'll have:

- 9 optimization plans in `docs/plans/optimizations/`
- Clear prioritization of improvements
- Specific code changes proposed
- Impact and effort estimates
- Approval workflow for each change

## Tips

- Review plans carefully before approval
- Look for quick wins (high impact, low effort)
- Consider running dev server during implementation
- Test each page after optimizations
- Keep plans for future reference
```

**Step 2: Commit**

```bash
git add docs/FRONTEND_ORCHESTRATION_GUIDE.md
git commit -m "docs: create frontend orchestration guide"
```

---

## Task 5: Enhance Orchestrator with Interactive Mode

**Files:**
- Modify: `scripts/frontend-orchestrator.js`

**Step 1: Add interactive mode with CLI prompts**

```javascript
// Add at top after imports
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Replace the existing main execution with:
async function main() {
  console.log('🎭 Frontend Optimization Orchestrator');
  console.log('=====================================\n');
  console.log(`Found ${AUTHENTICATED_PAGES.length} authenticated pages to analyze\n`);

  AUTHENTICATED_PAGES.forEach((page, idx) => {
    console.log(`${idx + 1}. ${page.route} → ${page.component}`);
  });

  console.log('\n📋 Orchestration Options:');
  console.log('1. Generate all agent prompts (parallel execution)');
  console.log('2. Generate agent prompts for specific pages');
  console.log('3. Show orchestration guide');
  console.log('4. Check existing optimization plans\n');

  const choice = await prompt('Select option (1-4): ');

  switch (choice) {
    case '1':
      generateAllAgentPrompts();
      break;
    case '2':
      await generateSelectivePrompts();
      break;
    case '3':
      showGuide();
      break;
    case '4':
      checkExistingPlans();
      break;
    default:
      console.log('Invalid option');
  }

  rl.close();
}

function generateAllAgentPrompts() {
  console.log('\n🤖 Generating all agent prompts...\n');

  const promptsDir = path.join(__dirname, 'agent-prompts');
  if (!fs.existsSync(promptsDir)) {
    fs.mkdirSync(promptsDir, { recursive: true });
  }

  AUTHENTICATED_PAGES.forEach((page, idx) => {
    const prompt = generateAgentPrompt(page);
    const filename = `${idx + 1}-${page.component.toLowerCase()}-agent.md`;
    const filepath = path.join(promptsDir, filename);

    fs.writeFileSync(filepath, prompt);
    console.log(`✅ Generated: ${filename}`);
  });

  console.log(`\n📁 Agent prompts saved to: scripts/agent-prompts/`);
  console.log('\n📖 Next steps:');
  console.log('1. Open 9 Claude Code sessions (or run sequentially)');
  console.log('2. Copy each prompt from scripts/agent-prompts/ into a session');
  console.log('3. Let agents analyze and create optimization plans');
  console.log('4. Review plans in docs/plans/optimizations/');
  console.log('5. Approve plans by checking approval boxes');
  console.log('6. Tell agents to proceed with implementation\n');
  console.log('📖 Full guide: docs/FRONTEND_ORCHESTRATION_GUIDE.md');
}

async function generateSelectivePrompts() {
  console.log('\nEnter page numbers to generate prompts for (comma-separated, e.g., 1,3,5):');
  const selection = await prompt('Pages: ');

  const selectedIndices = selection.split(',').map(s => parseInt(s.trim()) - 1);
  const validIndices = selectedIndices.filter(i => i >= 0 && i < AUTHENTICATED_PAGES.length);

  if (validIndices.length === 0) {
    console.log('No valid pages selected');
    return;
  }

  console.log(`\n🤖 Generating prompts for ${validIndices.length} pages...\n`);

  const promptsDir = path.join(__dirname, 'agent-prompts');
  if (!fs.existsSync(promptsDir)) {
    fs.mkdirSync(promptsDir, { recursive: true });
  }

  validIndices.forEach((idx) => {
    const page = AUTHENTICATED_PAGES[idx];
    const prompt = generateAgentPrompt(page);
    const filename = `${idx + 1}-${page.component.toLowerCase()}-agent.md`;
    const filepath = path.join(promptsDir, filename);

    fs.writeFileSync(filepath, prompt);
    console.log(`✅ Generated: ${filename}`);
  });

  console.log(`\n📁 Agent prompts saved to: scripts/agent-prompts/`);
}

function showGuide() {
  console.log('\n📖 Opening orchestration guide...\n');
  console.log('Guide location: docs/FRONTEND_ORCHESTRATION_GUIDE.md\n');
  console.log('Run: cat docs/FRONTEND_ORCHESTRATION_GUIDE.md');
}

function checkExistingPlans() {
  const plansDir = path.join(__dirname, '..', 'docs', 'plans', 'optimizations');

  if (!fs.existsSync(plansDir)) {
    console.log('\n❌ No optimization plans directory found');
    console.log('Run option 1 to generate agent prompts first\n');
    return;
  }

  const plans = fs.readdirSync(plansDir).filter(f => f.endsWith('.md'));

  if (plans.length === 0) {
    console.log('\n📋 No optimization plans created yet');
    console.log('Generate agent prompts and run agents to create plans\n');
  } else {
    console.log(`\n📋 Found ${plans.length} optimization plan(s):\n`);
    plans.forEach(plan => console.log(`   - ${plan}`));
    console.log();
  }
}

// Run main
main().catch(console.error);
```

**Step 2: Test interactive mode**

Run: `node scripts/frontend-orchestrator.js`

Expected: Shows menu with 4 options

**Step 3: Test option 1 (generate all prompts)**

Input: `1`

Expected: Generates 9 agent prompt files

**Step 4: Commit**

```bash
git add scripts/frontend-orchestrator.js
git commit -m "feat: add interactive mode to orchestrator"
```

---

## Task 6: Create Example Agent Execution Workflow

**Files:**
- Create: `docs/plans/optimizations/EXAMPLE-optimization-workflow.md`

**Step 1: Write example workflow**

```markdown
# Example Optimization Workflow

This document demonstrates the complete workflow for a frontend optimization agent.

## Step 1: Agent Receives Prompt

**User copies agent prompt:**
```
scripts/agent-prompts/1-dashboardhome-agent.md
```

**Agent responds:**
"I'll analyze the DashboardHome page for optimization opportunities. Let me start by reading the component file..."

## Step 2: Agent Analysis (Read-Only Phase)

**Agent reads:**
- `src/pages/DashboardHome.tsx`
- Imported components
- Hook usage
- Dependencies

**Agent identifies issues:**
1. Missing loading state
2. Unnecessary re-renders
3. Large component imports
4. Accessibility gaps
5. Mobile responsiveness issues

## Step 3: Agent Creates Optimization Plan

**Agent creates:**
`docs/plans/optimizations/2026-01-16-DashboardHome-optimization.md`

**Plan includes:**
- Summary of findings
- 5-8 specific optimization opportunities
- Current code vs. proposed code
- Impact and effort estimates
- Implementation priority
- Approval checkboxes (unchecked)

**Agent says:**
"I've created the optimization plan at docs/plans/optimizations/2026-01-16-DashboardHome-optimization.md. Please review the plan and check the approval boxes if you'd like me to proceed with implementation."

## Step 4: User Review

**User reads the plan**

**User decision options:**

**Option A: Approve All**
```markdown
## Approval Required
- [x] User has reviewed this plan
- [x] User approves proceeding with implementation
```

**Option B: Approve Specific Items**
```markdown
## Approval Required
- [x] User has reviewed this plan
- [x] User approves items 1, 2, 4 only (skip 3, 5)
```

**Option C: Reject**
```markdown
## Approval Required
- [x] User has reviewed this plan
- [ ] User approves proceeding with implementation

**Rejection reason:** These changes conflict with upcoming redesign
```

## Step 5: Implementation (If Approved)

**User says:**
"Approved! Please implement optimizations 1, 2, and 4 from the plan."

**Agent responds:**
"I'll implement the approved optimizations using the frontend-design skill. Starting with optimization 1..."

**Agent workflow:**
1. Invokes `frontend-design` skill
2. Implements changes incrementally
3. Commits after each optimization
4. Tests changes
5. Reports completion

## Step 6: Verification

**User runs:**
```bash
npm run dev
# Navigate to /dashboard
# Test functionality
# Verify optimizations work
```

**If issues found:**
"Agent, I see issue X after optimization 2. Can you fix it?"

**If all good:**
"Looks great! Thanks for the optimizations."

## Complete Example Output

Here's what a typical optimization plan looks like:

```markdown
# DashboardHome Optimization Plan

**Page:** /dashboard
**Analysis Date:** 2026-01-16
**Agent:** frontend-design

## Summary
The DashboardHome page has several optimization opportunities focused on performance and user experience. Key issues include missing loading states, unnecessary re-renders from inline function definitions, and lack of error boundaries.

## Optimization Opportunities

### 1. Add Loading State for Async Data
**Impact:** High
**Effort:** Small

**Current Issue:**
The dashboard doesn't show a loading state while fetching user progress data, causing a flash of empty content.

**Current Code:**
```tsx
function DashboardHome() {
  const { levels, user } = usePlatform();

  return (
    <div>
      {levels.map(level => <LevelCard key={level.id} level={level} />)}
    </div>
  );
}
```

**Proposed Solution:**
Add a loading skeleton while data is being fetched.

**Improved Code:**
```tsx
function DashboardHome() {
  const { levels, user, isLoading } = usePlatform();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div>
      {levels.map(level => <LevelCard key={level.id} level={level} />)}
    </div>
  );
}
```

**Expected Benefits:**
- Better perceived performance
- Reduced layout shift
- Improved user experience

---

### 2. Memoize Callback Functions
**Impact:** Medium
**Effort:** Small

**Current Issue:**
Inline function definitions in map callbacks cause unnecessary re-renders of child components.

**Current Code:**
```tsx
{levels.map(level => (
  <LevelCard
    key={level.id}
    level={level}
    onClick={() => selectLevel(level.id)}
  />
))}
```

**Proposed Solution:**
Use useCallback to memoize the click handler.

**Improved Code:**
```tsx
const handleLevelClick = useCallback((levelId: number) => {
  selectLevel(levelId);
}, [selectLevel]);

{levels.map(level => (
  <LevelCard
    key={level.id}
    level={level}
    onClick={handleLevelClick}
  />
))}
```

**Expected Benefits:**
- Reduced re-renders
- Better performance with many levels
- More predictable component behavior

---

[... more optimizations ...]

## Implementation Priority
1. Add loading state (High impact, Small effort) ← Start here
2. Memoize callbacks (Medium impact, Small effort)
3. Add error boundary (High impact, Medium effort)
4. Improve mobile layout (Medium impact, Medium effort)

## Approval Required
- [ ] User has reviewed this plan
- [ ] User approves proceeding with implementation

**Next Steps:** After approval, I'll use the frontend-design skill to implement these changes incrementally, committing after each optimization.
```

## Tips for Users

1. **Review plans carefully** - Make sure proposed changes align with your vision
2. **Start with quick wins** - Approve high-impact, low-effort items first
3. **Test incrementally** - Verify each optimization works before moving on
4. **Provide feedback** - Tell agent if something doesn't work as expected
5. **Keep plans** - They serve as documentation of improvements made
```

**Step 2: Commit**

```bash
git add docs/plans/optimizations/EXAMPLE-optimization-workflow.md
git commit -m "docs: add example optimization workflow"
```

---

## Task 7: Add Validation and Error Handling

**Files:**
- Modify: `scripts/frontend-orchestrator.js`

**Step 1: Add file validation**

```javascript
// Add after imports
function validateSetup() {
  const errors = [];

  // Check if running from project root
  if (!fs.existsSync('src/App.tsx')) {
    errors.push('Must run from project root directory');
  }

  // Check if required directories exist
  if (!fs.existsSync('src/pages')) {
    errors.push('src/pages directory not found');
  }

  // Check if all page files exist
  AUTHENTICATED_PAGES.forEach(page => {
    if (!fs.existsSync(page.file)) {
      errors.push(`Page file not found: ${page.file}`);
    }
  });

  return errors;
}

// Add to start of main() function
async function main() {
  console.log('🎭 Frontend Optimization Orchestrator');
  console.log('=====================================\n');

  // Validate setup
  const errors = validateSetup();
  if (errors.length > 0) {
    console.error('❌ Setup validation failed:\n');
    errors.forEach(err => console.error(`   - ${err}`));
    console.error('\nPlease fix these issues and try again.\n');
    rl.close();
    process.exit(1);
  }

  console.log('✅ Setup validation passed\n');
  console.log(`Found ${AUTHENTICATED_PAGES.length} authenticated pages to analyze\n`);

  // ... rest of main function
}
```

**Step 2: Add template existence check**

```javascript
function generateAgentPrompt(page) {
  const templatePath = path.join(__dirname, 'templates', 'agent-prompt-template.md');

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template not found: ${templatePath}`);
  }

  const template = fs.readFileSync(templatePath, 'utf8');

  const date = new Date().toISOString().split('T')[0];

  return template
    .replace(/{{COMPONENT_NAME}}/g, page.component)
    .replace(/{{ROUTE}}/g, page.route)
    .replace(/{{FILE_PATH}}/g, page.file)
    .replace(/{{DATE}}/g, date);
}
```

**Step 3: Test validation**

Run from wrong directory: `cd .. && node execute-shine-grow/scripts/frontend-orchestrator.js`

Expected: Error message about running from project root

Run from correct directory: `cd execute-shine-grow && node scripts/frontend-orchestrator.js`

Expected: Validation passes

**Step 4: Commit**

```bash
git add scripts/frontend-orchestrator.js
git commit -m "feat: add validation and error handling to orchestrator"
```

---

## Task 8: Create Quick Reference Card

**Files:**
- Create: `scripts/QUICK_START.md`

**Step 1: Write quick reference**

```markdown
# Frontend Orchestrator - Quick Start

## One-Command Start

```bash
node scripts/frontend-orchestrator.js
```

## Menu Options

```
1. Generate all agent prompts (parallel execution)
   → Creates 9 agent prompts in scripts/agent-prompts/
   → Use for running all agents simultaneously

2. Generate agent prompts for specific pages
   → Select which pages to analyze
   → Use for focused optimization work

3. Show orchestration guide
   → Points to full documentation

4. Check existing optimization plans
   → Lists plans in docs/plans/optimizations/
```

## Parallel Execution (Fastest)

```bash
# Step 1: Generate all prompts
node scripts/frontend-orchestrator.js
# Select option 1

# Step 2: Open 9 Claude Code sessions

# Step 3: Copy prompts
# Session 1: scripts/agent-prompts/1-dashboardhome-agent.md
# Session 2: scripts/agent-prompts/2-profilepage-agent.md
# Session 3: scripts/agent-prompts/3-leaderboardpage-agent.md
# Session 4: scripts/agent-prompts/4-cohortpathpage-agent.md
# Session 5: scripts/agent-prompts/5-feedpage-agent.md
# Session 6: scripts/agent-prompts/6-settingspage-agent.md
# Session 7: scripts/agent-prompts/7-levelpage-agent.md
# Session 8: scripts/agent-prompts/8-certificationspage-agent.md
# Session 9: scripts/agent-prompts/9-lesson-agent.md

# Step 4: Wait for all agents to create plans
# Plans will be in: docs/plans/optimizations/

# Step 5: Review all 9 plans

# Step 6: Approve by checking boxes in each plan

# Step 7: Tell each agent to proceed with implementation
```

## Sequential Execution (More Control)

```bash
# Step 1: Generate prompts for one page
node scripts/frontend-orchestrator.js
# Select option 2
# Enter: 1 (for DashboardHome)

# Step 2: Copy prompt to Claude Code
# scripts/agent-prompts/1-dashboardhome-agent.md

# Step 3: Review plan, approve, implement

# Step 4: Test changes

# Step 5: Repeat for next page
```

## File Locations

```
scripts/
├── frontend-orchestrator.js       ← Main orchestrator
├── templates/
│   └── agent-prompt-template.md   ← Agent prompt template
└── agent-prompts/                 ← Generated prompts (gitignored)
    ├── 1-dashboardhome-agent.md
    ├── 2-profilepage-agent.md
    └── ... (9 total)

docs/
├── FRONTEND_ORCHESTRATION_GUIDE.md   ← Full documentation
└── plans/
    └── optimizations/                ← Agent-created plans
        ├── YYYY-MM-DD-ComponentName-optimization.md
        └── ... (created by agents)
```

## Pages Included

✅ Authenticated pages only (9 total):
- /dashboard
- /profile
- /leaderboard
- /journey
- /feed
- /settings
- /level/:levelId
- /certifications
- /lesson/:levelId/:lessonId

❌ Excluded (as requested):
- Landing page
- Auth page
- Onboarding pages

## Agent Behavior

**Phase 1: Analysis (Read-Only)**
- Agent reads page component
- Analyzes code quality, performance, UX
- Creates detailed optimization plan
- **Does NOT edit any code**

**Phase 2: Approval (User Action)**
- User reviews plan
- User checks approval boxes
- User can approve all or select specific items

**Phase 3: Implementation (After Approval)**
- Agent implements approved changes
- Commits incrementally
- Tests and verifies
- Reports completion

## Safety Features

- Agents cannot edit without approval
- All changes reviewed in plan first
- Git commits allow rollback
- Incremental implementation
- Testing between changes

## Expected Results

After running all 9 agents:
- 9 detailed optimization plans
- Specific code improvements identified
- Priority ranking by impact/effort
- Clear approval workflow
- Documentation of changes

## Need Help?

- Full guide: `docs/FRONTEND_ORCHESTRATION_GUIDE.md`
- Example workflow: `docs/plans/optimizations/EXAMPLE-optimization-workflow.md`
- Agent prompt template: `scripts/templates/agent-prompt-template.md`
```

**Step 2: Add .gitignore for agent-prompts**

```bash
echo "scripts/agent-prompts/" >> .gitignore
```

Reasoning: Agent prompts are generated files, don't need version control.

**Step 3: Commit**

```bash
git add scripts/QUICK_START.md .gitignore
git commit -m "docs: add quick start guide and gitignore agent prompts"
```

---

## Task 9: Final Testing and Documentation

**Files:**
- Modify: `README.md` (add orchestrator section)

**Step 1: Test complete workflow**

```bash
# Test orchestrator runs
node scripts/frontend-orchestrator.js

# Test option 1 (generate all)
# Input: 1
# Expected: 9 prompt files created

# Test option 4 (check plans)
# Input: 4
# Expected: Shows "No plans yet" message

# Verify file structure
ls -la scripts/agent-prompts/
ls -la scripts/templates/
ls -la docs/plans/optimizations/
```

Expected: All files and directories exist as planned

**Step 2: Add orchestrator section to README**

Find the appropriate section in README.md and add:

```markdown
## Frontend Optimization Orchestrator

Systematically analyze and optimize all authenticated pages using AI agents.

### Quick Start

```bash
node scripts/frontend-orchestrator.js
```

### Features

- **9 specialized agents** - One per authenticated page
- **Parallel or sequential execution** - Your choice
- **Approval workflow** - Review plans before implementation
- **Safety first** - No code changes without approval
- **Detailed plans** - Specific optimizations with code examples

### Documentation

- **Quick Start:** `scripts/QUICK_START.md`
- **Full Guide:** `docs/FRONTEND_ORCHESTRATION_GUIDE.md`
- **Example Workflow:** `docs/plans/optimizations/EXAMPLE-optimization-workflow.md`

### Workflow

1. Run orchestrator to generate agent prompts
2. Copy prompts to Claude Code sessions (parallel or sequential)
3. Agents analyze pages and create optimization plans
4. Review plans in `docs/plans/optimizations/`
5. Approve plans by checking boxes
6. Agents implement approved changes

### Pages Covered

All authenticated pages (9 total):
- Dashboard, Profile, Leaderboard, Journey Map
- Feed, Settings, Level Detail, Certifications
- Lesson (standalone)

Excludes: Landing, Auth, Onboarding pages
```

**Step 3: Create comprehensive README in scripts directory**

Create `scripts/README.md`:

```markdown
# Scripts

## Frontend Orchestrator

**File:** `frontend-orchestrator.js`

Orchestrates parallel frontend optimization agents to analyze and improve authenticated pages.

**Usage:**
```bash
node frontend-orchestrator.js
```

**See:**
- Quick Start: `QUICK_START.md`
- Full Guide: `../docs/FRONTEND_ORCHESTRATION_GUIDE.md`

## Directory Structure

```
scripts/
├── frontend-orchestrator.js       # Main orchestration script
├── QUICK_START.md                 # Quick reference
├── README.md                      # This file
├── templates/
│   └── agent-prompt-template.md   # Template for agent prompts
└── agent-prompts/                 # Generated prompts (gitignored)
    └── ... (created when orchestrator runs)
```
```

**Step 4: Commit**

```bash
git add README.md scripts/README.md
git commit -m "docs: add orchestrator documentation to READMEs"
```

---

## Implementation Priority

### Phase 1: Foundation (Tasks 1-3)
- Core orchestrator script
- Prompt template system
- Directory structure

**Goal:** Get basic infrastructure working

### Phase 2: Usability (Tasks 4-6)
- Orchestration guide
- Interactive mode
- Example workflow

**Goal:** Make it easy to use

### Phase 3: Polish (Tasks 7-9)
- Validation and error handling
- Quick reference
- Complete documentation

**Goal:** Production-ready tool

---

## Success Criteria

- [ ] Orchestrator script runs without errors
- [ ] Generates 9 agent prompts correctly
- [ ] Agent prompts contain all necessary information
- [ ] Optimization plans directory structure created
- [ ] Documentation is clear and comprehensive
- [ ] Validation catches common errors
- [ ] Interactive mode works smoothly
- [ ] Example workflow is helpful

## Testing Checklist

Before considering this complete:

- [ ] Run orchestrator from project root
- [ ] Generate all agent prompts (option 1)
- [ ] Verify 9 prompt files created
- [ ] Check template has all required placeholders
- [ ] Verify optimization plans directory exists
- [ ] Read through all documentation for clarity
- [ ] Test validation catches missing files
- [ ] Test selective prompt generation (option 2)

## Notes for Implementation

- **DRY:** Template system avoids duplicating agent instructions
- **YAGNI:** No features beyond core orchestration needs
- **TDD:** Would add tests if this were production infrastructure
- **Frequent commits:** Each task is one commit

## Estimated Timeline

- **Phase 1:** 20-30 minutes
- **Phase 2:** 30-40 minutes
- **Phase 3:** 20-30 minutes
- **Total:** 70-100 minutes

## Dependencies

- Node.js (for orchestrator script)
- Claude Code (for running agents)
- Git (for version control)
- Project must be in git repo

## Future Enhancements

Not in scope for initial implementation, but could be added later:

- Progress tracking across all agents
- Automated testing of optimizations
- Performance benchmarking before/after
- Consolidated report across all pages
- CI/CD integration
