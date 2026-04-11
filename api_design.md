# FlowEdge AI — API Specification

Base URL: `/api`

All authenticated endpoints require `Authorization: Bearer <token>` header.

---

## Authentication

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| POST | /api/signup | {email: string (required), password: string (required), name: string (required)} | {token: string, user: {id: UUID, email: string, name: string}} | No |
| POST | /api/auth/login | {email: string (required), password: string (required)} | {token: string, user: {id: UUID, email: string, name: string}} | No |
| GET | /api/auth/me | — | {user: {id: UUID, email: string, name: string}} | Bearer |

---

## AI Picks

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| GET | /api/picks | query: ?minSuccessRate=integer (default 65) | {items: Pick[]} | Bearer |
| POST | /api/picks/:id/action | {action: "save" \| "skip"} | {success: boolean} | Bearer |

### Pick Type
```
{
  id: UUID,
  ticker: string,
  strategy: string,
  strikePrice: number,
  expiry: ISO8601,
  entryPrice: number,
  targetPrice: number,
  stopLoss: number,
  aiScore: number,
  successRate: integer,
  createdAt: ISO8601
}
```

Notes:
- GET /api/picks returns picks the user has NOT yet acted on (not saved, not skipped), filtered by minSuccessRate.
- The minSuccessRate defaults to 65 but can be overridden by user preference.

---

## Watchlist

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| GET | /api/watchlist | — | {items: WatchlistItem[]} | Bearer |
| DELETE | /api/watchlist/:id | — | {success: boolean} | Bearer |

### WatchlistItem Type
```
{
  id: UUID,
  pick: Pick,
  savedAt: ISO8601
}
```

Notes:
- Watchlist items are created via POST /api/picks/:id/action with action "save".
- DELETE removes from watchlist by watchlist item id.

---

## Portfolio / Positions

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| GET | /api/positions | query: ?status=active\|closed | {items: Position[]} | Bearer |
| POST | /api/positions | {ticker: string (required), strategy: string (required), strikePrice: number (required), expiry: ISO8601 (required), entryPrice: number (required), quantity: integer (required), stopLoss: number \| null (optional), targetPrice: number \| null (optional), notes: string \| null (optional), pickId: UUID \| null (optional)} | Position | Bearer |
| GET | /api/positions/:id | — | Position | Bearer |
| PATCH | /api/positions/:id | {exitPrice: number (optional), status: "active" \| "closed" (optional), stopLoss: number (optional), targetPrice: number (optional), notes: string (optional), checkEntry: boolean (optional), checkStopLoss: boolean (optional), checkTarget: boolean (optional)} | Position | Bearer |
| DELETE | /api/positions/:id | — | {success: boolean} | Bearer |

### Position Type
```
{
  id: UUID,
  userId: UUID,
  pickId: UUID | null,
  ticker: string,
  strategy: string,
  strikePrice: number,
  expiry: ISO8601,
  entryPrice: number,
  exitPrice: number | null,
  quantity: integer,
  stopLoss: number | null,
  targetPrice: number | null,
  pnl: number | null,
  status: "active" | "closed",
  checkEntry: boolean,
  checkStopLoss: boolean,
  checkTarget: boolean,
  notes: string | null,
  closedAt: ISO8601 | null,
  createdAt: ISO8601,
  updatedAt: ISO8601
}
```

Notes:
- When status is changed to "closed" and exitPrice is provided, backend calculates pnl = (exitPrice - entryPrice) * quantity.
- pickId links to the AI pick if the trade originated from a swipe.

---

## Performance / Stats

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| GET | /api/performance | query: ?period=1w\|1m\|3m\|all | PerformanceData | Bearer |

### PerformanceData Type
```
{
  totalTrades: integer,
  winRate: number,
  totalPnl: number,
  avgWin: number,
  avgLoss: number,
  bestTrade: {ticker: string, pnl: number, strategy: string} | null,
  worstTrade: {ticker: string, pnl: number, strategy: string} | null,
  pnlTimeline: {date: ISO8601, cumulativePnl: number}[],
  monthlyBreakdown: {month: string, wins: integer, losses: integer}[]
}
```

---

## User Preferences

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| GET | /api/preferences | — | UserPreferences | Bearer |
| PATCH | /api/preferences | {defaultBroker: string (optional), successRateThreshold: integer (optional), pushEnabled: boolean (optional), newPicksNotify: boolean (optional), portfolioAlertsNotify: boolean (optional)} | UserPreferences | Bearer |

### UserPreferences Type
```
{
  id: UUID,
  userId: UUID,
  defaultBroker: string | null,
  successRateThreshold: integer,
  pushEnabled: boolean,
  newPicksNotify: boolean,
  portfolioAlertsNotify: boolean
}
```

---

## Push Notification Token

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| POST | /api/push-token | {token: string (required), platform: "ios" \| "android" \| "web" (required)} | {success: boolean} | Bearer |
| DELETE | /api/push-token | {token: string (required)} | {success: boolean} | Bearer |

---

## Error Response Format

All errors return:
```
{
  statusCode: integer,
  message: string,
  error: string
}
```

Standard codes: 400 (validation), 401 (unauthorized), 404 (not found), 500 (server error).
