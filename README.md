# Syntax Labs - AI-Powered Options Trading Platform

<div align="center">
  <img src="react_native_space/assets/images/app-icon.png" alt="Syntax Labs Logo" width="120" />
  <p><strong>AI-Powered Options Intelligence</strong></p>
  <p>
    <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native" />
    <img src="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
  </p>
</div>

---

## 🚀 Overview

Syntax Labs is a **production-grade mobile trading platform** that combines real-time market data with AI-powered options strategy recommendations. The app leverages a multi-model AI committee (GPT-4o, Claude 3.5 Sonnet, Gemini 2.0 Flash) to provide high-confidence trading picks.

### ✨ Key Features

- **🤖 Multi-Model AI Committee**: Consensus-based recommendations from 3 advanced LLMs
- **📊 Real-Time Market Scanner**: Analyzes 11 data APIs every 15 minutes during market hours
- **💹 Smart Trading Picks**: Tinder-style swipe interface for trade ideas (left = pass, right = add to watchlist, up = execute)
- **🔗 9 Broker Integrations**: Robinhood, TD Ameritrade, Webull, E*TRADE, Interactive Brokers, Fidelity, Charles Schwab, Tastytrade, TradeStation
- **🎓 Strategy Education**: In-depth guides for 7 options strategies (LC, LP, CCS, PCS, IC, Straddle, Strangle)
- **📱 Push Notifications**: Instant alerts for high-confidence picks (≥80% AI score)
- **📈 Analytics Dashboard**: Track user engagement, trades, and platform metrics
- **👨‍💼 Admin Panel**: Real-time monitoring of scanner performance and user activity

---

## 🛠️ Tech Stack

### Frontend (Mobile App)
- **Framework**: React Native with Expo SDK 52
- **Language**: TypeScript (strict mode)
- **UI Library**: react-native-paper (Material Design 3)
- **Navigation**: expo-router (file-based routing)
- **State Management**: React Context + Custom Hooks
- **Animations**: react-native-reanimated, Moti, expo-linear-gradient
- **Icons**: @expo/vector-icons
- **Storage**: expo-secure-store (mobile), localStorage (web)

### Backend (API)
- **Framework**: NestJS 10
- **Language**: TypeScript (strict mode)
- **Database**: PostgreSQL 14+ with Prisma ORM
- **Authentication**: JWT with bcrypt
- **File Storage**: AWS S3 (presigned URLs, multipart uploads)
- **API Documentation**: Swagger/OpenAPI 3.0
- **HTTP Client**: Axios with interceptors

### AI & Market Data
- **AI Models**: 
  - OpenAI GPT-4o
  - Anthropic Claude 3.5 Sonnet
  - Google Gemini 2.0 Flash
- **Market Data Providers** (11 APIs):
  - TAAPI.io (Technical Analysis)
  - Financial Modeling Prep (FMP)
  - ORATS (Options Data)
  - Unusual Whales (Flow)
  - Finnhub (Real-time)
  - StockTwits (Sentiment)
  - Polygon.io (Market Data)
  - FRED (Economic Data)
  - Alpha Vantage (Historical)
  - Benzinga (News)
  - Tradier (Brokerage)

### DevOps
- **Deployment**: Fly.io (backend), EAS Build (mobile)
- **CI/CD**: GitHub Actions
- **Cron Jobs**: External scheduler (EasyCron or GitHub Actions)
- **Monitoring**: Fly.io metrics, custom analytics
- **Database Backups**: Automated daily backups

---

## 📦 Project Structure

```
Syntax_Labs/
├── nodejs_space/                    # Backend API
│   ├── src/
│   │   ├── ai-committee/           # Multi-model AI consensus system
│   │   ├── scanner/                # Market scanner (runs every 15 min)
│   │   ├── picks/                  # Trading picks CRUD
│   │   ├── positions/              # User positions tracking
│   │   ├── strategies/             # Strategy education content
│   │   ├── auth/                   # JWT authentication
│   │   ├── analytics/              # Event tracking system
│   │   ├── admin/                  # Admin dashboard endpoints
│   │   ├── lib/                    # Utilities (S3, AWS config)
│   │   └── main.ts                 # App entry point
│   ├── prisma/
│   │   └── schema.prisma           # Database schema
│   ├── Dockerfile                   # Production container
│   ├── fly.toml                     # Fly.io config
│   └── package.json
│
├── react_native_space/             # Mobile App
│   ├── app/
│   │   ├── (tabs)/                # Bottom tab navigation
│   │   │   ├── index.tsx          # Home (swipe picks)
│   │   │   ├── positions.tsx      # User positions
│   │   │   ├── education.tsx      # Strategy guides
│   │   │   └── settings.tsx       # User settings
│   │   ├── auth/                  # Authentication screens
│   │   │   ├── login.tsx
│   │   │   └── signup.tsx
│   │   ├── education/             # Strategy detail screens
│   │   ├── position-details/      # Trade details screen
│   │   ├── _layout.tsx            # Root layout
│   │   └── index.tsx              # Landing screen
│   ├── components/                # Reusable UI components
│   ├── services/                  # API client
│   ├── hooks/                     # Custom hooks (useAnalytics, etc.)
│   ├── utils/                     # Helper functions
│   ├── constants/                 # App constants
│   ├── assets/                    # Images, fonts, icon, splash
│   ├── app.json                   # Expo config
│   └── package.json
│
├── .github/
│   └── workflows/
│       ├── deploy.yml             # Auto-deploy to Fly.io on push
│       ├── scanner.yml            # Scheduled scanner job (every 15 min)
│       └── test.yml               # Run tests on PR
│
├── docs/
│   ├── FLY_IO_DEPLOYMENT_GUIDE.md
│   ├── FLY_IO_MIGRATION_CHECKLIST.md
│   ├── GITHUB_SETUP_GUIDE.md
│   ├── FEATURE_RECOMMENDATIONS.md
│   ├── QA_AUDIT_REPORT.md
│   └── FINAL_DEPLOYMENT_SUMMARY.md
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- Yarn package manager
- PostgreSQL 14+
- Expo CLI: `npm install -g expo-cli`
- AWS account (for S3 file storage)
- API keys for 11 market data providers

### 1. Backend Setup

```bash
cd nodejs_space

# Install dependencies
yarn install

# Create .env file
cat > .env << 'EOF'
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/syntax_labs"

# Auth
JWT_SECRET="your-super-secret-jwt-key"

# AI
ABACUSAI_API_KEY="your-abacus-api-key"

# AWS S3
AWS_ACCESS_KEY_ID="your-aws-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret"
AWS_REGION="us-east-1"
AWS_BUCKET_NAME="your-bucket-name"
AWS_FOLDER_PREFIX="syntax-labs/"

# Market Data APIs (get from respective providers)
ALPHA_VANTAGE_API_KEY=""
BENZINGA_API_KEY=""
FINNHUB_API_KEY=""
FMP_API_KEY=""
FRED_API_KEY=""
ORATS_API_KEY=""
POLYGON_API_KEY=""
STOCKTWITS_ACCESS_TOKEN=""
TAAPI_API_KEY=""
TRADIER_API_KEY=""
UNUSUAL_WHALES_API_KEY=""
EOF

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed

# Start development server
yarn start:dev

# API will be running at http://localhost:3000
# Swagger docs at http://localhost:3000/api-docs
```

### 2. Mobile App Setup

```bash
cd react_native_space

# Install dependencies
yarn install

# Create .env file
echo "EXPO_PUBLIC_API_URL=http://localhost:3000/" > .env

# Start Expo development server
yarn expo start

# Options:
# - Press 'w' for web preview
# - Press 'a' for Android emulator
# - Press 'i' for iOS simulator
# - Scan QR code with Expo Go app on your phone
```

---

## 🌐 Deployment

### Backend to Fly.io

See [FLY_IO_DEPLOYMENT_GUIDE.md](docs/FLY_IO_DEPLOYMENT_GUIDE.md) for complete instructions.

```bash
cd nodejs_space

# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Create Postgres database
fly postgres create --name syntax-labs-db

# Deploy app
fly deploy

# Run migrations
fly ssh console -C "npx prisma migrate deploy"
```

**Production URL**: `https://syntax-labs-api.fly.dev`  
**Swagger Docs**: `https://syntax-labs-api.fly.dev/api-docs`

### Mobile App (EAS Build)

```bash
cd react_native_space

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure EAS
eas build:configure

# Build Android APK
eas build --platform android --profile production

# Build iOS for TestFlight
eas build --platform ios --profile production
eas submit --platform ios
```

---

## 🧪 Testing

### Backend Tests
```bash
cd nodejs_space

# Unit tests
yarn test

# E2E tests
yarn test:e2e

# Test coverage
yarn test:cov
```

### Frontend Tests
```bash
cd react_native_space

# TypeScript check
yarn tsc --noEmit

# Lint
yarn lint
```

---

## 📊 AI Committee System

### How It Works

1. **Scanner runs every 15 minutes** during market hours (9:30 AM - 4:00 PM ET)
2. **Fetches data** from 11 market APIs for top 50 stocks by volume
3. **Sends to AI Committee**:
   - GPT-4o analyzes and votes
   - Claude 3.5 Sonnet analyzes and votes
   - Gemini 2.0 Flash analyzes and votes
4. **Calculates consensus**:
   - Weighted average of confidence scores
   - Agreement percentage (33%, 66%, or 100%)
   - +10 AI score bonus for unanimous votes
5. **Creates picks** with AI score ≥60, success rate ≥65%
6. **Sends push notifications** for picks with AI score ≥80%

### Example Committee Vote

```json
{
  "symbol": "AAPL",
  "consensusStrategy": "Long Call",
  "aiScore": 88,
  "agreement": "100%",
  "votes": [
    {
      "model": "gpt-4o",
      "strategy": "Long Call",
      "confidence": 85,
      "reasoning": "Strong bullish momentum with RSI at 58..."
    },
    {
      "model": "claude-3-5-sonnet",
      "strategy": "Long Call",
      "confidence": 87,
      "reasoning": "Breakout above resistance at $175..."
    },
    {
      "model": "gemini-2.0-flash",
      "strategy": "Long Call",
      "confidence": 82,
      "reasoning": "High call volume with positive gamma..."
    }
  ]
}
```

---

## 📈 Analytics & Admin

### Analytics Events Tracked
- **User Actions**: Login, signup, swipe (left/right/up), position creation
- **Screen Views**: Home, positions, education, settings
- **Broker Opens**: Track which brokers users prefer
- **Platform**: iOS, Android, Web breakdown
- **Session Metrics**: Duration, engagement rate

### Admin Dashboard Endpoints
- `GET /admin/overview` - Users, picks, positions, engagement summary
- `GET /admin/scanner-stats` - AI performance, strategy breakdown, daily picks
- `GET /admin/user-activity` - Recent users, top traders

**Access**: Restricted to `john@doe.com` (demo account). Implement proper RBAC for production.

---

## 🔐 Default Test Account

**Email**: `john@doe.com`  
**Password**: `johndoe123`  
**Role**: Admin

⚠️ **Security Note**: Change this in production!

---

## 📚 Documentation

- **[Deployment Guide](docs/FLY_IO_DEPLOYMENT_GUIDE.md)** - Complete Fly.io setup
- **[Migration Checklist](docs/FLY_IO_MIGRATION_CHECKLIST.md)** - Step-by-step migration
- **[GitHub Setup](docs/GITHUB_SETUP_GUIDE.md)** - Repository configuration
- **[Feature Roadmap](docs/FEATURE_RECOMMENDATIONS.md)** - Future enhancements (50+ pages)
- **[QA Audit](docs/QA_AUDIT_REPORT.md)** - Production readiness assessment
- **[Deployment Summary](docs/FINAL_DEPLOYMENT_SUMMARY.md)** - Current state overview

---

## 🗺️ Roadmap

### Phase 1 (Weeks 1-2)
- [ ] Multi-Model Consensus Visualizer
- [ ] Smart Alerts with customizable triggers
- [ ] Scanner Heatmap (sector/strategy distribution)

### Phase 2 (Weeks 3-4)
- [ ] Trade Journal with AI insights
- [ ] Portfolio Risk Analyzer
- [ ] Dark Pools Integration

### Phase 3 (Month 2)
- [ ] Real-Time Options Flow
- [ ] Backtesting Engine
- [ ] Win Rate Predictor (ML model)

### Phase 4 (Month 3)
- [ ] Social Trading Feed
- [ ] AI Trade Coach (conversational)
- [ ] Macro Dashboard (Fed, inflation, yields)

See [FEATURE_RECOMMENDATIONS.md](docs/FEATURE_RECOMMENDATIONS.md) for full roadmap.

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork the repo** and create a feature branch
2. **Write tests** for new features
3. **Follow TypeScript strict mode** conventions
4. **Update documentation** for API changes
5. **Submit a PR** with clear description

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

---

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- Built with ❤️ using **Abacus AI Agent**
- Market data provided by **11 premium APIs**
- AI models by **OpenAI**, **Anthropic**, and **Google**
- UI inspired by **Apple Human Interface Guidelines**
- Backend framework: **NestJS**
- Mobile framework: **Expo**

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/Syntax_Labs/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/Syntax_Labs/discussions)
- **Email**: support@syntaxlabs.com (if applicable)

---

## 🌟 Star History

If you find this project useful, please consider giving it a ⭐!

---

<div align="center">
  <p><strong>Made with ⚡ by Syntax Labs</strong></p>
  <p>
    <a href="https://syntaxlabs.com">Website</a> •
    <a href="https://twitter.com/syntaxlabs">Twitter</a> •
    <a href="https://discord.gg/syntaxlabs">Discord</a>
  </p>
</div>
