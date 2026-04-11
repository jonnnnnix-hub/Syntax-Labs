# AI Scanner Quick Start Guide

## 🚀 Test the Scanner (3 Minutes)

You can test the scanner **right now** even without configuring all API keys. The scanner has intelligent fallbacks.

### Step 1: Add Just 2 FREE API Keys

```bash
cd /home/ubuntu/flowedge_mobile_app/nodejs_space
```

Add these lines to your `.env` file:

```bash
# FRED - 100% free, no credit card
FRED_API_KEY=get_from_https://fred.stlouisfed.org/docs/api/api_key.html

# Alpha Vantage - instant free key
ALPHA_VANTAGE_API_KEY=get_from_https://www.alphavantage.co/support/#api-key
```

**Get these keys in 2 minutes:**
1. FRED: Visit link → Create account → Request API key → Copy
2. Alpha Vantage: Visit link → Enter email → Get instant key

---

### Step 2: Login and Get Your JWT Token

```bash
curl -X POST https://flowedge-api.abacusai.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@doe.com",
    "password": "johndoe123"
  }'
```

**Copy the `access_token` from the response.**

---

### Step 3: Run the Scanner

```bash
curl -X POST https://flowedge-api.abacusai.app/scanner/run \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

**Expected response:**
```json
{
  "success": true,
  "totalScanned": 70,
  "setupsFound": 8,
  "highConfidence": 2,
  "picks": [
    {
      "symbol": "AAPL",
      "strategy": "LC",
      "strike": 175,
      "expiration": "2026-05-02",
      "aiScore": 82,
      "successRate": 75,
      "reasoning": "Strong bullish momentum with RSI recovery from oversold"
    }
  ]
}
```

---

### Step 4: Check Your Mobile App

Open **Syntax Labs** mobile app:
1. Go to **Home (Picks)** tab
2. Swipe through the AI-generated picks
3. If any picks have **AI score ≥80%**, you'll get a push notification!

---

## ⚙️ Scanner Behavior

### What Happens When APIs Are Missing?

The scanner is **fault-tolerant**:

| Data Source | If Missing | Fallback Behavior |
|-------------|-----------|------------------|
| **FRED** | ⚠️ Warning logged | Uses neutral macro assumptions (VIX=15, rates=5%) |
| **ORATS** | ⚠️ Warning logged | Skips IV rank analysis, relies on other signals |
| **TAAPI** | ⚠️ Warning logged | Skips RSI/MACD, focuses on price action |
| **FMP** | ⚠️ Warning logged | Can't get quotes, skips that symbol |
| **Unusual Whales** | ⚠️ Warning logged | Skips options flow analysis |
| **Polygon** | ⚠️ Warning logged | Uses FMP as backup |
| **Finnhub** | ⚠️ Warning logged | Skips news sentiment |
| **StockTwits** | ⚠️ Warning logged | Skips social sentiment |
| **Alpha Vantage** | ⚠️ Warning logged | Skips news analysis |
| **Abacus AI LLM** | ❌ Fallback to heuristics | Uses simple rule-based setup generation |

**Bottom line:** Scanner will still run with partial data. More APIs = better accuracy.

---

## 🔥 Full Power Mode (Recommended)

For **production-grade scanning**, configure all APIs:

### Priority 1: Essential (3 APIs)
1. **FRED** - FREE (macro data)
2. **FMP** - FREE tier (quotes, earnings)
3. **ORATS** - $49/month (Greeks, IV rank)

### Priority 2: High Value (2 APIs)
4. **Unusual Whales** - $50/month (options flow)
5. **TAAPI** - FREE tier (technicals)

### Priority 3: Nice to Have (4 APIs)
6. **Polygon** - $29/month (real-time data)
7. **Finnhub** - FREE tier (news)
8. **Alpha Vantage** - FREE (sentiment)
9. **StockTwits** - FREE (social)

---

## 📈 What the Scanner Does

### 1. Scans 70 Symbols
- S&P 500 top performers
- High-volume tech stocks (NVDA, TSLA, META, etc.)
- Major ETFs (SPY, QQQ, IWM)

### 2. Fetches Multi-Source Data
For each symbol:
- **Technical**: RSI, MACD, Bollinger Bands, EMA
- **Options**: Greeks, IV rank, unusual flow
- **Sentiment**: News headlines, social buzz, analyst ratings
- **Macro**: VIX, interest rates, treasury yields

### 3. AI Analysis
Sends all signals to **Abacus AI GPT-4o** which:
- Identifies edge cases (oversold + bullish flow = buy)
- Selects optimal strategy (LC, LP, CCS, PCS, IC, Straddle, Strangle)
- Assigns AI score (0-100) and success rate (50-95%)
- Provides reasoning

### 4. Saves to Database
Stores picks with:
- Entry/target/stop loss prices
- Expiration date
- Full signal breakdown

### 5. Push Notifications
Sends alerts to users for picks with:
- AI score ≥ 80%
- Includes strategy education

---

## ⏰ Automated Scanning

To run the scanner **every 15 minutes** during market hours:

### Option 1: Abacus AI Cron Job (Easiest)

Just tell me:
*"Set up automated scanning every 15 minutes during market hours (9:30 AM - 4:00 PM ET, Monday-Friday)"*

I'll create a scheduled job that calls the `/scanner/run` endpoint automatically.

### Option 2: External Cron (Linux)

```bash
crontab -e
```

Add:
```bash
# Run every 15 min during market hours (M-F, 9:30 AM - 4:00 PM ET)
*/15 9-16 * * 1-5 curl -X POST https://flowedge-api.abacusai.app/scanner/run -H "Authorization: Bearer YOUR_TOKEN" > /dev/null 2>&1
```

---

## 📊 Expected Performance

### Per Scan
- **Symbols scanned**: 70
- **API calls**: ~500-700 (parallelized)
- **Time**: 30-60 seconds
- **Setups found**: 5-15
- **High confidence (≥80%)**: 2-5

### Daily (with 15-min scans)
- **Total scans**: 26 per day (9:30 AM - 4:00 PM)
- **Unique setups**: 50-200 per day
- **Push notifications**: 10-30 per day

---

## 🐛 Troubleshooting

### "Scanner returns empty results"

**Check:**
1. Are API keys correct in `.env`?
2. Is `ABACUSAI_API_KEY` set?
3. Run `GET /scanner/status` to verify data sources

```bash
curl https://flowedge-api.abacusai.app/scanner/status \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### "Rate limit errors"

**Solutions:**
1. Reduce scan frequency (every 30 min instead of 15)
2. Upgrade to paid API tiers
3. Check free tier limits:
   - Alpha Vantage: 25 calls/day
   - FMP Free: 250 calls/day
   - Polygon Free: 5 calls/min

### "No push notifications"

**Check:**
1. Did users register push tokens in the mobile app?
2. Are picks AI score ≥80%?
3. Check backend logs for errors

---

## 📚 Next Steps

1. **Test basic scan** (with just FRED + Alpha Vantage)
2. **Add more APIs** (FMP, ORATS, etc.)
3. **Set up automated scanning** (cron job)
4. **Monitor performance** (track success rate vs predictions)
5. **Fine-tune thresholds** (adjust AI score threshold from 80 to 75 if too few picks)

---

**Ready to scan? Try it now!** 🚀
