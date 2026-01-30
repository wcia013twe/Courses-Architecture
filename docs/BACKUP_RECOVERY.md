# Database Backup & Recovery Procedures

Emergency procedures for restoring your Supabase production database from backups.

## 🚨 When to Use This Guide

Use these procedures if:
- **Data loss:** Critical data was accidentally deleted
- **Corruption:** Database is corrupted or inconsistent
- **Bad migration:** A migration destroyed data
- **Security incident:** Database was compromised
- **Disaster recovery:** Complete production database failure

## ⚠️ Before You Start

### Read This First

1. **Don't panic** - You have tested backups (weekly restore tests verify this)
2. **Assess the damage** - What exactly is wrong? Can you fix it without a full restore?
3. **Check timing** - Restoring will lose ALL changes since the backup timestamp
4. **Notify stakeholders** - If production, notify your team before restoring
5. **Take a snapshot** - If possible, backup the current (broken) state first

### Prerequisites

You'll need:
- [ ] Access to Cloudflare R2 dashboard or AWS CLI configured
- [ ] Supabase production database credentials (admin/service role)
- [ ] PostgreSQL client tools installed (`psql`, `pg_restore`)
- [ ] Sufficient time (restores can take 5-30 minutes depending on size)

## Recovery Options

Choose the appropriate recovery method based on your situation.

### Option 1: Partial Recovery (Recommended First)

**Use when:** A specific table or small dataset was corrupted/deleted.

**Advantage:** Minimal disruption, can restore specific data without affecting everything else.

**Process:**
1. Download backup to local machine
2. Restore backup to a temporary local database
3. Export ONLY the needed data
4. Import that data into production

See: [Partial Recovery Procedure](#partial-recovery-procedure)

### Option 2: Full Database Restore

**Use when:** Entire database is corrupted, or multiple tables are affected.

**Advantage:** Complete recovery, guaranteed consistency.

**Disadvantage:** Loses ALL data changes since backup timestamp.

See: [Full Database Restore Procedure](#full-database-restore-procedure)

### Option 3: Point-in-Time Recovery (PITR)

**Use when:** You need to restore to a specific time between backups.

**Requires:** Supabase Pro plan with PITR enabled (not included in basic backup system).

See: [Supabase PITR Documentation](https://supabase.com/docs/guides/platform/backups)

---

## Partial Recovery Procedure

### Step 1: Find and Download the Backup

**Option A: Via Cloudflare Dashboard**

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to **R2 Object Storage**
3. Click on `thh-db-backups` bucket
4. Navigate to `backups/` folder
5. Find the backup you need (format: `supabase-backup-YYYY-MM-DD-HHMMSS.sql.gz`)
6. Click **⋮** (three dots) → **Download**

**Option B: Via AWS CLI**

```bash
# List available backups (sorted by date)
aws s3 ls s3://thh-db-backups/backups/ \
  --endpoint-url=https://YOUR_ACCOUNT_ID.r2.cloudflaresapi.com \
  --recursive | sort

# Download specific backup
aws s3 cp s3://thh-db-backups/backups/supabase-backup-2026-01-28-120000.sql.gz . \
  --endpoint-url=https://YOUR_ACCOUNT_ID.r2.cloudflaresapi.com

# Download with credentials
export AWS_ACCESS_KEY_ID="your_r2_access_key"
export AWS_SECRET_ACCESS_KEY="your_r2_secret_key"
# Then run the aws s3 cp command above
```

### Step 2: Restore Backup to Local Database

**Create temporary local database:**

```bash
# Using Docker (easiest method)
docker run --name temp-postgres -e POSTGRES_PASSWORD=temp123 -p 5433:5432 -d postgres:15

# Or using local PostgreSQL
createdb temp_recovery
```

**Decompress and restore:**

```bash
# Decompress backup
gunzip supabase-backup-2026-01-28-120000.sql.gz

# Restore to local database
psql postgresql://postgres:temp123@localhost:5433/postgres < supabase-backup-2026-01-28-120000.sql

# Or if using local PostgreSQL
psql temp_recovery < supabase-backup-2026-01-28-120000.sql
```

### Step 3: Extract Specific Data

**Export specific table:**

```bash
# Export single table to CSV
psql postgresql://postgres:temp123@localhost:5433/postgres \
  -c "\COPY profiles TO 'profiles_backup.csv' CSV HEADER"

# Or export as SQL INSERT statements
pg_dump postgresql://postgres:temp123@localhost:5433/postgres \
  --table=profiles \
  --data-only \
  --column-inserts > profiles_data.sql
```

**Export specific rows:**

```sql
-- Connect to temp database
psql postgresql://postgres:temp123@localhost:5433/postgres

-- Export specific data
\COPY (SELECT * FROM profiles WHERE created_at >= '2026-01-15') TO 'recent_profiles.csv' CSV HEADER

-- Or for complex queries
\COPY (
  SELECT p.*, ulp.*
  FROM profiles p
  JOIN user_lesson_progress ulp ON p.id = ulp.user_id
  WHERE p.id = 'specific-user-id'
) TO 'user_data.csv' CSV HEADER
```

### Step 4: Import Data into Production

**⚠️ WARNING:** Test this on staging/test database first!

```bash
# Import CSV to production
psql "$PRODUCTION_DB_URL" \
  -c "\COPY profiles FROM 'profiles_backup.csv' CSV HEADER"

# Or import SQL statements
psql "$PRODUCTION_DB_URL" < profiles_data.sql
```

**Handling conflicts:**

```sql
-- If you need to REPLACE existing data (not insert)
-- Option 1: Delete old data first
DELETE FROM profiles WHERE id IN (SELECT id FROM temp_table);

-- Option 2: Use UPSERT (PostgreSQL 9.5+)
-- Modify your SQL export to use INSERT ... ON CONFLICT UPDATE
```

### Step 5: Verify Recovery

```sql
-- Connect to production
psql "$PRODUCTION_DB_URL"

-- Verify data was restored
SELECT COUNT(*) FROM profiles WHERE created_at >= '2026-01-15';

-- Check specific records
SELECT * FROM profiles WHERE id = 'recovered-user-id';

-- Verify data integrity
SELECT COUNT(DISTINCT id) FROM profiles; -- Should match expected count
```

### Step 6: Cleanup

```bash
# Remove local temporary database
docker stop temp-postgres
docker rm temp-postgres

# Or if using local PostgreSQL
dropdb temp_recovery

# Remove downloaded files
rm supabase-backup-*.sql supabase-backup-*.sql.gz
rm profiles_backup.csv profiles_data.sql
```

---

## Full Database Restore Procedure

### ⚠️ CRITICAL WARNINGS

**Before proceeding:**
- [ ] You understand this will **DELETE ALL CURRENT DATA**
- [ ] You have **notified your team** (if production)
- [ ] You have **exported/backed up the current state** (even if broken)
- [ ] You have **identified the correct backup** to restore
- [ ] You have **calculated data loss** (time between backup and now)
- [ ] You have **put the app in maintenance mode** (if production)

### Step 1: Put Application in Maintenance Mode

**Option A: Environment Variable**

Add to your hosting platform:
```
MAINTENANCE_MODE=true
```

Then update your app to show maintenance page when this is set.

**Option B: DNS/CDN**

- Point DNS to a static maintenance page
- Or use Cloudflare Workers to return maintenance page

### Step 2: Download Backup

Use the same process as Partial Recovery, Step 1.

```bash
# Download the backup you need
aws s3 cp s3://thh-db-backups/backups/supabase-backup-2026-01-28-120000.sql.gz . \
  --endpoint-url=https://YOUR_ACCOUNT_ID.r2.cloudflaresapi.com

# Verify checksum
aws s3 cp s3://thh-db-backups/backups/supabase-backup-2026-01-28-120000.sql.gz.sha256 . \
  --endpoint-url=https://YOUR_ACCOUNT_ID.r2.cloudflaresapi.com

sha256sum -c supabase-backup-2026-01-28-120000.sql.gz.sha256
```

### Step 3: Backup Current Database (Even If Broken)

**Create emergency backup of current state:**

```bash
# This might fail if database is corrupted, but try anyway
pg_dump "$PRODUCTION_DB_URL" | gzip > emergency-backup-$(date +%Y%m%d-%H%M%S).sql.gz
```

Upload to R2 for safekeeping:
```bash
aws s3 cp emergency-backup-*.sql.gz s3://thh-db-backups/emergency/ \
  --endpoint-url=https://YOUR_ACCOUNT_ID.r2.cloudflaresapi.com
```

### Step 4: Prepare Production Database

**⚠️ POINT OF NO RETURN - Data will be deleted after this step**

```bash
# Decompress backup
gunzip supabase-backup-2026-01-28-120000.sql.gz
```

**Connect to production database:**

```bash
psql "$PRODUCTION_DB_URL"
```

**Drop all tables (inside psql session):**

```sql
-- Disable foreign key checks temporarily
SET session_replication_role = replica;

-- Drop all tables
DO $$
DECLARE
    r RECORD;
BEGIN
    -- Drop all tables in public schema
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public')
    LOOP
        EXECUTE 'DROP TABLE IF EXISTS public.' || quote_ident(r.tablename) || ' CASCADE';
        RAISE NOTICE 'Dropped table: %', r.tablename;
    END LOOP;

    -- Drop all functions
    FOR r IN (SELECT proname, oidvectortypes(proargtypes) as argtypes
              FROM pg_proc INNER JOIN pg_namespace ON pg_proc.pronamespace = pg_namespace.oid
              WHERE pg_namespace.nspname = 'public')
    LOOP
        EXECUTE 'DROP FUNCTION IF EXISTS public.' || quote_ident(r.proname) || '(' || r.argtypes || ') CASCADE';
        RAISE NOTICE 'Dropped function: %', r.proname;
    END LOOP;

    -- Drop all sequences
    FOR r IN (SELECT sequence_name FROM information_schema.sequences WHERE sequence_schema = 'public')
    LOOP
        EXECUTE 'DROP SEQUENCE IF EXISTS public.' || quote_ident(r.sequence_name) || ' CASCADE';
        RAISE NOTICE 'Dropped sequence: %', r.sequence_name;
    END LOOP;
END $$;

-- Re-enable foreign key checks
SET session_replication_role = DEFAULT;

-- Exit psql
\q
```

### Step 5: Restore Backup to Production

```bash
# Restore in a single transaction (atomic - all or nothing)
psql "$PRODUCTION_DB_URL" \
  --single-transaction \
  -v ON_ERROR_STOP=1 \
  < supabase-backup-2026-01-28-120000.sql \
  2>&1 | tee restore.log
```

**Monitor restore progress:**
- Watch the output for errors
- Restore can take 5-30 minutes depending on size
- If it fails, the transaction rolls back (database stays empty)

**If restore fails:**
```bash
# Check the error in restore.log
tail restore.log

# Common issues and fixes:
# 1. "permission denied" → Use service role credentials
# 2. "role does not exist" → Expected with --no-owner flag, safe to ignore
# 3. "relation already exists" → Database wasn't properly cleaned

# If you need to retry, go back to Step 4
```

### Step 6: Verify Restoration

**Critical checks:**

```sql
-- Connect to production
psql "$PRODUCTION_DB_URL"

-- Check all critical tables exist and have data
\dt  -- List all tables

SELECT 'profiles' as table_name, COUNT(*) as row_count FROM profiles
UNION ALL
SELECT 'user_lesson_progress', COUNT(*) FROM user_lesson_progress
UNION ALL
SELECT 'user_task_progress', COUNT(*) FROM user_task_progress
UNION ALL
SELECT 'points_ledger', COUNT(*) FROM points_ledger
UNION ALL
SELECT 'user_badges', COUNT(*) FROM user_badges;

-- Verify RPC functions exist
\df  -- List all functions

-- Test a critical function (read-only test)
SELECT * FROM profiles LIMIT 1;

-- Verify RLS policies
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename;
```

**Verify Supabase features:**

1. Go to Supabase Dashboard → Table Editor
2. Check tables load correctly
3. Try running a simple query
4. Check Storage buckets still exist (they're separate from database)

### Step 7: Test Application Functionality

**Before taking out of maintenance mode:**

1. Test authentication (login/signup)
2. Test critical user flows (complete lesson, submit task)
3. Test data integrity (user points, progress, badges)
4. Check error logs for anomalies

**Staging test (if available):**
- Restore to staging environment first
- Run full test suite
- Verify everything works before production restore

### Step 8: Remove Maintenance Mode

Once verified:

**Option A: Environment Variable**
```bash
# Remove or set to false
MAINTENANCE_MODE=false
```

**Option B: DNS/CDN**
- Point DNS back to production
- Remove Cloudflare maintenance page

### Step 9: Monitor Post-Restore

**For the next 24-48 hours:**

1. Watch error logs closely
2. Monitor user reports
3. Check key metrics (signups, lesson completions, etc.)
4. Verify scheduled jobs are running
5. Check RLS policies are enforcing correctly

### Step 10: Document the Incident

**Create post-mortem:**

1. **What happened:** Root cause of data loss
2. **Timeline:** When issue occurred, when detected, when restored
3. **Data loss:** What data was lost (time range)
4. **Impact:** How many users affected, what features impacted
5. **Resolution:** How it was fixed, restore verification
6. **Prevention:** What will prevent this in the future

**Update runbook:**
- Document any lessons learned
- Update procedures if needed
- Add monitoring/alerts to prevent recurrence

---

## Common Recovery Scenarios

### Scenario 1: Accidental Table Drop

**Situation:** Someone ran `DROP TABLE profiles;` by accident.

**Solution:** Partial Recovery
1. Download most recent backup
2. Restore to local database
3. Export `profiles` table only
4. Import to production

**Time:** ~10-15 minutes

### Scenario 2: Bad Migration

**Situation:** Migration ran and corrupted data across multiple tables.

**Solution:** Full Restore
1. Put app in maintenance mode
2. Restore from backup BEFORE the migration
3. Fix the migration
4. Re-run corrected migration

**Time:** ~30-60 minutes

### Scenario 3: Data Corruption in Single Column

**Situation:** A script updated a column with wrong values.

**Solution:** Partial Recovery with SQL
1. Download backup from before the script ran
2. Restore to local database
3. Export the specific column data
4. Use SQL UPDATE to fix production

```sql
-- Example: Restore points from backup
WITH backup_data AS (
  SELECT id, points FROM backup_profiles
)
UPDATE profiles
SET points = backup_data.points
FROM backup_data
WHERE profiles.id = backup_data.id;
```

### Scenario 4: Deleted User Data

**Situation:** User requested deletion, but it was a mistake.

**Solution:** Partial Recovery for specific user
1. Download backup from before deletion
2. Restore to local database
3. Export all data for that user_id
4. Import back to production

```sql
-- Export all data for specific user
\COPY (SELECT * FROM profiles WHERE id = 'user-id') TO 'user_profile.csv' CSV HEADER
\COPY (SELECT * FROM user_lesson_progress WHERE user_id = 'user-id') TO 'user_lessons.csv' CSV HEADER
\COPY (SELECT * FROM user_task_progress WHERE user_id = 'user-id') TO 'user_tasks.csv' CSV HEADER
```

---

## Troubleshooting

### Issue: "Could not connect to database"

**Possible causes:**
- Wrong connection string
- Firewall blocking connection
- Database is down

**Solutions:**
```bash
# Test connection
psql "$PRODUCTION_DB_URL" -c "SELECT version();"

# Check if database is accessible
ping db.xxxxx.supabase.co

# Verify credentials in Supabase Dashboard
# Settings → Database → Connection string
```

### Issue: "Permission denied for table"

**Cause:** Using anon key instead of service role key.

**Solution:**
- Ensure connection string uses service role credentials
- Check Supabase Dashboard → Settings → API → service_role key
- Service role bypasses RLS policies (required for restore)

### Issue: "Restore fails with 'relation already exists'"

**Cause:** Database wasn't fully cleaned before restore.

**Solution:**
- Repeat Step 4 (drop all tables) more thoroughly
- Use CASCADE option to ensure all dependencies are dropped
- Verify all tables/functions are gone: `\dt` and `\df`

### Issue: "Backup file is corrupted"

**Symptoms:**
- gunzip fails with "invalid compressed data"
- pg_restore shows errors

**Solutions:**
```bash
# Verify checksum
sha256sum -c backup.sql.gz.sha256

# If checksum fails, re-download from R2
# Try downloading an earlier backup

# Test backup without applying
pg_restore --list backup.sql.gz
```

### Issue: "RLS policies not working after restore"

**Cause:** Policies may not have been included in backup.

**Solution:**
```bash
# Re-apply RLS policies from migration files
psql "$PRODUCTION_DB_URL" < supabase/migrations/01_create_tables.sql

# Or use Supabase Dashboard → Database → Policies
# Manually recreate policies
```

### Issue: "Storage buckets are empty"

**Important:** Supabase Storage is **separate** from PostgreSQL database!

**Solution:**
- Database backups do NOT include Storage files
- Storage buckets need separate backup (see Storage Backup section below)
- For this backup system, you need to backup Storage separately

---

## Advanced: Incremental Recovery

If you need data from multiple backups (e.g., restore most data from Day 1, but some specific records from Day 2):

```sql
-- Restore base backup first (full restore)
-- Then apply specific data from newer backup

-- Example: Restore newer user activity data
WITH recent_activity AS (
  SELECT * FROM newer_backup.user_lesson_progress
  WHERE created_at > '2026-01-28'
)
INSERT INTO user_lesson_progress
SELECT * FROM recent_activity
ON CONFLICT (user_id, lesson_id) DO UPDATE
SET completed_at = EXCLUDED.completed_at,
    points_awarded = EXCLUDED.points_awarded;
```

---

## Storage Backup (Not Included in Database Backup)

**Important:** Supabase Storage (user avatars, task submissions) is NOT backed up by these workflows.

**Manual Storage Backup:**

```bash
# Requires Supabase CLI
supabase storage download --project-ref YOUR_PROJECT_REF --bucket avatars --all

# Or use rclone (S3-compatible)
rclone sync supabase:avatars ./storage-backup/avatars
```

**Recommended:** Set up separate GitHub Action for Storage backups if needed.

---

## Emergency Contacts

**If you need help during recovery:**

1. **Supabase Support:** [support@supabase.io](mailto:support@supabase.io)
   - Dashboard → Help → Contact Support
   - Include project ref and description

2. **GitHub Issues:** Check workflow logs in Actions tab

3. **Team Escalation:**
   - [Your team contact procedure]

---

## Post-Recovery Checklist

After successful recovery:

- [ ] Database fully restored and verified
- [ ] Application tested and working
- [ ] Maintenance mode removed
- [ ] Users notified (if needed)
- [ ] Post-mortem document created
- [ ] Monitoring in place for 24-48 hours
- [ ] Backup system tested (ensure backups still work)
- [ ] Lessons learned documented
- [ ] Prevention measures implemented
- [ ] Team debriefing completed

---

## Prevention Best Practices

**To avoid needing recovery:**

1. **Test migrations** on staging before production
2. **Use transactions** for multi-statement operations
3. **Enable RLS** to prevent unauthorized data changes
4. **Audit critical operations** (add logging before destructive operations)
5. **Regular restore tests** (weekly automatic tests give confidence)
6. **User confirmations** for destructive actions in admin UI
7. **Database locks** during maintenance windows

**Migration safety:**

```sql
-- Always wrap migrations in transactions
BEGIN;

-- Your migration code here
ALTER TABLE profiles ADD COLUMN new_field TEXT;

-- Test the result
SELECT COUNT(*) FROM profiles WHERE new_field IS NULL;

-- If everything looks good, commit
COMMIT;

-- If something is wrong, rollback
-- ROLLBACK;
```

---

## Quick Reference Commands

```bash
# List available backups
aws s3 ls s3://thh-db-backups/backups/ --endpoint-url=https://ACCOUNT_ID.r2.cloudflaresapi.com

# Download backup
aws s3 cp s3://thh-db-backups/backups/FILE.sql.gz . --endpoint-url=https://ACCOUNT_ID.r2.cloudflaresapi.com

# Restore to local database
gunzip FILE.sql.gz && psql LOCAL_DB < FILE.sql

# Export table
pg_dump PROD_DB --table=TABLE_NAME --data-only > table_backup.sql

# Import table
psql PROD_DB < table_backup.sql

# Full restore
gunzip FILE.sql.gz && psql PROD_DB --single-transaction < FILE.sql
```

---

**Remember:** Practice makes perfect. Run through a test recovery on your test database quarterly to stay familiar with the process.
