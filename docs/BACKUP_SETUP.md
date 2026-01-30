# Database Backup System Setup Guide

Complete setup instructions for the automated Supabase database backup system.

## Overview

This backup system provides:
- **Daily backups** at midnight UTC
- **30-day retention** (automatic cleanup)
- **Weekly restore tests** to verify backup integrity
- **Cloudflare R2 storage** (zero egress fees)
- **Production-grade security** (all credentials in GitHub secrets)

## Prerequisites

### 1. Production Supabase Database (Backup Source)

You already have production Supabase credentials (commented out in `.env`). You'll need:
- Database connection string (format: `postgresql://postgres:PASSWORD@HOST:PORT/postgres`)

**Where to find it:**
1. Go to your production Supabase project dashboard
2. Navigate to: **Settings → Database**
3. Scroll to **Connection String** section
4. Copy the **Connection string** (URI format)
5. Important: Use the **full connection string** with password included

### 2. Test Supabase Database (Restore Destination)

Your current `.env` database is already the test environment. You'll need:
- Database connection string from current `.env` file

**Verification:**
```bash
# Check your current .env file
cat .env | grep VITE_SUPABASE_URL
```

### 3. Cloudflare R2 Bucket

Create a Cloudflare R2 bucket for backup storage.

**Steps:**
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to: **R2 Object Storage**
3. Click **Create bucket**
   - Bucket name: `thh-db-backups` (or your preferred name)
   - Location: Automatic (Cloudflare chooses optimal location)
4. Click **Create bucket**

**Generate API Token:**
1. In R2 section, click **Manage R2 API Tokens**
2. Click **Create API token**
3. Token configuration:
   - **Token name:** `github-actions-backup`
   - **Permissions:** Read & Write
   - **TTL:** No expiration (or 1 year if you prefer rotation)
   - **Specific buckets:** Select `thh-db-backups`
4. Click **Create API Token**
5. **IMPORTANT:** Copy and save:
   - Access Key ID
   - Secret Access Key
   - You won't be able to see the secret again!

**Note your Account ID:**
- Found in R2 dashboard URL: `https://dash.cloudflare.com/{ACCOUNT_ID}/r2`
- Or in **R2 → Settings → Account ID**

## GitHub Repository Secrets Configuration

Add the following secrets to your GitHub repository.

**Location:** Repository → Settings → Secrets and variables → Actions → New repository secret

### Required Secrets

| Secret Name | Value | Example |
|------------|-------|---------|
| `SUPABASE_DB_URL` | Production database connection string | `postgresql://postgres:PASSWORD@db.abc123xyz.supabase.co:5432/postgres` |
| `SUPABASE_TEST_DB_URL` | Test database connection string (from `.env`) | `postgresql://postgres:PASSWORD@db.def456uvw.supabase.co:5432/postgres` |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 Access Key ID | `a1b2c3d4e5f6g7h8i9j0` |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 Secret Access Key | `x1y2z3a4b5c6d7e8f9g0h1i2j3k4l5m6n7o8p9q0` |
| `R2_BUCKET_NAME` | Your R2 bucket name | `thh-db-backups` |
| `R2_ENDPOINT` | Cloudflare R2 endpoint URL | `https://1234567890abcdef.r2.cloudflaresapi.com` |

### How to Add Secrets

For each secret:
1. Go to: **Repository → Settings → Secrets and variables → Actions**
2. Click **New repository secret**
3. Enter **Name** (exactly as shown in table above)
4. Enter **Value** (paste the actual credential)
5. Click **Add secret**

### Building the R2 Endpoint URL

The R2 endpoint URL format is:
```
https://{ACCOUNT_ID}.r2.cloudflaresapi.com
```

Replace `{ACCOUNT_ID}` with your Cloudflare Account ID.

**Example:**
- Account ID: `1234567890abcdef`
- Endpoint: `https://1234567890abcdef.r2.cloudflaresapi.com`

## First-Time Testing

After configuring all secrets, test the backup system manually.

### 1. Test Backup Workflow

1. Go to: **Actions** tab in GitHub
2. Select **Backup Database** workflow (left sidebar)
3. Click **Run workflow** (top right)
4. Keep branch as `dev` (or current branch)
5. Click green **Run workflow** button
6. Wait 2-5 minutes for completion
7. **Expected:** Green checkmark ✅

**Verify in R2:**
1. Go to Cloudflare R2 dashboard
2. Open `thh-db-backups` bucket
3. Navigate to `backups/` folder
4. **Expected:** File named `supabase-backup-YYYY-MM-DD-HHMMSS.sql.gz`

### 2. Test Restore Workflow

**⚠️ WARNING:** This will **WIPE ALL DATA** in your test database!

1. Go to: **Actions** tab in GitHub
2. Select **Test Restore** workflow
3. Click **Run workflow**
4. Click green **Run workflow** button
5. Wait 3-8 minutes for completion
6. **Expected:** Green checkmark ✅

**Verify Success:**
- Check workflow logs for "✅ Restore test completed successfully"
- Review validation output (table counts, function checks)

### 3. Verify Automatic Schedule

After successful manual tests, the workflows will run automatically:
- **Backup:** Every day at 00:00 UTC
- **Restore Test:** Every Sunday at 02:00 UTC

**Check scheduled runs:**
1. Go to **Actions** tab
2. Look for workflow runs with event type: **schedule**

## Monitoring

### GitHub Actions Dashboard

**Location:** Repository → Actions tab

**What to monitor:**
- Daily backup runs should show green checkmarks
- Weekly restore tests should succeed
- Failed runs appear with red X (investigate immediately!)

### Email Notifications

Configure GitHub to email you on workflow failures:

1. Go to: **GitHub.com → Settings** (your account, not repo)
2. Navigate to: **Notifications**
3. Under **Actions**:
   - ✅ Enable "Send notifications for failed workflows"
4. Set email delivery preferences

### Slack/Discord (Optional)

To add Slack or Discord notifications:
1. Edit workflow files (`.github/workflows/backup-database.yml`)
2. Add notification step at the end
3. Use webhook URLs (stored as GitHub secrets)

Example Slack notification:
```yaml
- name: Notify Slack
  if: failure()
  run: |
    curl -X POST ${{ secrets.SLACK_WEBHOOK_URL }} \
      -H 'Content-Type: application/json' \
      -d '{"text":"❌ Database backup failed!"}'
```

## Troubleshooting

### Common Issues

#### "No backups found in R2 bucket"

**Cause:** Backup workflow hasn't run successfully yet.

**Solution:**
1. Check backup workflow logs for errors
2. Verify R2 credentials are correct
3. Ensure bucket name matches `R2_BUCKET_NAME` secret

#### "Failed to connect to database"

**Cause:** Database connection string is incorrect.

**Solution:**
1. Verify connection string format: `postgresql://postgres:PASSWORD@HOST:PORT/postgres`
2. Check that password doesn't have URL-unsafe characters (encode if needed)
3. Test connection locally: `psql "YOUR_CONNECTION_STRING" -c "SELECT 1"`

#### "Permission denied" during restore

**Cause:** RLS policies or ownership issues.

**Solution:**
- Ensure you're using service role credentials (not anon key)
- Check that test database is truly empty before restore
- Use `--no-owner --no-acl` flags in pg_dump (already configured)

#### "Restore test failed - data validation"

**Cause:** Backup may be corrupted or incomplete.

**Solution:**
1. Check backup workflow logs for errors during creation
2. Try downloading and inspecting backup manually
3. Verify production database is accessible during backup time
4. Check if backup file size is reasonable (not 0 bytes)

### Getting Help

**Logs to check:**
1. **Workflow logs:** Actions tab → Click on failed run → Expand failed step
2. **R2 bucket:** Verify files are actually being uploaded
3. **Database logs:** Supabase dashboard → Logs section

**Debugging commands:**

```bash
# Test database connection locally
psql "YOUR_DB_URL" -c "SELECT version();"

# List backups in R2
aws s3 ls s3://thh-db-backups/backups/ \
  --endpoint-url=https://YOUR_ACCOUNT_ID.r2.cloudflaresapi.com \
  --profile=YOUR_PROFILE

# Download backup manually
aws s3 cp s3://thh-db-backups/backups/supabase-backup-2026-01-28-000000.sql.gz . \
  --endpoint-url=https://YOUR_ACCOUNT_ID.r2.cloudflaresapi.com
```

## Security Best Practices

### Credentials Management

✅ **DO:**
- Store all credentials in GitHub Secrets (encrypted at rest)
- Use dedicated service accounts with minimal permissions
- Rotate R2 API tokens every 6-12 months
- Use different databases for production and testing
- Enable 2FA on Cloudflare and GitHub accounts

❌ **DON'T:**
- Never commit credentials to git (even in comments)
- Don't share R2 secret keys via email/Slack
- Don't use production database for restore testing
- Don't disable workflow concurrency limits

### Access Control

**Limit who can:**
- Access GitHub repository secrets (Settings → Collaborators)
- Manually trigger workflows (requires write access)
- Access Cloudflare R2 dashboard (Cloudflare team permissions)
- Connect to production database (Supabase dashboard → Settings → Database → Network restrictions)

### Audit Trail

**Monitor these logs:**
1. GitHub Actions workflow runs (who triggered, when, result)
2. R2 access logs (Cloudflare → Analytics & Logs)
3. Supabase database logs (connection attempts, queries)

## Cost Estimates

### Cloudflare R2

**Pricing (as of 2026):**
- Storage: $0.015 per GB/month
- Class A operations (uploads): $4.50 per million
- Class B operations (downloads): $0.36 per million
- Egress: **FREE** (zero egress fees!)

**Example costs for 30-day retention:**
- Database size: 5 GB
- Compressed backup: ~1 GB
- 30 backups stored: 30 GB × $0.015 = **$0.45/month**
- Daily uploads: 30 × $4.50/million = **negligible**
- **Total: ~$0.50/month**

### GitHub Actions

**Free tier:**
- 2,000 minutes/month for private repos
- Unlimited for public repos

**Usage estimate:**
- Backup workflow: ~3 min/day × 30 days = 90 min/month
- Restore test: ~5 min/week × 4 weeks = 20 min/month
- **Total: ~110 min/month** (well within free tier)

### Total Cost

**~$0.50/month** (just R2 storage)

## Maintenance

### Monthly Tasks

- Review failed workflow runs (if any)
- Spot-check backup file sizes for anomalies
- Verify restore tests are passing

### Quarterly Tasks

- Review retention policy (still 30 days? Need more/less?)
- Check R2 storage usage and costs
- Test emergency restore procedure manually

### Yearly Tasks

- Rotate R2 API tokens
- Review GitHub secrets and update if needed
- Update workflow dependencies (e.g., `actions/checkout@v4` → `v5`)

## Next Steps

After completing setup:

1. ✅ All 6 GitHub secrets configured
2. ✅ Manual backup test succeeded
3. ✅ Manual restore test succeeded
4. ✅ Backups visible in R2 bucket
5. ✅ Email notifications configured
6. 📄 Read [BACKUP_RECOVERY.md](./BACKUP_RECOVERY.md) for emergency procedures

You're all set! The backup system will now run automatically.
