export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Pick {
  id: string;
  ticker: string;
  strategy: string;
  strikePrice: number;
  expiry: string;
  entryPrice: number;
  targetPrice: number;
  stopLoss: number;
  aiScore: number;
  successRate: number;
  createdAt: string;
}

export interface WatchlistItem {
  id: string;
  pick: Pick;
  savedAt: string;
}

export interface Position {
  id: string;
  userId: string;
  pickId: string | null;
  ticker: string;
  strategy: string;
  strikePrice: number;
  expiry: string;
  entryPrice: number;
  exitPrice: number | null;
  quantity: number;
  stopLoss: number | null;
  targetPrice: number | null;
  pnl: number | null;
  status: 'active' | 'closed';
  checkEntry: boolean;
  checkStopLoss: boolean;
  checkTarget: boolean;
  notes: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  id: string;
  userId: string;
  defaultBroker: string | null;
  successRateThreshold: number;
  pushEnabled: boolean;
  newPicksNotify: boolean;
  portfolioAlertsNotify: boolean;
}

export interface PerformanceData {
  totalTrades: number;
  winRate: number;
  totalPnl: number;
  avgWin: number;
  avgLoss: number;
  bestTrade: { ticker: string; pnl: number; strategy: string } | null;
  worstTrade: { ticker: string; pnl: number; strategy: string } | null;
  pnlTimeline: { date: string; cumulativePnl: number }[];
  monthlyBreakdown: { month: string; wins: number; losses: number }[];
}

export interface CreatePositionDto {
  ticker: string;
  strategy: string;
  strikePrice: number;
  expiry: string;
  entryPrice: number;
  quantity: number;
  stopLoss?: number | null;
  targetPrice?: number | null;
  notes?: string | null;
  pickId?: string | null;
}

export interface UpdatePositionDto {
  exitPrice?: number;
  status?: 'active' | 'closed';
  stopLoss?: number;
  targetPrice?: number;
  notes?: string;
  checkEntry?: boolean;
  checkStopLoss?: boolean;
  checkTarget?: boolean;
}
