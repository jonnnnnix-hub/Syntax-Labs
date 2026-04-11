# Syntax Labs - GitHub Repository Setup Guide

## Overview
This guide helps you create a GitHub repository for Syntax Labs and push your code from the Abacus AI environment.

---

## Prerequisites

1. **GitHub Account**: Sign up at https://github.com
2. **GitHub CLI** (optional but recommended): Install from https://cli.github.com

---

## Method 1: Using GitHub CLI (Recommended)

### Step 1: Install GitHub CLI

**On macOS:**
```bash
brew install gh
```

**On Windows:**
```bash
winget install --id GitHub.cli
```

**On Linux:**
```bash
sudo apt install gh  # Debian/Ubuntu
sudo dnf install gh  # Fedora
```

### Step 2: Authenticate
```bash
gh auth login

# Follow prompts:
# - What account: GitHub.com
# - Protocol: HTTPS
# - Authenticate: Login with browser
```

### Step 3: Download Project Files
1. In Abacus AI Agent UI, click **"Files"** button (top-right)
2. Download the entire `flowedge_mobile_app` folder
3. Extract to your local machine

### Step 4: Create Repository
```bash
cd flowedge_mobile_app

# Initialize git (if not already done)
git init

# Create .gitignore
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
.pnp
.pnp.js
yarn-error.log

# Environment
.env
.env.local
.env.*.local

# Build output
dist/
build/
.deploy/
.next/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
logs/
*.log

# Testing
coverage/
.nyc_output/

# Expo
.expo/
.expo-shared/
web-build/

# React Native
*.jks
*.p8
*.p12
*.key
*.mobileprovision
*.orig.*

# Database
*.sqlite
*.sqlite3
*.db
EOF

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Syntax Labs - AI-Powered Options Trading Platform

- React Native mobile app with Expo
- NestJS backend API
- PostgreSQL database with Prisma ORM
- Multi-model AI committee (GPT-4o, Claude 3.5, Gemini 2.0)
- 9 broker integrations
- 7 options strategies
- Real-time market scanner
- Analytics and admin dashboard
- Push notifications"

# Create GitHub repo and push
gh repo create Syntax_Labs --private --source=. --remote=origin --push

# If you want it public instead:
# gh repo create Syntax_Labs --public --source=. --remote=origin --push
```

### Step 5: Verify
```bash
# Open repo in browser
gh repo view --web

# Check remote
git remote -v
# Should show:
# origin  https://github.com/<your-username>/Syntax_Labs.git (fetch)
# origin  https://github.com/<your-username>/Syntax_Labs.git (push)
```

---

## Method 2: Using GitHub Web Interface

### Step 1: Download Project Files
1. In Abacus AI Agent UI, click **"Files"** button
2. Download `flowedge_mobile_app` folder
3. Extract to your local machine

### Step 2: Create Repository on GitHub
1. Go to https://github.com/new
2. Fill in:
   - **Repository name**: `Syntax_Labs`
   - **Description**: `AI-Powered Options Trading Platform - React Native + NestJS`
   - **Visibility**: Private (or Public)
   - **Initialize**: Do NOT check "Add README" (we already have one)
3. Click **"Create repository"**

### Step 3: Push Code
```bash
cd flowedge_mobile_app

# Initialize git
git init

# Create .gitignore (copy from Method 1 above)

# Add files
git add .
git commit -m "Initial commit: Syntax Labs trading platform"

# Add remote (replace <username> with your GitHub username)
git remote add origin https://github.com/<username>/Syntax_Labs.git

# Push to main branch
git branch -M main
git push -u origin main
```

### Step 4: Verify
Open https://github.com/`<username>`/Syntax_Labs in your browser

---

## Repository Structure

Your GitHub repo will have this structure:
```
Syntax_Labs/
├── nodejs_space/                    # Backend API
│   ├── src/
│   │   ├── ai-committee/           # Multi-model AI system
│   │   ├── scanner/                # Market scanner
│   │   ├── picks/                  # Trading picks
│   │   ├── positions/              # User positions
│   │   ├── strategies/             # Strategy education
│   │   ├── auth/                   # Authentication
│   │   ├── analytics/              # Event tracking
│   │   ├── admin/                  # Admin dashboard
│   │   └── main.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── Dockerfile
│   ├── fly.toml
│   └── package.json
│
├── react_native_space/             # Mobile App
│   ├── app/
│   │   ├── (tabs)/                # Tab navigation
│   │   ├── auth/                  # Login/Signup
│   │   ├── education/             # Strategy guides
│   │   ├── position-details/      # Trade details
│   │   ├── _layout.tsx
│   │   └── index.tsx
│   ├── components/                # Reusable components
│   ├── services/                  # API client
│   ├── hooks/                     # Custom hooks
│   ├── utils/                     # Utilities
│   ├── constants/                 # App constants
│   ├── assets/                    # Images, fonts
│   ├── app.json
│   └── package.json
│
├── docs/
│   ├── FLY_IO_DEPLOYMENT_GUIDE.md
│   ├── FLY_IO_MIGRATION_CHECKLIST.md
│   ├── FEATURE_RECOMMENDATIONS.md
│   ├── QA_AUDIT_REPORT.md
│   └── FINAL_DEPLOYMENT_SUMMARY.md
│
├── .github/
│   └── workflows/
│       ├── deploy.yml             # Auto-deploy to Fly.io
│       └── scanner.yml            # Scheduled scanner job
│
├── .gitignore
└── README.md
```

---

## Create Professional README

Create `README.md` in the root:

```bash
cat > README.md << 'EOF'
# Syntax Labs - AI-Powered Options Trading Platform

<div align="center">
  <img src="react_native_space/assets/images/app-icon.png" alt="Syntax Labs Logo" width="120" />
  <p><strong>AI-Powered Options Intelligence</strong></p>
  <p>
    <a href="https://github.com/yourusername/Syntax_Labs/stargazers"><img src="https://img.shields.io/github/stars/yourusername/Syntax_Labs" alt="Stars" /></a>
    <a href="https://github.com/yourusername/Syntax_Labs/blob/main/LICENSE"><img src="https://img.shields.io/github/license/yourusername/Syntax_Labs" alt="License" /></a>
    <a href="https://opengraph.githubassets.com/562309871377c260f32dd3b2ac95e79a94da58160a333110d4a527a8256f2fd6/heipei/github-commit-badge"><img src="https://img.shields.io/github/last-commit/yourusername/Syntax_Labs" alt="Last Commit" /></a>
  </p>
</div>

---

## 🚀 Overview

Syntax Labs is a production-grade mobile trading platform that combines real-time market data with AI-powered options strategy recommendations. Built with React Native (Expo) and NestJS.

### Key Features

- **🤖 Multi-Model AI Committee**: GPT-4o, Claude 3.5 Sonnet, Gemini 2.0 Flash consensus
- **📊 Real-Time Scanner**: 11 data APIs, scans every 15 minutes during market hours
- **💹 Smart Picks**: Tinder-style swipe interface for trade ideas
- **🔗 9 Broker Integrations**: Robinhood, TD Ameritrade, Webull, E*TRADE, IB, Fidelity, Schwab, Tastytrade, TradeStation
- **🎓 Strategy Education**: 7 options strategies with examples
- **📱 Push Notifications**: High-confidence picks (≥80% AI score)
- **📈 Analytics Dashboard**: User engagement, trade tracking, platform metrics
- **👨‍💼 Admin Panel**: System monitoring, scanner stats, user activity

---

## 🛠️ Tech Stack

### Frontend (Mobile)
- **Framework**: React Native with Expo SDK 52
- **Language**: TypeScript
- **UI Library**: react-native-paper (Material Design)
- **Navigation**: expo-router (file-based)
- **State**: React Context + Hooks
- **Animations**: react-native-reanimated, Moti

### Backend (API)
- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: JWT with bcrypt
- **File Storage**: AWS S3 (presigned URLs)
- **Docs**: Swagger/OpenAPI

### AI & Data
- **LLMs**: GPT-4o, Claude 3.5 Sonnet, Gemini 2.0 Flash
- **Market Data**: TAAPI.io, FMP, ORATS, Unusual Whales, Finnhub, StockTwits, Polygon.io, FRED, Alpha Vantage, Benzinga, Tradier

---

## 📦 Installation

### Prerequisites
- Node.js 20+
- Yarn
- PostgreSQL 14+
- Expo CLI: `npm install -g expo-cli`

### Backend Setup
```bash
cd nodejs_space

# Install dependencies
yarn install

# Configure environment
cp .env.example .env
# Edit .env with your API keys and database URL

# Run migrations
npx prisma migrate dev

# Start development server
yarn start:dev
```

### Mobile App Setup
```bash
cd react_native_space

# Install dependencies
yarn install

# Configure environment
cp .env.example .env
# Set EXPO_PUBLIC_API_URL to your backend URL

# Start Expo
yarn expo start
```

---

## 🚀 Deployment

### Backend (Fly.io)
See [FLY_IO_DEPLOYMENT_GUIDE.md](docs/FLY_IO_DEPLOYMENT_GUIDE.md)

```bash
cd nodejs_space
fly deploy
```

### Mobile App (EAS Build)
```bash
cd react_native_space

# Android APK
eas build --platform android --profile production

# iOS (TestFlight)
eas build --platform ios --profile production
eas submit --platform ios
```

---

## 📖 Documentation

- [Deployment Guide](docs/FLY_IO_DEPLOYMENT_GUIDE.md)
- [Migration Checklist](docs/FLY_IO_MIGRATION_CHECKLIST.md)
- [Feature Roadmap](docs/FEATURE_RECOMMENDATIONS.md)
- [QA Audit Report](docs/QA_AUDIT_REPORT.md)

---

## 🧪 Testing

```bash
# Backend tests
cd nodejs_space
yarn test
yarn test:e2e

# Frontend tests
cd react_native_space
yarn test
```

---

## 📊 API Documentation

Swagger docs available at: `https://api.syntaxlabs.com/api-docs`

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

---

## 📄 License

MIT License - see [LICENSE](LICENSE) for details

---

## 🙏 Acknowledgments

- Built with ❤️ using Abacus AI Agent
- Market data provided by 11 premium APIs
- AI models: OpenAI, Anthropic, Google

---

<div align="center">
  <p>Made with ⚡ by Syntax Labs</p>
</div>
EOF
```

---

## Add GitHub Actions (CI/CD)

### Deploy Workflow
```bash
mkdir -p .github/workflows

cat > .github/workflows/deploy.yml << 'EOF'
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
EOF
```

### Scanner Cron Workflow
```bash
cat > .github/workflows/scanner.yml << 'EOF'
name: AI Market Scanner

on:
  schedule:
    # Every 15 minutes, 9:30 AM - 4:00 PM ET, Mon-Fri
    - cron: '*/15 13-20 * * 1-5'  # UTC time (ET + 4 hours)
  workflow_dispatch:  # Manual trigger

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Scanner
        run: |
          curl -X POST https://api.syntaxlabs.com/scanner/run \
            -H "Authorization: Bearer ${{ secrets.SCANNER_JWT_TOKEN }}" \
            -H "Content-Type: application/json" \
            --fail
EOF
```

### Add Secrets to GitHub
1. Go to your repo → **Settings** → **Secrets and variables** → **Actions**
2. Click **"New repository secret"**
3. Add:
   - `FLY_API_TOKEN`: Get from `fly auth token`
   - `SCANNER_JWT_TOKEN`: Your JWT token for scanner endpoint

---

## Repository Settings

### Recommended Settings
1. **General**:
   - ✅ Issues
   - ✅ Projects
   - ✅ Wiki (optional)
   - ✅ Discussions (optional)

2. **Branches**:
   - **Default branch**: `main`
   - **Branch protection**:
     - ✅ Require pull request reviews
     - ✅ Require status checks to pass
     - ✅ Require branches to be up to date

3. **Topics** (add these tags):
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

---

## Next Steps

1. ✅ Push code to GitHub
2. ✅ Add README and documentation
3. ✅ Set up GitHub Actions
4. [ ] Deploy to Fly.io (see FLY_IO_DEPLOYMENT_GUIDE.md)
5. [ ] Configure custom domain
6. [ ] Set up monitoring (Sentry, LogTail)
7. [ ] Add contributors
8. [ ] Create releases
9. [ ] Write CONTRIBUTING.md
10. [ ] Add LICENSE file

---

## Support

- **Issues**: https://github.com/yourusername/Syntax_Labs/issues
- **Discussions**: https://github.com/yourusername/Syntax_Labs/discussions

---

🎉 **Your repository is ready!**
