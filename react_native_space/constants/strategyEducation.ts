export interface StrategyEducation {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  marketCondition: string;
  riskProfile: {
    maxProfit: string;
    maxLoss: string;
    breakeven: string;
    riskRewardRatio: string;
  };
  example: {
    setup: string;
    entry: string;
    target: string;
    stopLoss: string;
    outcome: string;
  };
  pros: string[];
  cons: string[];
  beginnerTips: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export const STRATEGY_EDUCATION: Record<string, StrategyEducation> = {
  LC: {
    id: 'LC',
    name: 'Long Call',
    shortDescription: 'Buy a call option to profit from upward price movement',
    fullDescription: 'A Long Call is the most basic bullish options strategy where you buy a call option, giving you the right (but not obligation) to buy 100 shares of stock at a specific strike price before expiration. Your profit potential is unlimited as the stock rises, while your maximum loss is limited to the premium paid.',
    marketCondition: 'Bullish - expecting significant upward price movement',
    riskProfile: {
      maxProfit: 'Unlimited (as stock price rises)',
      maxLoss: 'Premium paid for the option',
      breakeven: 'Strike price + premium paid',
      riskRewardRatio: 'High reward, limited risk'
    },
    example: {
      setup: 'NVDA trading at $450',
      entry: 'Buy 1 NVDA $460 Call for $15 (expires in 30 days)',
      target: 'NVDA reaches $500',
      stopLoss: 'Exit if premium drops to $5 (67% loss)',
      outcome: 'At $500: Profit = ($500 - $460 - $15) × 100 = $2,500 (167% return)'
    },
    pros: [
      'Unlimited profit potential',
      'Limited risk (only lose premium paid)',
      'Leverage: control 100 shares for less capital',
      'No obligation to exercise'
    ],
    cons: [
      'Time decay (theta) works against you',
      'Requires significant price movement to profit',
      'Premium can be expensive for volatile stocks',
      '100% loss possible if stock doesn\'t move enough'
    ],
    beginnerTips: [
      'Choose options with at least 30-45 days to expiration',
      'Don\'t spend more than 2-5% of your portfolio on a single trade',
      'Consider selling at 50% profit to lock in gains',
      'Set a stop-loss at 50% of premium to limit losses',
      'Avoid buying options right before earnings unless you\'re experienced'
    ],
    difficulty: 'Beginner'
  },
  LP: {
    id: 'LP',
    name: 'Long Put',
    shortDescription: 'Buy a put option to profit from downward price movement',
    fullDescription: 'A Long Put is a bearish options strategy where you buy a put option, giving you the right (but not obligation) to sell 100 shares at a specific strike price. You profit as the stock falls below your strike price, with maximum profit achieved if the stock goes to zero. Maximum loss is limited to the premium paid.',
    marketCondition: 'Bearish - expecting significant downward price movement',
    riskProfile: {
      maxProfit: 'Strike price minus premium paid (stock can\'t go below $0)',
      maxLoss: 'Premium paid for the option',
      breakeven: 'Strike price - premium paid',
      riskRewardRatio: 'High reward potential, limited risk'
    },
    example: {
      setup: 'SPY trading at $520',
      entry: 'Buy 1 SPY $510 Put for $8 (expires in 30 days)',
      target: 'SPY drops to $480',
      stopLoss: 'Exit if premium drops to $2 (75% loss)',
      outcome: 'At $480: Profit = ($510 - $480 - $8) × 100 = $2,200 (275% return)'
    },
    pros: [
      'Profit from market declines',
      'Limited risk (only lose premium)',
      'Hedge against portfolio losses',
      'Lower cost than shorting stock'
    ],
    cons: [
      'Time decay erodes value daily',
      'Market tends to go up long-term',
      'Requires sharp move to profit',
      'Volatility crush after events'
    ],
    beginnerTips: [
      'Use puts as portfolio insurance',
      'Buy during market strength, sell during panic',
      'Consider VIX level - high VIX means expensive puts',
      'Don\'t hold through expiration - theta accelerates',
      'Take profits at 50-100% to avoid giving back gains'
    ],
    difficulty: 'Beginner'
  },
  CCS: {
    id: 'CCS',
    name: 'Call Credit Spread',
    shortDescription: 'Sell a call, buy a higher call - profit from neutral to bearish movement',
    fullDescription: 'A Call Credit Spread (Bear Call Spread) involves selling a call at a lower strike and buying a call at a higher strike, both with the same expiration. You collect a net credit and profit if the stock stays below the short strike. This strategy has defined risk and limited profit.',
    marketCondition: 'Neutral to Bearish - expecting stock to stay below short strike',
    riskProfile: {
      maxProfit: 'Net credit received',
      maxLoss: '(Higher strike - Lower strike) - Net credit',
      breakeven: 'Short strike + net credit',
      riskRewardRatio: 'Limited profit, limited risk'
    },
    example: {
      setup: 'TSLA trading at $250',
      entry: 'Sell $270 Call for $5, Buy $280 Call for $2 → $3 credit',
      target: 'TSLA stays below $270 at expiration',
      stopLoss: 'Exit if spread widens to $6 (100% loss)',
      outcome: 'Below $270: Keep full $300 credit (100% return). Above $280: Lose $700'
    },
    pros: [
      'Defined maximum risk',
      'Time decay works in your favor',
      'High probability of profit',
      'Lower margin requirement than naked calls'
    ],
    cons: [
      'Limited profit potential',
      'Losses can exceed profits 2-3x',
      'Assignment risk on short leg',
      'Difficult to adjust if trade goes against you'
    ],
    beginnerTips: [
      'Target 1:3 or better risk:reward ratio',
      'Sell at 30-40 delta for ~60-70% win rate',
      'Close at 50% max profit to reduce risk',
      'Use technical resistance levels for short strike',
      'Don\'t sell spreads into major catalysts'
    ],
    difficulty: 'Intermediate'
  },
  PCS: {
    id: 'PCS',
    name: 'Put Credit Spread',
    shortDescription: 'Sell a put, buy a lower put - profit from neutral to bullish movement',
    fullDescription: 'A Put Credit Spread (Bull Put Spread) involves selling a put at a higher strike and buying a put at a lower strike, collecting a net credit. You profit if the stock stays above the short strike. This is one of the most popular income strategies with defined risk.',
    marketCondition: 'Neutral to Bullish - expecting stock to stay above short strike',
    riskProfile: {
      maxProfit: 'Net credit received',
      maxLoss: '(Higher strike - Lower strike) - Net credit',
      breakeven: 'Short strike - net credit',
      riskRewardRatio: 'Limited profit, limited risk'
    },
    example: {
      setup: 'AAPL trading at $185',
      entry: 'Sell $175 Put for $4, Buy $170 Put for $2 → $2 credit',
      target: 'AAPL stays above $175 at expiration',
      stopLoss: 'Exit if spread widens to $4 (100% loss)',
      outcome: 'Above $175: Keep full $200 credit (100% return). Below $170: Lose $300'
    },
    pros: [
      'High probability strategy (~70%+)',
      'Time decay is your friend',
      'Defined risk from the start',
      'Can be used for monthly income'
    ],
    cons: [
      'Limited profit relative to risk',
      'Can lose 2-3x the premium collected',
      'Early assignment risk',
      'Hard to repair losing trades'
    ],
    beginnerTips: [
      'Sell at support levels identified on charts',
      'Target 30 delta puts for balanced risk/reward',
      'Close at 50-75% profit to reduce tail risk',
      'Use 30-45 DTE for optimal theta decay',
      'Size positions so max loss doesn\'t exceed 2% of account'
    ],
    difficulty: 'Intermediate'
  },
  IC: {
    id: 'IC',
    name: 'Iron Condor',
    shortDescription: 'Sell both a call spread and put spread - profit from low volatility',
    fullDescription: 'An Iron Condor combines a Call Credit Spread and a Put Credit Spread on the same stock with the same expiration. You collect two credits and profit if the stock stays within a range. This is a neutral strategy that benefits from time decay and low volatility.',
    marketCondition: 'Neutral - expecting stock to trade sideways within a range',
    riskProfile: {
      maxProfit: 'Total net credit from both spreads',
      maxLoss: '(Spread width) - Net credit',
      breakeven: 'Two breakevens: (Short put - credit) and (Short call + credit)',
      riskRewardRatio: 'Limited profit, limited risk'
    },
    example: {
      setup: 'SPY at $520, expecting low volatility',
      entry: 'Sell $505/$500 put spread for $1.50, Sell $535/$540 call spread for $1.50 → $3 total credit',
      target: 'SPY stays between $505-$535 at expiration',
      stopLoss: 'Exit if either spread widens to $3 (100% loss on one side)',
      outcome: 'Within range: Keep $300 credit (100%). Outside: Lose up to $200'
    },
    pros: [
      'Profit from time decay on both sides',
      'High probability of profit (60-70%)',
      'Defined risk and reward',
      'Works well in low volatility environments'
    ],
    cons: [
      'Small profits relative to potential loss',
      'Requires active management',
      'Vulnerable to large moves (earnings, news)',
      'Four legs mean higher commissions'
    ],
    beginnerTips: [
      'Start with wider spreads for higher win rate',
      'Trade in low volatility (VIX < 20)',
      'Close at 50% profit to reduce risk',
      'Avoid holding through earnings or Fed meetings',
      'Manage winners early, let losers have time to recover'
    ],
    difficulty: 'Advanced'
  },
  STRADDLE: {
    id: 'STRADDLE',
    name: 'Long Straddle',
    shortDescription: 'Buy both a call and put at the same strike - profit from big moves either direction',
    fullDescription: 'A Long Straddle involves buying both a call and a put at the same strike price (usually at-the-money). You profit from large price movements in either direction. This strategy is ideal before major catalysts when you expect volatility but are unsure of direction.',
    marketCondition: 'High volatility expected - anticipating large move up OR down',
    riskProfile: {
      maxProfit: 'Unlimited (upside from call, downside from put)',
      maxLoss: 'Total premium paid for both options',
      breakeven: 'Two breakevens: (Strike + total premium) and (Strike - total premium)',
      riskRewardRatio: 'Unlimited potential, limited risk'
    },
    example: {
      setup: 'NVDA at $450, earnings tomorrow',
      entry: 'Buy $450 Call for $20, Buy $450 Put for $18 → $38 total cost',
      target: 'NVDA moves to $500 or $400',
      stopLoss: 'Exit if premium drops to $15 total (61% loss)',
      outcome: 'At $500: ($50 - $38) × 100 = $1,200 profit. At $400: ($50 - $38) × 100 = $1,200 profit'
    },
    pros: [
      'Profit from big moves in either direction',
      'Unlimited profit potential',
      'Known maximum loss',
      'Ideal for uncertain high-impact events'
    ],
    cons: [
      'Expensive - paying for two options',
      'Double theta decay',
      'Volatility crush after events',
      'Needs large move to overcome cost'
    ],
    beginnerTips: [
      'Only use before major catalysts (earnings, FDA, etc.)',
      'Check implied volatility - avoid when already elevated',
      'Close profitable leg and let other run',
      'Consider selling straddle instead (but unlimited risk)',
      'Calculate breakeven moves before entering'
    ],
    difficulty: 'Advanced'
  },
  STRANGLE: {
    id: 'STRANGLE',
    name: 'Long Strangle',
    shortDescription: 'Buy an OTM call and OTM put - cheaper than straddle, needs bigger move',
    fullDescription: 'A Long Strangle is similar to a straddle but uses out-of-the-money options. You buy an OTM call and an OTM put. It\'s cheaper than a straddle but requires a larger move to profit. This strategy works best when expecting extreme volatility.',
    marketCondition: 'Extreme volatility expected - anticipating huge move in either direction',
    riskProfile: {
      maxProfit: 'Unlimited potential in either direction',
      maxLoss: 'Total premium paid for both options',
      breakeven: 'Two breakevens: (Call strike + total premium) and (Put strike - total premium)',
      riskRewardRatio: 'Lower cost than straddle, but needs bigger move'
    },
    example: {
      setup: 'TSLA at $250, major announcement expected',
      entry: 'Buy $270 Call for $8, Buy $230 Put for $7 → $15 total cost',
      target: 'TSLA moves to $300 or $200',
      stopLoss: 'Exit if premium drops to $5 total (67% loss)',
      outcome: 'At $300: ($30 - $15) × 100 = $1,500 profit. At $200: ($30 - $15) × 100 = $1,500 profit'
    },
    pros: [
      'Lower cost than straddle',
      'Unlimited profit potential both ways',
      'Defined maximum risk',
      'Lower breakeven moves than straddle'
    ],
    cons: [
      'Needs even larger move than straddle',
      'Still subject to volatility crush',
      'Can lose 100% easily',
      'Time decay on both legs'
    ],
    beginnerTips: [
      'Use when IV is low before known catalyst',
      'Sell immediately after big move, don\'t wait',
      'Consider 10-15% OTM strikes for balance',
      'Close at 50% profit - don\'t get greedy',
      'Avoid if implied move already prices in expected move'
    ],
    difficulty: 'Advanced'
  }
};

// Helper function to get strategy by ID
export const getStrategyEducation = (strategyId: string): StrategyEducation | null => {
  return STRATEGY_EDUCATION[strategyId?.toUpperCase()] ?? null;
};

// Get all strategies as array
export const getAllStrategies = (): StrategyEducation[] => {
  return Object.values(STRATEGY_EDUCATION);
};