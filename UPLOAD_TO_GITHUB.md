# Quick Guide: Upload Syntax Labs to GitHub

## Method 1: Using GitHub CLI (Recommended - Easiest)

### Step 1: Install GitHub CLI

**macOS:**
```bash
brew install gh
```

**Windows:**
```bash
winget install --id GitHub.cli
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt install gh
```

**Linux (Fedora):**
```bash
sudo dnf install gh
```

### Step 2: One Command Upload

```bash
# Navigate to project folder
cd flowedge_mobile_app

# Login to GitHub
gh auth login
# Select: GitHub.com → HTTPS → Login with browser

# Initialize git (if not already done)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Syntax Labs - AI-Powered Options Trading Platform

- React Native mobile app with Expo SDK 52
- NestJS backend with PostgreSQL
- Multi-model AI committee (GPT-4o, Claude 3.5, Gemini 2.0)
- 9 broker integrations
- Real-time market scanner (15-min intervals)
- Analytics & admin dashboard
- Complete Fly.io deployment setup"

# Create repo and push (all in one command!)
gh repo create Syntax_Labs --private --source=. --remote=origin --push

# If you want it public instead:
# gh repo create Syntax_Labs --public --source=. --remote=origin --push
```

### Step 3: Verify

```bash
# Open repo in browser
gh repo view --web
```

**Done! ✅** Your repo is live at: `https://github.com/YOUR_USERNAME/Syntax_Labs`

---

## Method 2: Using GitHub Web Interface

### Step 1: Create Repo on GitHub.com

1. Go to https://github.com/new
2. Fill in:
   - **Repository name**: `Syntax_Labs`
   - **Description**: `AI-Powered Options Trading Platform - React Native + NestJS`
   - **Visibility**: Private (or Public)
   - **DO NOT** check "Initialize with README" (we already have one)
3. Click **"Create repository"**

### Step 2: Push Your Code

```bash
# Navigate to project folder
cd flowedge_mobile_app

# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Syntax Labs trading platform"

# Add remote (REPLACE <USERNAME> with your GitHub username)
git remote add origin https://github.com/<USERNAME>/Syntax_Labs.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

### Step 3: Verify

Open: `https://github.com/YOUR_USERNAME/Syntax_Labs`

---

## What Gets Uploaded

### ✅ Source Code
- `nodejs_space/` - NestJS backend API
- `react_native_space/` - React Native mobile app

### ✅ Configuration
- `.github/workflows/` - CI/CD pipelines
- `fly.toml` - Fly.io deployment config
- `Dockerfile` - Production container
- `.gitignore` - Excludes node_modules, .env, etc.

### ✅ Documentation
- `README.md` - Professional project overview
- `FLY_IO_DEPLOYMENT_GUIDE.md` - Deployment walkthrough
- `FLY_IO_MIGRATION_CHECKLIST.md` - Migration plan
- `GITHUB_SETUP_GUIDE.md` - This guide expanded
- `FEATURE_RECOMMENDATIONS.md` - Roadmap
- `QA_AUDIT_REPORT.md` - Quality audit
- `CONTRIBUTING.md` - Contribution guidelines
- `LICENSE` - MIT license

### ❌ What's Excluded (.gitignore)
- `node_modules/` - Dependencies (too large)
- `.env` files - Secrets (never commit!)
- `dist/`, `build/` - Build output
- `.DS_Store`, `.vscode/` - System files

---

## Next Steps After Upload

### 1. Set Up GitHub Actions Secrets

1. Go to your repo → **Settings** → **Secrets and variables** → **Actions**
2. Click **"New repository secret"**
3. Add these:

**For Auto-Deploy (deploy.yml):**
- Name: `FLY_API_TOKEN`
- Value: Get from `fly auth token` (after installing Fly CLI)

**For Scanner Cron (scanner.yml):**
- Name: `SCANNER_JWT_TOKEN`
- Value: Your JWT token from login endpoint

### 2. Enable GitHub Actions

1. Go to **Actions** tab in your repo
2. Click **"I understand my workflows, go ahead and enable them"**
3. Your workflows will now run automatically:
   - **deploy.yml**: Runs on every push to `main`
   - **scanner.yml**: Runs every 15 min during market hours
   - **test.yml**: Runs on pull requests

### 3. Add Topics (Tags)

1. Go to repo homepage
2. Click ⚙️ next to "About"
3. Add topics:
   - `react-native`
   - `expo`
   - `nestjs`
   - `typescript`
   - `trading`
   - `options`
   - `ai`
   - `fintech`
   - `postgresql`
   - `prisma`

### 4. Configure Branch Protection (Optional)

1. Settings → **Branches** → **Add branch protection rule**
2. Branch name pattern: `main`
3. Enable:
   - ✅ Require pull request reviews before merging
   - ✅ Require status checks to pass before merging
   - ✅ Require branches to be up to date before merging

---

## Troubleshooting

### "git: command not found"
```bash
# Install git
sudo apt install git         # Linux
brew install git              # macOS
# Windows: Download from https://git-scm.com/
```

### "Permission denied (publickey)"
```bash
# Use HTTPS instead of SSH
git remote set-url origin https://github.com/USERNAME/Syntax_Labs.git
```

### "Repository not found"
```bash
# Make sure you replaced <USERNAME> with your actual GitHub username
git remote -v  # Check current remote
git remote set-url origin https://github.com/YOUR_ACTUAL_USERNAME/Syntax_Labs.git
```

### "Updates were rejected"
```bash
# Force push (ONLY if this is the first push)
git push -u origin main --force
```

---

## Verification Checklist

- [ ] Repo created on GitHub
- [ ] All files pushed successfully
- [ ] README displays correctly
- [ ] .gitignore working (no node_modules/, .env visible)
- [ ] GitHub Actions secrets configured
- [ ] Workflows enabled
- [ ] Topics/tags added
- [ ] License file present

---

## Quick Reference

```bash
# Check git status
git status

# View commit history
git log --oneline

# Check remote
git remote -v

# Pull latest changes
git pull origin main

# Push changes
git add .
git commit -m "Your message"
git push origin main

# Create new branch
git checkout -b feature/new-feature

# Switch branches
git checkout main
```

---

**That's it! Your Syntax Labs repo is now on GitHub! 🎉**

Next: Deploy to Fly.io using `FLY_IO_DEPLOYMENT_GUIDE.md`
