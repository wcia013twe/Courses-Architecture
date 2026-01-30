# Phase 0 Setup Guide

## Prerequisites Checklist

- [x] Supabase project created (jnszduurxoburrfuzrlg.supabase.co)
- [x] Project credentials in .env
- [ ] Supabase CLI installed
- [ ] Connected to database
- [ ] Migration directory created

## Step 1: Install Supabase CLI

Run this command:

```bash
npm install -g supabase
```

Verify installation:

```bash
supabase --version
```

## Step 2: Link Your Project

```bash
# Login to Supabase
supabase login

# Link to your existing project
supabase link --project-ref jnszduurxoburrfuzrlg
```

When prompted, you'll need:
- **Database password** (from your Supabase dashboard → Settings → Database)

## Step 3: Create Migration Directory

```bash
# Initialize Supabase in your project
supabase init

# This creates:
# - supabase/migrations/
# - supabase/config.toml
```

## Step 4: Verify Connection

Test that you can access your database:

```bash
supabase db diff --schema public
```

This should show any existing schema differences.

## Step 5: Get Your Database Password

You need your database password from Supabase dashboard:

1. Go to: https://supabase.com/dashboard/project/jnszduurxoburrfuzrlg/settings/database
2. Scroll to "Connection String"
3. Copy the database password
4. Save it securely (you'll need it for migrations)

## Current Level Counts (for migrations)

```sql
-- We'll insert these into the levels table:
INSERT INTO levels (id, name, total_lessons, total_tasks, sequence_order) VALUES
  (1, 'Foundation', 5, 4, 1),
  (2, 'Define Your Mission', 5, 5, 2),
  (3, 'Program Design & Fundability', 0, 0, 3),
  (4, 'Legal & Business Structure', 0, 0, 4),
  (5, 'Program–Property Fit', 0, 0, 5),
  (6, 'Systems & Daily Operations', 0, 0, 6),
  (7, 'Team & Leadership Development', 0, 0, 7),
  (8, 'Launch & Outcomes', 0, 0, 8),
  (9, 'Scale & Legacy Building', 0, 0, 9);
```

## Ready to Proceed?

Once you've completed steps 1-4 above, we can start creating and running the Phase 0 migrations.

Type "ready" when you're done with the setup steps.
