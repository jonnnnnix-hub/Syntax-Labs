# FlowEdge AI — Database Schema

PostgreSQL with Prisma ORM. All IDs are UUIDs, auto-generated.

---

## Entity: User

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated, default uuid() |
| email | String | Unique, required |
| password | String | Required, bcrypt hashed |
| name | String | Required |
| createdAt | DateTime | Auto, default now() |
| updatedAt | DateTime | Auto, @updatedAt |

**Relations**: has many Position, has many WatchlistItem, has many PickAction, has one UserPreferences, has many PushToken

---

## Entity: Pick

Represents an AI-generated options trade recommendation.

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| ticker | String | Required, indexed |
| strategy | String | Required (e.g. "Call", "Put", "Call Spread", "Iron Condor") |
| strikePrice | Float | Required |
| expiry | DateTime | Required |
| entryPrice | Float | Required |
| targetPrice | Float | Required |
| stopLoss | Float | Required |
| aiScore | Float | Required (0-100) |
| successRate | Int | Required (0-100), indexed |
| isActive | Boolean | Default true |
| createdAt | DateTime | Auto, default now() |

**Indexes**: (successRate), (ticker), (createdAt DESC)
**Relations**: has many PickAction, has many WatchlistItem, has many Position

---

## Entity: PickAction

Records user swipe actions on picks.

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| userId | UUID | FK → User.id, required |
| pickId | UUID | FK → Pick.id, required |
| action | String | Required, enum: "save", "skip" |
| createdAt | DateTime | Auto, default now() |

**Indexes**: unique (userId, pickId)
**Relations**: belongs to User, belongs to Pick

---

## Entity: WatchlistItem

Picks saved by user (swiped right).

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| userId | UUID | FK → User.id, required, onDelete CASCADE |
| pickId | UUID | FK → Pick.id, required, onDelete CASCADE |
| savedAt | DateTime | Auto, default now() |

**Indexes**: unique (userId, pickId)
**Relations**: belongs to User, belongs to Pick

---

## Entity: Position

User-logged trade positions.

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| userId | UUID | FK → User.id, required, onDelete CASCADE |
| pickId | UUID | FK → Pick.id, nullable, onDelete SET NULL |
| ticker | String | Required, indexed |
| strategy | String | Required |
| strikePrice | Float | Required |
| expiry | DateTime | Required |
| entryPrice | Float | Required |
| exitPrice | Float | Nullable |
| quantity | Int | Required, default 1 |
| stopLoss | Float | Nullable |
| targetPrice | Float | Nullable |
| pnl | Float | Nullable |
| status | String | Required, default "active", enum: "active", "closed" |
| checkEntry | Boolean | Default false |
| checkStopLoss | Boolean | Default false |
| checkTarget | Boolean | Default false |
| notes | String | Nullable |
| closedAt | DateTime | Nullable |
| createdAt | DateTime | Auto, default now() |
| updatedAt | DateTime | Auto, @updatedAt |

**Indexes**: (userId, status), (ticker), (createdAt DESC)
**Relations**: belongs to User, belongs to Pick (optional)

---

## Entity: UserPreferences

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| userId | UUID | FK → User.id, unique, required, onDelete CASCADE |
| defaultBroker | String | Nullable |
| successRateThreshold | Int | Default 65, min 50, max 90 |
| pushEnabled | Boolean | Default true |
| newPicksNotify | Boolean | Default true |
| portfolioAlertsNotify | Boolean | Default true |
| createdAt | DateTime | Auto, default now() |
| updatedAt | DateTime | Auto, @updatedAt |

**Relations**: belongs to User (one-to-one)

---

## Entity: PushToken

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| userId | UUID | FK → User.id, required, onDelete CASCADE |
| token | String | Required |
| platform | String | Required, enum: "ios", "android", "web" |
| createdAt | DateTime | Auto, default now() |

**Indexes**: unique (userId, token)
**Relations**: belongs to User

---

## Seed Data

On initial setup, seed the Pick table with 20-30 sample AI picks with varying success rates (40%-95%) to demonstrate the filtering. Include tickers like AAPL, TSLA, NVDA, SPY, QQQ, AMZN, META, MSFT, GOOGL, AMD with various strategies.
