# FlowEdge AI — UX Specification

## Design Direction

### Color Palette
- **Background**: #050810 (deep navy-black)
- **Card Surface**: #0A0F1A (dark navy)
- **Card Elevated**: #111827 (slightly lighter)
- **Mint/Primary**: #00E5A0
- **Cyan/Accent**: #00C2FF
- **Violet/Tertiary**: #8B5CF6
- **Amber/Warning**: #FBBF24
- **Red/Loss**: #EF4444
- **Text Primary**: #F1F5F9
- **Text Secondary**: #94A3B8
- **Text Muted**: #64748B
- **Border**: #1E293B

### Typography
- **Display/Headings**: Outfit (Google Font) — Bold 700
  - Display: 32px, Heading 1: 24px, Heading 2: 20px, Heading 3: 18px
- **Data/Monospace**: JetBrains Mono (Google Font)
  - Used for prices, tickers, percentages, scores
  - Size: 14-18px
- **Body**: Outfit Regular 400, 16px
- **Caption**: Outfit 400, 13px

### Gradient Definitions
- **Primary Gradient**: linear [#00E5A0, #00C2FF] — used on primary action buttons
- **Violet Gradient**: linear [#8B5CF6, #00C2FF] — used on AI score badges
- **Card Glow**: radial #00E5A0 at 10% opacity behind featured cards
- **Profit Gradient**: linear [#00E5A0, #10B981]
- **Loss Gradient**: linear [#EF4444, #F97316]

---

## Screens

### 1. Login Screen (`app/auth/login.tsx`)
- **Purpose**: Email/password authentication
- **Layout**:
  - Full-screen #050810 background with subtle radial glow (mint, 5% opacity) at top center
  - FlowEdge AI logo (text-based: "FlowEdge" in Outfit Bold + "AI" badge in mint gradient) centered top 30%
  - Tagline: "Your AI Trading Companion" in #94A3B8
  - Email input with floating label, #0A0F1A background, #1E293B border, mint focus ring
  - Password input with show/hide toggle
  - "Sign In" button: full-width gradient [#00E5A0, #00C2FF], Outfit Bold white text
  - "Don't have an account? Sign Up" link below in #00C2FF
- **Actions**: Login → navigate to main tabs; Sign Up link → signup screen

### 2. Signup Screen (`app/auth/signup.tsx`)
- **Purpose**: New user registration
- **Layout**: Same style as login
  - Name, Email, Password inputs
  - "Create Account" gradient button
  - "Already have an account? Sign In" link
- **Actions**: Signup → navigate to main tabs; Sign In link → login screen

### 3. AI Picks / Swipe Screen (`app/(tabs)/picks.tsx`) — DEFAULT TAB
- **Purpose**: Tinder-style swipe interface for AI-recommended options trades
- **Layout**:
  - Header: "AI Picks" in Outfit Bold 24px, right side shows filter icon (current threshold badge e.g. "≥65%")
  - Swipe card stack (2 cards visible, top card interactive):
    - Card dimensions: ~90% screen width, ~65% screen height
    - Card background: #0A0F1A with 1px #1E293B border, border-radius 20px
    - Card glow: subtle radial mint glow at top-left corner
    - **Card Content Top Section**:
      - Ticker symbol in JetBrains Mono Bold 28px white
      - Strategy badge (e.g. "CALL SPREAD") — pill shape with violet gradient background
      - AI Score: circular progress ring with violet-to-cyan gradient, score number in center (JetBrains Mono Bold 22px)
    - **Card Content Middle Section** (grid layout, 2 columns):
      - Strike: JetBrains Mono 16px, label in #64748B caption
      - Expiry: JetBrains Mono 16px
      - Entry Price: JetBrains Mono 16px in mint
      - Target: JetBrains Mono 16px in #00E5A0
      - Stop Loss: JetBrains Mono 16px in #EF4444
      - Success Rate: JetBrains Mono Bold 18px in amber with % — shown as horizontal bar fill
    - **Card Content Bottom Section**:
      - "Copy Trade" button (outline, mint border, mint text, copy icon)
      - "Open in Broker" button (solid gradient [#00E5A0, #00C2FF], white text)
  - Below card stack:
    - Left action hint: ✕ icon in red circle (Skip)
    - Right action hint: ♥ icon in mint circle (Save)
  - When swiped right: card flies right with green overlay "SAVED" text
  - When swiped left: card flies left with red overlay "PASS" text
  - Empty state: "No more picks right now" with refresh button
- **Animations**:
  - Card follows finger with rotation (max ±15°)
  - Overlay opacity increases with swipe distance
  - Next card scales up from 0.95 to 1.0 as top card leaves
  - Spring physics on release (snap back or fly out)
  - Haptic feedback on swipe completion
- **Actions**:
  - Swipe right → save to watchlist via API
  - Swipe left → dismiss (record skip via API)
  - Copy Trade → clipboard with trade details string
  - Open in Broker → bottom sheet with broker selection

### 4. Broker Selection Bottom Sheet (modal)
- **Purpose**: Choose broker to open trade in
- **Layout**:
  - Multi-snap bottom sheet with backdrop blur
  - Title: "Open in Broker" Outfit Bold 20px
  - List of brokers, each row:
    - Broker name (Outfit 16px), subtitle showing link type ("Deep Link" or "Web")
    - Star icon if it's the user's preferred broker (shown first)
  - Brokers: Robinhood, TD Ameritrade, Webull, E*TRADE, Interactive Brokers, Fidelity, Schwab
  - "Set as Default" toggle on each row
- **Actions**: Tap broker → attempt deep link, fall back to web URL

### 5. Portfolio Screen (`app/(tabs)/portfolio.tsx`)
- **Purpose**: Track active positions and P&L
- **Layout**:
  - Header: "Portfolio" Outfit Bold 24px
  - **Summary Cards Row** (horizontal scroll):
    - Total P&L card: large number in JetBrains Mono Bold 28px (green if positive, red if negative), glass card with gradient border
    - Win Rate card: percentage with circular progress
    - Active Trades card: count number
  - **Active Positions Section**:
    - Section header: "Active Positions" with "+ Log Trade" button (mint text)
    - List of position cards (FlashList):
      - Card: #0A0F1A, rounded 16px
      - Ticker (JetBrains Mono Bold 18px), Strategy pill
      - Entry price, Current P&L (color-coded), Days held
      - Trade checklist indicators: 3 small dots (green if checked) for entry/stop/target
      - Tap → position detail
  - **Closed Positions Section**:
    - Collapsible section
    - Same card style but with final P&L and outcome badge (WIN in green / LOSS in red)
  - FAB button bottom-right: "+" to log new trade, mint gradient
- **Actions**: Tap position → detail screen; FAB → log trade sheet; Pull to refresh

### 6. Log Trade Bottom Sheet / Screen (`app/trade/log.tsx`)
- **Purpose**: Manually log a trade execution
- **Layout**:
  - Full-screen modal with #050810 background
  - Header: "Log Trade" with X close button
  - Form fields (floating labels, #0A0F1A input backgrounds):
    - Ticker (text input, auto-uppercase)
    - Strategy (dropdown: Call, Put, Call Spread, Put Spread, Iron Condor, etc.)
    - Strike Price (numeric input, JetBrains Mono)
    - Expiry Date (date picker)
    - Entry Price (numeric input)
    - Quantity / Contracts (numeric input)
    - Stop Loss (numeric, optional)
    - Target Price (numeric, optional)
    - Notes (multiline text, optional)
  - Pre-fill from AI pick if navigated from swipe card (pass pickId)
  - "Log Trade" gradient button at bottom
- **Actions**: Submit → create position via API → navigate to portfolio

### 7. Position Detail Screen (`app/trade/[id].tsx`)
- **Purpose**: View and manage a single position
- **Layout**:
  - Header with back arrow, ticker as title
  - **Trade Info Card**: all details from the logged trade in grid layout
  - **Checklist Section**:
    - Three toggleable items with checkbox animation:
      - ☐ Entry Confirmed
      - ☐ Stop Loss Set
      - ☐ Target Set
  - **P&L Section**:
    - Current/Exit price input
    - Calculated P&L display (large, color-coded)
  - **Actions Row**:
    - "Close Position" button (amber) — prompts for exit price
    - "Copy Details" button (outline)
    - "Open in Broker" button (gradient)
  - **Notes** section (editable)
- **Actions**: Update checklist, close position, edit details

### 8. Watchlist Screen (`app/(tabs)/watchlist.tsx`)
- **Purpose**: View saved AI picks (swiped right)
- **Layout**:
  - Header: "Watchlist" Outfit Bold 24px
  - List of saved picks (FlashList), each card:
    - Compact version of swipe card info
    - Ticker, Strategy, Strike, Expiry, AI Score badge, Success Rate
    - Right side: "Trade" button (small, gradient) and remove (X) icon
  - Empty state: "Swipe right on AI Picks to add to your watchlist" with arrow pointing to picks tab
  - Swipe-to-delete on each item
- **Actions**: Tap card → expanded detail; Trade button → log trade pre-filled; Swipe to remove

### 9. Performance Screen (`app/(tabs)/performance.tsx`)
- **Purpose**: Dashboard with trading performance analytics
- **Layout**:
  - Header: "Performance" Outfit Bold 24px
  - **Time Period Selector**: pill tabs (1W, 1M, 3M, All) with animated underline
  - **P&L Chart**:
    - Line chart showing cumulative P&L over time
    - Gradient fill below line (green gradient if positive overall, red if negative)
    - X-axis: dates, Y-axis: dollar amounts in JetBrains Mono
    - Touch to see value at point
  - **Stats Grid** (2x2 cards):
    - Total Trades (number)
    - Win Rate (% with circular progress)
    - Avg Win ($ in green)
    - Avg Loss ($ in red)
  - **Win/Loss Bar Chart**:
    - Monthly bars, green portion = wins, red = losses
  - **Best/Worst Trade Cards**:
    - Two side-by-side cards showing best and worst trade details
- **Actions**: Change time period, tap on chart points

### 10. Settings Screen (`app/(tabs)/settings.tsx`)
- **Purpose**: User preferences and app configuration
- **Layout**:
  - Header: "Settings" Outfit Bold 24px
  - **Profile Section**: Name, email display, avatar placeholder
  - **Trading Preferences**:
    - Default Broker: dropdown selector
    - Success Rate Threshold: slider (50%-90%) with current value in JetBrains Mono, default 65%
  - **Notifications**:
    - Push Notifications toggle
    - New High-Probability Picks toggle
    - Portfolio Alerts toggle
  - **App**:
    - About FlowEdge AI
    - Sign Out button (red text)
  - All sections in #0A0F1A cards with #1E293B dividers
- **Actions**: Update preferences via API, sign out → login screen

---

## Navigation

### Unauthenticated Flow
- Stack navigator: Login → Signup (no tabs visible)
- Auth guard redirects to login if no valid token

### Authenticated Flow (Main Tabs)
- Bottom tab navigator with 5 tabs, frosted glass tab bar (#0A0F1A at 90% opacity, blur):
  1. **Picks** (swipe icon) — AI Picks swipe screen (DEFAULT)
  2. **Watchlist** (bookmark icon) — Saved picks
  3. **Portfolio** (briefcase icon) — Active positions
  4. **Performance** (chart icon) — Analytics dashboard
  5. **Settings** (gear icon) — Preferences
- Tab bar: active tab icon in #00E5A0, inactive in #64748B
- Tab labels in Outfit 11px

### Modal Screens (Stack over tabs)
- Log Trade (full screen modal, slide up)
- Position Detail (push from portfolio)
- Broker Selection (bottom sheet)

---

## Animation & Motion

- **Swipe cards**: gesture-driven with react-native-gesture-handler + react-native-reanimated. Card rotation proportional to X translation. Overlay opacity tied to swipe progress. Spring animation on release.
- **Tab transitions**: cross-fade between tabs
- **List items**: staggered fade-in (50ms delay per item)
- **Charts**: animated draw-in on mount
- **Buttons**: scale 0.97 on press with spring, haptic on iOS/Android
- **Bottom sheets**: spring animation, backdrop blur, haptic on snap points
- **Skeleton loading**: shimmer effect on all data screens using mint/cyan gradient shimmer on #0A0F1A
- **Pull to refresh**: custom mint-colored spinner
- **Respect reduced motion**: disable card rotation and stagger, keep functional animations

---

## Component Standards

- All cards: border-radius 16px, #0A0F1A background, 1px #1E293B border
- Gradient buttons: [#00E5A0, #00C2FF], border-radius 12px, height 48px
- Outline buttons: 1px #00E5A0 border, transparent background
- Inputs: height 52px, #0A0F1A background, #1E293B border, #00E5A0 focus border, floating label
- Pills/Badges: border-radius 999, padding 4px 12px, small text
- Spacing: 8pt grid throughout
- Touch targets: minimum 44pt
- Accessibility: all interactive elements labeled, contrast ratios met against #050810 background
