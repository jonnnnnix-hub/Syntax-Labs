# Syntax Labs - Fly.io Migration Checklist

## Pre-Migration

### Environment Audit
- [ ] Export all environment variables from Abacus AI deployment
- [ ] Document all API keys and secrets
- [ ] Export current database schema: `npx prisma migrate dev --create-only --name pre_migration_snapshot`
- [ ] Backup current database: `pg_dump $DATABASE_URL > abacus_backup_$(date +%Y%m%d).sql`

### Dependencies Check
- [ ] Verify all npm packages are compatible with Fly.io
- [ ] Check Dockerfile builds locally: `docker build -t syntax-labs-test .`
- [ ] Test container: `docker run -p 3000:3000 syntax-labs-test`

---

## Migration Steps

### 1. Fly.io Setup
- [ ] Create Fly.io account
- [ ] Install Fly CLI: `curl -L https://fly.io/install.sh | sh`
- [ ] Login: `fly auth login`

### 2. Database Migration
- [ ] Create Postgres on Fly.io: `fly postgres create --name syntax-labs-db`
- [ ] Save credentials securely (password manager)
- [ ] Attach to app: `fly postgres attach syntax-labs-db --app syntax-labs-api`
- [ ] Import data:
  ```bash
  # From local backup
  fly postgres connect -a syntax-labs-db
  psql $DATABASE_URL < abacus_backup.sql
  ```

### 3. Secrets Configuration
- [ ] Set all environment variables:
  ```bash
  # Core
  fly secrets set NODE_ENV=production
  fly secrets set JWT_SECRET="..."
  fly secrets set ABACUSAI_API_KEY="..."
  
  # AWS S3
  fly secrets set AWS_ACCESS_KEY_ID="..."
  fly secrets set AWS_SECRET_ACCESS_KEY="..."
  fly secrets set AWS_REGION="us-east-1"
  fly secrets set AWS_BUCKET_NAME="..."
  fly secrets set AWS_FOLDER_PREFIX="syntax-labs/"
  
  # Market Data APIs
  fly secrets set ALPHA_VANTAGE_API_KEY="..."
  fly secrets set BENZINGA_API_KEY="..."
  fly secrets set FINNHUB_API_KEY="..."
  fly secrets set FMP_API_KEY="..."
  fly secrets set FRED_API_KEY="..."
  fly secrets set ORATS_API_KEY="..."
  fly secrets set POLYGON_API_KEY="..."
  fly secrets set STOCKTWITS_ACCESS_TOKEN="..."
  fly secrets set TAAPI_API_KEY="..."
  fly secrets set TRADIER_API_KEY="..."
  fly secrets set UNUSUAL_WHALES_API_KEY="..."
  ```
- [ ] Verify: `fly secrets list`

### 4. Deploy Backend
- [ ] Deploy: `fly deploy`
- [ ] Monitor: `fly logs`
- [ ] Check health: `curl https://syntax-labs-api.fly.dev/health`
- [ ] Verify Swagger docs: `https://syntax-labs-api.fly.dev/api-docs`

### 5. Database Migrations
- [ ] SSH into app: `fly ssh console`
- [ ] Run migrations: `npx prisma migrate deploy`
- [ ] Verify schema: `npx prisma db pull`
- [ ] Seed if needed: `npx prisma db seed`

### 6. Cron Jobs
Choose one option:

**Option A: External Service (Recommended)**
- [ ] Sign up at https://www.easycron.com
- [ ] Create job:
  - URL: `https://api.syntaxlabs.com/scanner/run`
  - Schedule: `*/15 9-16 * * 1-5`
  - Header: `Authorization: Bearer <JWT_TOKEN>`
- [ ] Test manual run

**Option B: GitHub Actions**
- [ ] Create `.github/workflows/scanner.yml`
- [ ] Add `JWT_TOKEN` to GitHub Secrets
- [ ] Test workflow dispatch

### 7. Custom Domain
- [ ] Add domain: `fly certs add api.syntaxlabs.com`
- [ ] Get IPs: `fly ips list`
- [ ] Configure DNS:
  ```
  A     api.syntaxlabs.com    <IPv4>
  AAAA  api.syntaxlabs.com    <IPv6>
  ```
- [ ] Wait for DNS propagation (5-60 min)
- [ ] Verify SSL: `fly certs check api.syntaxlabs.com`

### 8. Mobile App Update
- [ ] Update `.env` in `react_native_space`:
  ```bash
  EXPO_PUBLIC_API_URL=https://api.syntaxlabs.com/
  ```
- [ ] Test locally: `yarn expo start`
- [ ] Build new version via Abacus AI UI
- [ ] Test on real device with new API endpoint

---

## Post-Migration Verification

### API Testing
- [ ] Health check: `GET /health`
- [ ] Auth endpoints:
  - [ ] `POST /api/signup`
  - [ ] `POST /api/auth/login`
  - [ ] `GET /api/auth/me`
- [ ] Core features:
  - [ ] `GET /picks/today`
  - [ ] `POST /picks/123/swipe`
  - [ ] `GET /positions`
  - [ ] `POST /positions`
- [ ] Admin dashboard:
  - [ ] `GET /admin/overview`
  - [ ] `GET /admin/scanner-stats`
  - [ ] `GET /admin/user-activity`
- [ ] Analytics:
  - [ ] `POST /analytics/track`

### Scanner Testing
- [ ] Trigger manual scan: `POST /scanner/run`
- [ ] Verify picks created in database
- [ ] Check AI committee votes saved
- [ ] Confirm push notifications sent
- [ ] Validate strategy distribution

### Performance Testing
- [ ] Load test with 100 concurrent users
- [ ] Monitor response times: `fly logs --severity warn`
- [ ] Check memory usage: `fly status`
- [ ] Database query performance: `fly postgres connect -a syntax-labs-db`

### Mobile App Testing
- [ ] Login/Signup flow
- [ ] Swipe interface (all directions)
- [ ] Position creation
- [ ] Broker integrations (9 brokers)
- [ ] Strategy education (7 strategies)
- [ ] Settings and profile
- [ ] Push notifications
- [ ] Offline behavior

---

## Rollback Plan

### If Issues Arise
1. **Immediate rollback**:
   ```bash
   # Revert mobile app to Abacus API
   EXPO_PUBLIC_API_URL=https://flowedge-api.abacusai.app/
   ```

2. **Database rollback**:
   ```bash
   # Restore from Abacus backup
   psql $ABACUS_DATABASE_URL < abacus_backup.sql
   ```

3. **Keep Abacus deployment running** until Fly.io is fully stable

### Parallel Running (Recommended)
- Run both Abacus + Fly.io for 1-2 weeks
- A/B test with subset of users
- Monitor error rates, performance, costs
- Gradual migration: 10% → 50% → 100%

---

## Cost Comparison

### Abacus AI (Current)
- Backend hosting: $X/month
- Database: Included
- Cron jobs: Included
- **Total**: $X/month

### Fly.io (Estimated)
- **Free Tier** (Hobby):
  - 3x shared-cpu-1x (256MB) VMs: $0
  - 1GB Postgres: $0
  - 100GB bandwidth: $0
  - **Total**: $0/month ✅

- **Production Tier** (Recommended):
  - 1x shared-cpu-1x (1GB RAM): $10/month
  - Dedicated Postgres (1GB RAM, 10GB storage): $15/month
  - **Total**: $25/month

- **High Availability**:
  - 2x shared-cpu-1x (2GB RAM each): $40/month
  - Dedicated Postgres (2GB RAM, 20GB storage): $29/month
  - **Total**: $69/month

---

## Monitoring Setup

### Metrics to Track
- [ ] Response times (p50, p95, p99)
- [ ] Error rates
- [ ] Database query performance
- [ ] Memory/CPU usage
- [ ] Scanner job success rate
- [ ] API call counts
- [ ] Active users (DAU/MAU)

### Alerts to Configure
- [ ] API downtime > 1 min
- [ ] Error rate > 5%
- [ ] Memory usage > 80%
- [ ] Database connections > 90%
- [ ] Scanner job failures

### Tools
- **Fly.io Dashboard**: Built-in metrics
- **Sentry**: Error tracking
- **LogTail**: Log aggregation
- **UptimeRobot**: Uptime monitoring

---

## GitHub Repo Setup

### Repository Structure
```
Syntax_Labs/
├── nodejs_space/          # Backend API
│   ├── src/
│   ├── prisma/
│   ├── Dockerfile
│   ├── fly.toml
│   └── package.json
├── react_native_space/    # Mobile app
│   ├── app/
│   ├── components/
│   ├── app.json
│   └── package.json
├── .github/
│   └── workflows/
│       ├── deploy.yml     # CI/CD
│       └── scanner.yml    # Cron
├── docs/
│   ├── FLY_IO_DEPLOYMENT_GUIDE.md
│   ├── FEATURE_RECOMMENDATIONS.md
│   └── QA_AUDIT_REPORT.md
└── README.md
```

### Steps to Push to GitHub
```bash
cd /home/ubuntu/flowedge_mobile_app

# Initialize git (if not already)
git init

# Create .gitignore
cat > .gitignore << EOF
node_modules/
.env
.env.local
dist/
build/
.DS_Store
*.log
EOF

# Initial commit
git add .
git commit -m "Initial commit: Syntax Labs trading app"

# Create GitHub repo (manually or via CLI)
gh repo create Syntax_Labs --private --source=. --remote=origin

# Push to GitHub
git push -u origin main
```

---

## Final Verification

### ✅ Pre-Launch Checklist
- [ ] All API endpoints working
- [ ] Database migrations successful
- [ ] Mobile app connecting to Fly.io API
- [ ] Cron jobs running on schedule
- [ ] Push notifications delivered
- [ ] Admin dashboard accessible
- [ ] Analytics tracking events
- [ ] Swagger docs live
- [ ] Custom domain SSL valid
- [ ] Error monitoring active
- [ ] Backups configured
- [ ] Load testing passed
- [ ] User acceptance testing done

### 🚀 Launch Day
1. [ ] Update DNS to point to Fly.io
2. [ ] Push mobile app update to stores
3. [ ] Announce on social media
4. [ ] Monitor logs for 24 hours
5. [ ] Respond to user feedback
6. [ ] Celebrate! 🎉

---

## Emergency Contacts

- **Fly.io Support**: https://community.fly.io/
- **Database Issues**: `fly postgres connect -a syntax-labs-db`
- **App Logs**: `fly logs --severity error`
- **Status Page**: https://status.flyio.net/

---

**Estimated Migration Time**: 4-6 hours

**Downtime**: 0 (if parallel deployment used)

**Risk Level**: Low (reversible at any point)
