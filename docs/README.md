# Documentation Index

**Last Updated:** 2026-01-26

This directory contains all platform documentation. Each file is a single source of truth for its domain.

---

## Core Documentation

### [db.md](./db.md)
**Database & SQL Documentation**

Complete database schema, all tables, RLS policies, and RPC functions.

**Contents:**
- 10 table schemas with columns and constraints
- Relationships and foreign keys
- RLS (Row Level Security) policies
- All RPC functions (progress tracking, submissions, admin)
- Quick SQL commands for common queries

**Use this for:** Understanding data models, writing queries, debugging database issues

---

### [auth.md](./auth.md)
**Supabase Auth Documentation**

Authentication flows, role system, and RLS patterns.

**Contents:**
- Signup and login flows (8 and 7 steps respectively)
- Role system (learner/admin via email allowlist)
- 6 RLS patterns with code examples
- 10 auth edge cases with recovery patterns

**Use this for:** Understanding auth flows, troubleshooting auth issues, implementing protected routes

---

### [edge-functions.md](./edge-functions.md)
**Edge Functions Documentation**

Registry of all Supabase Edge Functions with deployment instructions.

**Contents:**
- Function registry (cloudflare-auth, flowise-chat)
- Auth context handling for each function
- Standard error patterns (400/500 responses)
- Complete deployment instructions with curl examples

**Use this for:** Deploying edge functions, understanding API boundaries

---

### [user-journeys.md](./user-journeys.md)
**User Journeys & Data Flow**

Complete execution chains for key user actions.

**Contents:**
- 3 complete execution chains:
  - Watch a Video (progress tracking)
  - Complete a Journal Entry (upsert with idempotency)
  - Complete a Task/Assignment (RPC submission flow)
- Each includes: trigger → step chain → data written → UI update → failures

**Use this for:** Understanding end-to-end flows, debugging user actions

---

## Feature Documentation

### [admin.md](./admin.md)
**Admin System Documentation**

Complete guide to the admin dashboard system.

**Contents:**
- Quick start (5 minutes)
- Admin auth flow and badge system
- Database schema (admin_users, submission_comments)
- Admin UI & features (Review Queue, User Lookup, Cohort Stats)
- Task management workflow
- All admin RPC functions
- Security model and troubleshooting

**Use this for:** Setting up admins, reviewing submissions, understanding admin features

---

### [toni.md](./toni.md)
**Toni AI Guide Documentation**

Complete Flowise integration and AI assistant documentation.

**Contents:**
- Architecture (React → Edge Function → Flowise)
- Quick start and configuration
- Context intelligence (smart task/lesson detection)
- Streaming responses (SSE implementation)
- Flowise integration details
- Troubleshooting guide

**Use this for:** Setting up Toni AI, understanding context building, debugging streaming issues

---

### [submissions.md](./submissions.md)
**Task Submission System**

Canvas-style submission system with attempt tracking.

**Contents:**
- Database schema (user_task_progress with submission_history)
- Submission types (text, file, voice)
- Submission flow (student → admin → resubmission)
- Attempt tracking (unlimited by default)
- Admin review workflow
- Code examples for all flows

**Use this for:** Understanding submission workflows, implementing new submission types

---

### [storage.md](./storage.md)
**Supabase Storage Setup**

All storage configuration for avatars and task files.

**Contents:**
- Avatar storage (public bucket, RLS policies)
- Task submission files (private bucket, admin access)
- Alternative storage options (Cloudinary, S3, etc.)
- Security best practices
- Troubleshooting guide

**Use this for:** Setting up file uploads, configuring storage buckets

---

## Configuration & Reference

### [ONBOARDING_COPY_GUIDELINES.md](./ONBOARDING_COPY_GUIDELINES.md)
**Brand Voice & Copy Standards**

THH Brand Kit v1.0 compliance for all onboarding copy.

**Contents:**
- Forbidden patterns (no exclamation marks, no "please", no gamification language)
- Approved patterns (directness, clarity, respect)
- Examples of good vs. bad copy

**Use this for:** Writing or reviewing any user-facing copy

---

### [ONBOARDING_LABEL_MAPPING.md](./ONBOARDING_LABEL_MAPPING.md)
**Onboarding UI/Database Mapping**

Mapping between UI labels and database values for onboarding screens.

**Contents:**
- Operator Status mapping
- Experience Level mapping
- Pace Commitment mapping
- Complete field reference

**Use this for:** Understanding onboarding data structure, adding new options

---

### [JOURNAL_ENHANCEMENTS.md](./JOURNAL_ENHANCEMENTS.md)
**Journal Feature Documentation**

Journal entry types and titles feature.

**Contents:**
- Reflection entries (from lesson prompts) vs. Custom entries (user-created)
- Database schema changes (title, entry_type)
- Migration instructions
- User experience flows

**Use this for:** Understanding journal system, adding new journal features

---

### [DEV_QUICK_LINKS.md](./DEV_QUICK_LINKS.md)
**Developer Quick Links**

Quick reference links for development.

**Use this for:** Finding Supabase dashboard, deployment URLs, etc.

---

## Subdirectories

### [archive/](./archive/)
Completed implementation documentation and old design docs.

### [plans/](./plans/)
Future feature design documents and implementation plans.

### [brand-audit/](./brand-audit/)
Brand compliance reports and shipping checklists.

---

## Documentation Standards

### File Naming
- Lowercase with hyphens: `my-feature.md`
- Core docs use simple names: `db.md`, `auth.md`, `admin.md`
- Feature docs use descriptive names: `submissions.md`, `storage.md`

### Structure
Each doc should include:
1. **Title** - Clear, descriptive
2. **Version & Last Updated** - Track changes
3. **Table of Contents** - For longer docs (5+ sections)
4. **Overview** - What it covers, why it exists
5. **Sections** - Organized by topic
6. **Code Examples** - Where applicable
7. **Troubleshooting** - Common issues and fixes

### Single Source of Truth
- One file per domain (no duplicates)
- Cross-reference other docs instead of repeating content
- Keep docs in sync with codebase

### Maintenance
- Update docs when code changes
- Archive outdated docs to `archive/`
- Move completed design docs to `archive/completed-plans/`

---

## Quick Reference

**Need to...**
- Understand database? → [db.md](./db.md)
- Set up admin? → [admin.md](./admin.md)
- Configure Toni AI? → [toni.md](./toni.md)
- Handle submissions? → [submissions.md](./submissions.md)
- Set up file uploads? → [storage.md](./storage.md)
- Fix auth issues? → [auth.md](./auth.md)
- Understand a user flow? → [user-journeys.md](./user-journeys.md)
- Deploy edge function? → [edge-functions.md](./edge-functions.md)
- Write onboarding copy? → [ONBOARDING_COPY_GUIDELINES.md](./ONBOARDING_COPY_GUIDELINES.md)

---

**Total Core Docs:** 12
**Subdirectories:** 3 (archive, plans, brand-audit)
**Last Audit:** 2026-01-26
