# Syntax Labs - AI Scanner API Setup Guide

## Overview

Your mobile app now has a **powerful AI-driven options scanner** that aggregates data from 9+ sources to find high-probability trade setups. This guide will help you configure all API keys.

---

## 🆓 Free APIs (No Credit Card Required)

These APIs are **100% free** and essential for macro analysis:

### 1. FRED (Federal Reserve Economic Data)
**What it provides:** Interest rates, VIX, inflation, GDP, unemployment  
**Cost:** FREE (unlimited)

**Setup:**
1. Visit: https://fred.stlouisfed.org/docs/api/api_key.html
2. Click "Request API Key"
3. Create account → Request key → Copy key
4. Add to `.env`: `FRED_API_KEY=your_key_here`

---

### 2. Alpha Vantage
**What it provides:** News sentiment, technical indicators  
**Cost:** FREE (25 calls/day)

**Setup:**
1. Visit: https://www.alphavantage.co/support/#api-key
2. Enter your email
3. Get instant API key
4. Add to `.env`: `ALPHA_VANTAGE_API_KEY=your_key_here`

---

## 💳 Paid/Freemium APIs (You Have These)

You mentioned having these APIs - here's how to get the keys:

### 3. TAAPI.io (Technical Indicators)
**What it provides:** RSI, MACD, Bollinger Bands, EMA, etc.  
**Free Tier:** 30 calls/day

**Setup:**
1. Visit: https://taapi.io/account
2. Login → Go to "API Keys" tab
3. Copy your secret key
4. Add to `.env`: `TAAPI_API_KEY=your_key_here`

---

### 4. FMP (Financial Modeling Prep)
**What it provides:** Real-time quotes, earnings calendar, fundamentals  
**Free Tier:** 250 calls/day

**Setup:**
1. Visit: https://site.financialmodelingprep.com/developer/docs
2. Login → Dashboard → Copy API key
3. Add to `.env`: `FMP_API_KEY=your_key_here`

---

### 5. ORATS (Options Analytics)
**What it provides:** Greeks, IV rank, historical volatility  
**Cost:** Paid ($49/month)

**Setup:**
1. Visit: https://docs.orats.io/datav2-api-guide/authentication
2. Login → Settings → API Keys
3. Generate token
4. Add to `.env`: `ORATS_API_KEY=your_key_here`

---

### 6. Unusual Whales
**What it provides:** Options flow, dark pool prints, insider trades  
**Cost:** Paid ($50/month)

**Setup:**
1. Visit: https://unusualwhales.com/api_documentation
2. Login → Account Settings → API
3. Generate API key
4. Add to `.env`: `UNUSUAL_WHALES_API_KEY=your_key_here`

---

### 7. Polygon.io
**What it provides:** Real-time quotes, options chain, historical data  
**Free Tier:** 5 calls/min (delayed data)  
**Paid:** $29/month (real-time)

**Setup:**
1. Visit: https://polygon.io/dashboard/api-keys
2. Create account → Dashboard → Copy key
3. Add to `.env`: `POLYGON_API_KEY=your_key_here`

---

### 8. Finnhub
**What it provides:** News, sentiment, earnings transcripts  
**Free Tier:** 60 calls/min

**Setup:**
1. Visit: https://finnhub.io/dashboard
2. Register → Dashboard → Copy API key
3. Add to `.env`: `FINNHUB_API_KEY=your_key_here`

---

### 9. StockTwits
**What it provides:** Social sentiment, trending tickers  
**Free Tier:** 200 calls/hour

**Setup:**
1. Visit: https://api.stocktwits.com/developers/docs/authentication
2. Register app → Get access token
3. Add to `.env`: `STOCKTWITS_ACCESS_TOKEN=your_token_here`

---

## ❓ Optional Premium APIs

These are **NOT required** but can enhance scanner accuracy:

### 10. Benzinga (Breaking News)
**What it provides:** Real-time news, earnings alerts, analyst ratings  
**Cost:** Paid ($500+/month)

**Setup:**
1. Visit: https://www.benzinga.com/apis/en/
2. Contact sales for API key
3. Add to `.env`: `BENZINGA_API_KEY=your_key_here`

*(Leave blank if you don't have - scanner will skip)*

---

### 11. Tradier (Real-Time Options Data)
**What it provides:** Real-time options quotes, Greeks  
**Cost:** FREE with Tradier brokerage account

**Setup:**
1. Visit: https://documentation.tradier.com/brokerage-api/overview/authentication
2. Create account → Developer → API Access
3. Generate token
4. Add to `.env`: `TRADIER_API_KEY=your_key_here`

*(Leave blank if you don't have - scanner will use ORATS instead)*

---

## 🔧 Configuration

### Step 1: Copy the .env template

```bash
cd /home/ubuntu/flowedge_mobile_app/nodejs_space
cp .env.example .env
```

### Step 2: Add all your API keys to `.env`

Open `.env` and add:

```bash
# === REQUIRED FREE APIs ===
FRED_API_KEY=your_fred_key_here
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key_here

# === Your Existing APIs ===
TAAPI_API_KEY=your_taapi_key_here
FMP_API_KEY=your_fmp_key_here
ORATS_API_KEY=your_orats_key_here
UNUSUAL_WHALES_API_KEY=your_uw_key_here
POLYGON_API_KEY=your_polygon_key_here
FINNHUB_API_KEY=your_finnhub_key_here
STOCKTWITS_ACCESS_TOKEN=your_stocktwits_token_here

# === OPTIONAL Premium APIs ===
# BENZINGA_API_KEY=your_benzinga_key_here
# TRADIER_API_KEY=your_tradier_key_here
```

### Step 3: Restart the backend

```bash
yarn start:dev
```

---

## 🚀 How to Use the Scanner

### Manual Scan (via API)

**Endpoint:** `POST /scanner/run`  
**Auth:** Bearer token required

```bash
curl -X POST https://flowedge-api.abacusai.app/scanner/run \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "totalScanned": 70,
  "setupsFound": 12,
  "highConfidence": 3,
  "picks": [
    {
      "symbol": "NVDA",
      "strategy": "LC",
      "strike": 145,
      "expiration": "2026-05-02",
      "aiScore": 85,
      "successRate": 78,
      "reasoning": "Oversold RSI (32) + bullish options flow + positive earnings sentiment"
    }
  ]
}
```

### Check Scanner Status

**Endpoint:** `GET /scanner/status`

```bash
curl https://flowedge-api.abacusai.app/scanner/status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## ⏰ Automated Scanning with Cron Jobs

To scan the market **every 15 minutes** during market hours (9:30 AM - 4:00 PM ET):

### Option 1: Use Abacus AI's Built-in Cron Tool

I can create a scheduled job for you using the `create_cron_job` tool. Just say:
*"Set up automated scanning every 15 minutes during market hours"*

### Option 2: Manual Cron Setup (Linux)

```bash
crontab -e
```

Add:
```bash
# Run scanner every 15 min (M-F, 9:30 AM - 4:00 PM ET)
*/15 9-16 * * 1-5 curl -X POST https://flowedge-api.abacusai.app/scanner/run -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 💎 Recommended API Priority

If you're on a budget, prioritize in this order:

1. **FRED** - FREE, essential for macro context
2. **Alpha Vantage** - FREE, good for sentiment
3. **ORATS** - Best for options Greeks/IV data
4. **Unusual Whales** - Critical for flow detection
5. **FMP** - Good free tier for quotes/earnings
6. **Polygon** - Real-time data (upgrade to paid)
7. **Finnhub** - Generous free tier for news
8. **TAAPI** - Technical indicators
9. **StockTwits** - Social sentiment (less critical)

---

## 🚨 Troubleshooting

### "Scanner returns empty results"
- Check API keys are correct in `.env`
- Ensure ABACUSAI_API_KEY is set (for LLM analysis)
- Run `GET /scanner/status` to verify data source connections

### "Rate limit errors"
- Free tiers have limits (e.g., Alpha Vantage = 25 calls/day)
- Reduce scan frequency or upgrade to paid tiers
- Scanner batches requests to avoid hitting limits

### "Push notifications not working"
- Ensure users have registered push tokens via mobile app
- Only picks with AI score ≥80% trigger notifications
- Check `PushNotificationsService` logs

---

## 🔍 Data Flow Diagram

```
┌───────────────────────────────────────┐
│   MARKET DATA SOURCES (9 APIs)          │
│  ORATS │ Polygon │ UW │ FMP │ TAAPI    │
│  Finnhub │ StockTwits │ FRED │ Alpha   │
└───────────┬───────────────────────────┘
           │
           │ (fetch in parallel)
           │
┌──────────┴─────────────────────────────┐
│     Scanner Service (AI Orchestrator)     │
│  - Aggregates signals                     │
│  - Detects anomalies (flow spikes, etc)   │
│  - Calculates composite scores            │
└──────────┬─────────────────────────────┘
           │
           │ (send to AI)
           │
┌──────────┴─────────────────────────────┐
│      Abacus AI (GPT-4o)                   │
│  - Analyzes multi-source signals          │
│  - Generates optimal strategy             │
│  - Assigns AI score (0-100)               │
│  - Predicts success rate (50-95%)         │
└──────────┬─────────────────────────────┘
           │
           │ (save picks)
           │
┌──────────┴─────────────────────────────┐
│         PostgreSQL Database              │
│  - Store picks with reasoning             │
│  - Track signals for backtesting          │
└──────────┬─────────────────────────────┘
           │
           │ (if AI score ≥ 80)
           │
┌──────────┴─────────────────────────────┐
│   Push Notification Service              │
│  - Send alerts to mobile app              │
│  - Include strategy education             │
└──────────┬─────────────────────────────┘
           │
           │
┌──────────┴─────────────────────────────┐
│         Syntax Labs Mobile App            │
│  - User swipes on AI picks                │
│  - Executes via 9 broker integrations     │
└────────────────────────────────────────┘
```

---

## 🎯 Success Metrics

Once configured, you'll be scanning:
- **70 symbols** (S&P 500 + high-volume stocks)
- **9 data sources** per symbol
- **Every 15 minutes** during market hours
- **≥80% AI score** triggers push notifications

Expected output:
- **5-15 setups** per scan
- **2-5 high-confidence picks** (≥80%) per day

---

Need help? Just ask! 🚀
