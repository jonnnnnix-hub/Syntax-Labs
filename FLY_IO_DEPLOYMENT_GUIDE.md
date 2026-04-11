# Syntax Labs - Fly.io Deployment Guide

## Overview
This guide walks you through deploying the Syntax Labs trading app backend to Fly.io with PostgreSQL database, environment variables, and automated cron jobs.

---

## Prerequisites

1. **Fly.io Account**: Sign up at https://fly.io
2. **Fly CLI**: Install the CLI tool
   ```bash
   # macOS/Linux
   curl -L https://fly.io/install.sh | sh
   
   # Windows
   iwr https://fly.io/install.ps1 -useb | iex
   ```
3. **Authenticate**:
   ```bash
   fly auth login
   ```

---

## Part 1: Database Setup

### 1.1 Create PostgreSQL Database
```bash
cd nodejs_space

# Create a new Postgres cluster
fly postgres create --name syntax-labs-db --region iad --initial-cluster-size 1

# Note the credentials displayed - save them securely!
# You'll see:
# - Username: postgres
# - Password: <generated-password>
# - Hostname: syntax-labs-db.internal
# - Connection string: postgres://postgres:<password>@syntax-labs-db.internal:5432
```

### 1.2 Attach Database to App
```bash
# This will automatically set DATABASE_URL secret
fly postgres attach syntax-labs-db --app syntax-labs-api
```

---

## Part 2: Backend API Deployment

### 2.1 Initialize Fly App
```bash
cd nodejs_space

# Launch the app (this uses fly.toml config)
fly launch --no-deploy

# When prompted:
# - App name: syntax-labs-api
# - Region: iad (US East)
# - PostgreSQL: Skip (we already created it)
# - Redis: No
```

### 2.2 Configure Environment Secrets
```bash
# Set all required environment variables
fly secrets set \
  NODE_ENV=production \
  JWT_SECRET="<your-jwt-secret>" \
  ABACUSAI_API_KEY="<your-abacus-api-key>" \
  AWS_BUCKET_NAME="<your-s3-bucket>" \
  AWS_FOLDER_PREFIX="syntax-labs/" \
  ALPHA_VANTAGE_API_KEY="<key>" \
  BENZINGA_API_KEY="<key>" \
  FINNHUB_API_KEY="<key>" \
  FMP_API_KEY="<key>" \
  FRED_API_KEY="<key>" \
  ORATS_API_KEY="<key>" \
  POLYGON_API_KEY="<key>" \
  STOCKTWITS_ACCESS_TOKEN="<token>" \
  TAAPI_API_KEY="<key>" \
  TRADIER_API_KEY="<key>" \
  UNUSUAL_WHALES_API_KEY="<key>"

# Set AWS credentials (required for S3)
fly secrets set \
  AWS_ACCESS_KEY_ID="<your-access-key>" \
  AWS_SECRET_ACCESS_KEY="<your-secret-key>" \
  AWS_REGION="us-east-1"
```

### 2.3 Run Database Migrations
```bash
# Deploy the app first
fly deploy

# SSH into the machine and run migrations
fly ssh console

# Inside the SSH session:
cd /app
npx prisma migrate deploy
exit
```

### 2.4 Seed Database (Optional)
```bash
# If you have a seed script
fly ssh console -C "cd /app && npx prisma db seed"
```

---

## Part 3: Custom Domain Setup

### 3.1 Add Custom Domain
```bash
# Add your domain
fly certs add api.syntaxlabs.com

# Get the IP addresses to configure DNS
fly ips list

# You'll see:
# - IPv4: <some-ip>
# - IPv6: <some-ipv6>
```

### 3.2 Configure DNS
In your domain registrar (Namecheap, Cloudflare, etc.), add:
```
A     api.syntaxlabs.com    <IPv4-from-fly>
AAAA  api.syntaxlabs.com    <IPv6-from-fly>
```

### 3.3 Verify Certificate
```bash
fly certs check api.syntaxlabs.com
```

---

## Part 4: Automated Cron Jobs

Fly.io doesn't have built-in cron. Use one of these options:

### Option A: Fly Machines (Recommended)
```bash
# Create a separate machine for scheduled tasks
fly machine run \
  --name syntax-labs-scanner \
  --app syntax-labs-api \
  --schedule "*/15 9-16 * * 1-5" \
  --region iad \
  --entrypoint "node" \
  --command "dist/src/cron/scanner.js"
```

### Option B: External Cron Service (EasyCron, cron-job.org)
1. Sign up at https://www.easycron.com
2. Create a new cron job:
   - **URL**: `https://api.syntaxlabs.com/scanner/run`
   - **Schedule**: `*/15 9-16 * * 1-5`
   - **Headers**: `Authorization: Bearer <your-jwt-token>`

### Option C: GitHub Actions (Free)
Create `.github/workflows/scanner.yml`:
```yaml
name: AI Scanner Cron
on:
  schedule:
    - cron: '*/15 9-16 * * 1-5'  # Every 15 min, 9am-4pm ET, Mon-Fri
  workflow_dispatch:  # Manual trigger

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Scanner
        run: |
          curl -X POST https://api.syntaxlabs.com/scanner/run \
            -H "Authorization: Bearer ${{ secrets.JWT_TOKEN }}" \
            -H "Content-Type: application/json"
```

---

## Part 5: Scaling & Monitoring

### 5.1 Scale Machines
```bash
# Scale to 2 machines for high availability
fly scale count 2

# Increase memory if needed
fly scale memory 2048  # 2GB RAM

# Auto-scale based on load
fly autoscale set min=1 max=4
```

### 5.2 Monitor Logs
```bash
# Real-time logs
fly logs

# Filter by severity
fly logs --severity error

# Follow specific machine
fly logs -i <machine-id>
```

### 5.3 Metrics Dashboard
```bash
# Open Fly.io dashboard
fly dashboard

# View metrics in terminal
fly status
fly checks list
```

---

## Part 6: CI/CD with GitHub Actions

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Fly.io

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  deploy:
    name: Deploy Backend
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Flyctl
        uses: superfly/flyctl-actions/setup-flyctl@master
      
      - name: Deploy to Fly.io
        run: flyctl deploy --remote-only
        env:
          FLY_API_TOKEN: ${{ secrets.FLY_API_TOKEN }}
        working-directory: ./nodejs_space
```

**Setup**:
1. Get Fly API token: `fly auth token`
2. Add to GitHub Secrets: Settings → Secrets → New secret
   - Name: `FLY_API_TOKEN`
   - Value: `<your-token>`

---

## Part 7: Mobile App Configuration

### 7.1 Update API URL
In `/react_native_space/.env`:
```bash
EXPO_PUBLIC_API_URL=https://api.syntaxlabs.com/
```

### 7.2 Rebuild Mobile App
```bash
cd react_native_space

# Update dependencies
yarn install

# Build APK/AAB (via Abacus AI UI)
# Click Deploy → Build Mobile App → Android (APK/AAB)

# Publish to TestFlight (iOS)
# Click Deploy → Publish to App Store
```

---

## Part 8: Database Backups

### 8.1 Automated Backups
```bash
# Fly.io automatically backs up Postgres daily
# Retention: 7 days (free tier), 30 days (paid)

# List backups
fly postgres backup list -a syntax-labs-db
```

### 8.2 Manual Backup
```bash
# Create backup
fly postgres backup create -a syntax-labs-db

# Restore from backup
fly postgres backup restore <backup-id> -a syntax-labs-db
```

### 8.3 Export to Local
```bash
# Get connection string
fly postgres connect -a syntax-labs-db

# Dump database
pg_dump $DATABASE_URL > syntax_labs_backup.sql

# Restore locally
psql $LOCAL_DATABASE_URL < syntax_labs_backup.sql
```

---

## Part 9: Troubleshooting

### 9.1 App Won't Start
```bash
# Check deployment status
fly status

# View logs
fly logs --severity error

# SSH into machine
fly ssh console
cd /app
node dist/src/main.js  # Run manually to see errors
```

### 9.2 Database Connection Issues
```bash
# Verify DATABASE_URL secret
fly secrets list

# Test connection from app
fly ssh console
psql $DATABASE_URL -c "SELECT 1;"
```

### 9.3 High Memory Usage
```bash
# Check metrics
fly dashboard

# Scale up memory
fly scale memory 2048

# Restart app
fly apps restart syntax-labs-api
```

### 9.4 Slow Response Times
```bash
# Check machine location
fly status

# Deploy to multiple regions
fly regions add iad lax fra  # US East, West, Europe
fly scale count 3
```

---

## Part 10: Cost Optimization

### Free Tier Limits (Fly.io)
- **Compute**: 3 shared-cpu-1x VMs (256MB RAM each)
- **Storage**: 3GB total volume storage
- **Database**: 1 shared-cpu Postgres (256MB RAM, 1GB storage)
- **Bandwidth**: 100GB outbound/month

### Recommendations
- **Start with 1 machine** (1GB RAM) → ~$10/month
- **Postgres**: Shared instance → Free (or dedicated $15/month)
- **Autoscale**: Min 1, Max 2 (only scales under load)
- **Use CDN**: Serve static assets via Cloudflare (free)

---

## Quick Reference Commands

```bash
# Deploy
fly deploy

# Logs
fly logs

# SSH
fly ssh console

# Status
fly status

# Scale
fly scale count 2
fly scale memory 2048

# Secrets
fly secrets list
fly secrets set KEY=value

# Database
fly postgres connect -a syntax-labs-db
fly postgres backup list -a syntax-labs-db

# Restart
fly apps restart syntax-labs-api

# Open app
fly open
fly open /api-docs  # Swagger docs
```

---

## Production Checklist

- [ ] Database created and attached
- [ ] All environment secrets configured
- [ ] Migrations deployed successfully
- [ ] Health check endpoint responding
- [ ] Custom domain configured with SSL
- [ ] Cron jobs set up (scanner runs every 15 min)
- [ ] Monitoring and alerts configured
- [ ] Backup strategy in place
- [ ] CI/CD pipeline working
- [ ] Mobile app pointing to production API
- [ ] Load testing completed
- [ ] Security audit passed

---

## Support

- **Fly.io Docs**: https://fly.io/docs/
- **Community Forum**: https://community.fly.io/
- **Status Page**: https://status.flyio.net/

---

**Your app will be live at**: `https://syntax-labs-api.fly.dev` (or your custom domain)

**Swagger Docs**: `https://api.syntaxlabs.com/api-docs`

🚀 **Happy deploying!**
