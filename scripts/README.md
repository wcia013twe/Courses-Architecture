# Scripts

## Frontend Orchestrator

**File:** `frontend-orchestrator.cjs`

Orchestrates parallel frontend optimization agents to analyze and improve authenticated pages.

**Usage:**
```bash
node frontend-orchestrator.cjs
```

**See:**
- Quick Start: `QUICK_START.md`
- Full Guide: `../docs/FRONTEND_ORCHESTRATION_GUIDE.md`

## Directory Structure

```
scripts/
├── frontend-orchestrator.cjs      # Main orchestration script
├── QUICK_START.md                 # Quick reference
├── README.md                      # This file
├── templates/
│   └── agent-prompt-template.md   # Template for agent prompts
└── agent-prompts/                 # Generated prompts (gitignored)
    └── ... (created when orchestrator runs)
```
