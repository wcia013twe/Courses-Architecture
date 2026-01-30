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
