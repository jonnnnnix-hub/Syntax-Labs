import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";

export interface AlpacaOrder {
  id: string;
  clientOrderId: string;
  symbol: string;
  qty: string;
  side: "buy" | "sell";
  type: string;
  status: string;
  filledQty: string;
  filledAvgPrice: string;
  createdAt: string;
  filledAt: string | null;
}

export interface AlpacaPosition {
  symbol: string;
  qty: string;
  side: string;
  marketValue: string;
  costBasis: string;
  unrealizedPl: string;
  unrealizedPlpc: string;
  currentPrice: string;
  avgEntryPrice: string;
}

export interface AlpacaAccount {
  id: string;
  status: string;
  currency: string;
  cash: string;
  portfolioValue: string;
  equity: string;
  buyingPower: string;
}

export interface AlpacaQuote {
  symbol: string;
  last: { price: number; timestamp: string };
  bid: { price: number; size: number };
  ask: { price: number; size: number };
}

@Injectable()
export class AlpacaService {
  private readonly logger = new Logger(AlpacaService.name);
  private readonly tradingClient: AxiosInstance;
  private readonly dataClient: AxiosInstance;
  private readonly isConfigured: boolean;

  constructor(private config: ConfigService) {
    const apiKey = this.config.get<string>("ALPACA_API_KEY") ?? "";
    const apiSecret = this.config.get<string>("ALPACA_API_SECRET") ?? "";

    // Default to Alpaca paper trading endpoint.
    // Set ALPACA_BASE_URL=https://api.alpaca.markets/v2 for live trading.
    const baseUrl =
      this.config.get<string>("ALPACA_BASE_URL") ??
      "https://paper-api.alpaca.markets/v2";

    this.isConfigured = !!(apiKey && apiSecret);

    this.tradingClient = axios.create({
      baseURL: baseUrl,
      timeout: 15000,
      headers: {
        "APCA-API-KEY-ID": apiKey,
        "APCA-API-SECRET-KEY": apiSecret,
        "Content-Type": "application/json",
      },
    });

    this.dataClient = axios.create({
      baseURL: "https://data.alpaca.markets",
      timeout: 10000,
      headers: {
        "APCA-API-KEY-ID": apiKey,
        "APCA-API-SECRET-KEY": apiSecret,
      },
    });

    if (this.isConfigured) {
      this.logger.log(
        `Alpaca initialized — endpoint: ${baseUrl.includes("paper") ? "PAPER" : "LIVE"}`,
      );
    } else {
      this.logger.warn(
        "Alpaca not configured — set ALPACA_API_KEY and ALPACA_API_SECRET",
      );
    }
  }

  get configured(): boolean {
    return this.isConfigured;
  }

  // ─── ACCOUNT ──────────────────────────────────────────────────

  async getAccount(): Promise<AlpacaAccount | null> {
    if (!this.isConfigured) return null;
    try {
      const { data } = await this.tradingClient.get<any>("/account");
      return {
        id: data.id,
        status: data.status,
        currency: data.currency,
        cash: data.cash,
        portfolioValue: data.portfolio_value,
        equity: data.equity,
        buyingPower: data.buying_power,
      };
    } catch (err) {
      this.logger.error(
        `Failed to fetch account: ${(err as Error).message}`,
      );
      return null;
    }
  }

  // ─── ORDERS ───────────────────────────────────────────────────

  /**
   * Submit a market buy order.
   * qty is in dollars (notional) if fractional, or shares.
   */
  async submitMarketBuy(
    symbol: string,
    notional: number,
    clientOrderId?: string,
  ): Promise<AlpacaOrder | null> {
    if (!this.isConfigured) return null;
    try {
      const { data } = await this.tradingClient.post<any>("/orders", {
        symbol,
        notional: notional.toFixed(2),
        side: "buy",
        type: "market",
        time_in_force: "day",
        ...(clientOrderId && { client_order_id: clientOrderId }),
      });

      this.logger.log(
        `📤 Order submitted: BUY $${notional.toFixed(2)} of ${symbol} | Order ID: ${data.id}`,
      );

      return this.mapOrder(data);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ?? (err as Error).message;
      this.logger.error(`Failed to submit buy for ${symbol}: ${msg}`);
      return null;
    }
  }

  /**
   * Submit a market sell order (close position).
   */
  async submitMarketSell(
    symbol: string,
    qty: string,
    clientOrderId?: string,
  ): Promise<AlpacaOrder | null> {
    if (!this.isConfigured) return null;
    try {
      const { data } = await this.tradingClient.post<any>("/orders", {
        symbol,
        qty,
        side: "sell",
        type: "market",
        time_in_force: "day",
        ...(clientOrderId && { client_order_id: clientOrderId }),
      });

      this.logger.log(
        `📤 Order submitted: SELL ${qty} shares of ${symbol} | Order ID: ${data.id}`,
      );

      return this.mapOrder(data);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ?? (err as Error).message;
      this.logger.error(`Failed to submit sell for ${symbol}: ${msg}`);
      return null;
    }
  }

  /**
   * Close a specific position by symbol.
   */
  async closePosition(symbol: string): Promise<AlpacaOrder | null> {
    if (!this.isConfigured) return null;
    try {
      const { data } = await this.tradingClient.delete<any>(
        `/positions/${symbol}`,
      );
      this.logger.log(`📤 Position close submitted: ${symbol}`);
      return this.mapOrder(data);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ?? (err as Error).message;
      this.logger.error(`Failed to close position ${symbol}: ${msg}`);
      return null;
    }
  }

  /**
   * Get order by ID.
   */
  async getOrder(orderId: string): Promise<AlpacaOrder | null> {
    if (!this.isConfigured) return null;
    try {
      const { data } = await this.tradingClient.get<any>(
        `/orders/${orderId}`,
      );
      return this.mapOrder(data);
    } catch (err) {
      this.logger.error(
        `Failed to fetch order ${orderId}: ${(err as Error).message}`,
      );
      return null;
    }
  }

  // ─── POSITIONS ────────────────────────────────────────────────

  async getPositions(): Promise<AlpacaPosition[]> {
    if (!this.isConfigured) return [];
    try {
      const { data } = await this.tradingClient.get<any[]>("/positions");
      return data.map((p) => ({
        symbol: p.symbol,
        qty: p.qty,
        side: p.side,
        marketValue: p.market_value,
        costBasis: p.cost_basis,
        unrealizedPl: p.unrealized_pl,
        unrealizedPlpc: p.unrealized_plpc,
        currentPrice: p.current_price,
        avgEntryPrice: p.avg_entry_price,
      }));
    } catch (err) {
      this.logger.error(
        `Failed to fetch positions: ${(err as Error).message}`,
      );
      return [];
    }
  }

  async getPosition(symbol: string): Promise<AlpacaPosition | null> {
    if (!this.isConfigured) return null;
    try {
      const { data } = await this.tradingClient.get<any>(
        `/positions/${symbol}`,
      );
      return {
        symbol: data.symbol,
        qty: data.qty,
        side: data.side,
        marketValue: data.market_value,
        costBasis: data.cost_basis,
        unrealizedPl: data.unrealized_pl,
        unrealizedPlpc: data.unrealized_plpc,
        currentPrice: data.current_price,
        avgEntryPrice: data.avg_entry_price,
      };
    } catch (err) {
      // 404 = no position, not an error
      return null;
    }
  }

  // ─── MARKET DATA ──────────────────────────────────────────────

  /**
   * Get latest quote for a symbol via Alpaca data API.
   */
  async getLatestQuote(
    symbol: string,
  ): Promise<{ price: number; bid: number; ask: number } | null> {
    if (!this.isConfigured) return null;
    try {
      const { data } = await this.dataClient.get<any>(
        `/v2/stocks/${symbol}/quotes/latest`,  // data API always uses /v2
      );
      const q = data.quote;
      return {
        price: (q.bp + q.ap) / 2, // midpoint
        bid: q.bp,
        ask: q.ap,
      };
    } catch (err) {
      this.logger.error(
        `Failed to fetch quote for ${symbol}: ${(err as Error).message}`,
      );
      return null;
    }
  }

  /**
   * Get historical bars for ATR calculation.
   */
  async getHistoricalBars(
    symbol: string,
    days: number = 20,
  ): Promise<
    Array<{ high: number; low: number; close: number; open: number }> | null
  > {
    if (!this.isConfigured) return null;
    try {
      const end = new Date();
      const start = new Date(end.getTime() - days * 2 * 24 * 60 * 60 * 1000); // extra buffer for weekends
      const { data } = await this.dataClient.get<any>(
        `/v2/stocks/${symbol}/bars`,  // data API always uses /v2
        {
          params: {
            timeframe: "1Day",
            start: start.toISOString(),
            end: end.toISOString(),
            limit: days,
            adjustment: "split",
          },
        },
      );
      return (data.bars ?? []).map((b: any) => ({
        high: b.h,
        low: b.l,
        close: b.c,
        open: b.o,
      }));
    } catch (err) {
      this.logger.error(
        `Failed to fetch bars for ${symbol}: ${(err as Error).message}`,
      );
      return null;
    }
  }

  /**
   * Calculate 14-day ATR from historical bars.
   */
  async getATR(symbol: string, period: number = 14): Promise<number | null> {
    const bars = await this.getHistoricalBars(symbol, period + 5);
    if (!bars || bars.length < period) return null;

    const trueRanges: number[] = [];
    for (let i = 1; i < bars.length; i++) {
      const tr = Math.max(
        bars[i].high - bars[i].low,
        Math.abs(bars[i].high - bars[i - 1].close),
        Math.abs(bars[i].low - bars[i - 1].close),
      );
      trueRanges.push(tr);
    }

    // Simple moving average of true range
    const recentTRs = trueRanges.slice(-period);
    return recentTRs.reduce((s, v) => s + v, 0) / recentTRs.length;
  }

  // ─── HELPERS ──────────────────────────────────────────────────

  private mapOrder(data: any): AlpacaOrder {
    return {
      id: data.id,
      clientOrderId: data.client_order_id,
      symbol: data.symbol,
      qty: data.qty ?? data.notional,
      side: data.side,
      type: data.type,
      status: data.status,
      filledQty: data.filled_qty,
      filledAvgPrice: data.filled_avg_price,
      createdAt: data.created_at,
      filledAt: data.filled_at,
    };
  }
}
