# Automated Scanner Cron Job Setup

## ✅ API Keys Configured

All your API keys have been successfully configured:
- ✅ TAAPI.io
- ✅ FMP (Financial Modeling Prep)
- ✅ ORATS
- ✅ Unusual Whales
- ✅ Polygon.io
- ✅ Finnhub
- ✅ StockTwits
- ✅ FRED (FREE)
- ✅ Alpha Vantage (FREE)
- ✅ Benzinga
- ✅ Tradier (TEST key - update if you have real credentials)

---

## 🚀 Test the Scanner First

### Step 1: Wait for Deployment (3-5 minutes)

Check if the backend is live:
```bash
curl -I https://flowedge-api.abacusai.app/api-docs
```

You should see `HTTP/2 200` when ready.

### Step 2: Login and Get JWT Token

```bash
curl -X POST https://flowedge-api.abacusai.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "john@doe.com", "password": "johndoe123"}'
```

**Copy the `access_token` from the response.**

### Step 3: Test Manual Scan

```bash
curl -X POST https://flowedge-api.abacusai.app/scanner/run \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response:**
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
      "reasoning": "Oversold RSI + bullish flow"
    }
  ]
}
```

---

## ⏰ Cron Job Setup

### Option 1: Via Abacus AI Tool (Easiest)

Once the backend is live and you've tested it, tell me:
**"Set up the cron job now"**

I'll create it with:
- **Schedule**: Every 15 minutes during market hours
- **Market Hours**: 9:30 AM - 4:00 PM ET (Monday-Friday)
- **Endpoint**: POST /scanner/run
- **Auto-retry**: On failure

### Option 2: Manual Linux Cron

If you prefer to set it up yourself:

```bash
crontab -e
```

Add this line (replace YOUR_JWT_TOKEN):
```bash
# Run scanner every 15 min during market hours (9:30 AM - 4:00 PM ET)
*/15 14-21 * * 1-5 curl -s -X POST https://flowedge-api.abacusai.app/scanner/run -H "Authorization: Bearer YOUR_JWT_TOKEN" -H "Content-Type: application/json" >> /var/log/scanner.log 2>&1
```

**Note:** Cron times are in UTC. 14:30-21:00 UTC = 9:30 AM - 4:00 PM ET

---

## 🔑 JWT Token Expiration

**Important:** JWT tokens expire after 7 days. For long-term automation, you have two options:

### Option A: Refresh Token Weekly

```bash
# Run this weekly to get a new token
curl -X POST https://flowedge-api.abacusai.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "john@doe.com", "password": "johndoe123"}'

# Update crontab with new token
crontab -e
```

### Option B: Create Admin API Key (Recommended)

Let me know if you want me to add an admin API key authentication method that doesn't expire.

---

## 📊 Monitor Scanner Activity

### Check Recent Picks

```bash
curl https://flowedge-api.abacusai.app/api/picks?minSuccessRate=65 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### View Scanner Logs

If using manual cron, check logs:
```bash
tail -f /var/log/scanner.log
```

---

## 📱 Mobile App Notifications

Once the cron job is running:
1. **Open Syntax Labs** mobile app
2. **Go to Settings** → Enable push notifications
3. **Register push token** (automatically done when you enable notifications)
4. **Receive alerts** for picks with AI score ≥80%

---

## 🎯 Expected Activity

**Per Day (26 scans):**
- ✅ 1,300-1,820 total symbols analyzed (70 per scan × 26)
- ✅ 130-390 setups found (5-15 per scan × 26)
- ✅ 52-130 high-confidence picks (2-5 per scan × 26)
- ✅ 10-30 push notifications sent (only for ≥80% AI score)

**Peak Activity:**
- Market open (9:30 AM): High volatility, more setups
- Market close (3:45 PM): Final hour rush
- Earnings announcements: Spike in opportunities

---

## ✅ Quick Checklist

- [ ] Backend deployed and responding (HTTP 200 on /api-docs)
- [ ] Manual scan tested successfully
- [ ] JWT token obtained
- [ ] Cron job created (via tool or manually)
- [ ] Mobile app push notifications enabled
- [ ] First automated scan verified

---

## 🆘 Troubleshooting

### "502 Bad Gateway"
→ Backend still deploying, wait 2-3 more minutes

### "401 Unauthorized"
→ JWT token expired or invalid, get new token

### "Scanner returns 0 setups"
→ Check API keys in .env file are correct
→ Run `GET /scanner/status` to verify data sources

### "No push notifications"
→ Ensure users registered push tokens in mobile app
→ Check if picks have AI score ≥80%
→ Verify push notification service logs

---

**Once deployment completes, just say: "Set up the cron job now" and I'll activate it!** 🚀
