import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

interface PolygonQuote {
  symbol: string;
  last: number;
  lastSize: number;
  bid: number;
  bidSize: number;
  ask: number;
  askSize: number;
  volume: number;
  timestamp: number;
}

interface PolygonOptionsChain {
  symbol: string;
  strike: number;
  expiration: string;
  type: "call" | "put";
  bid: number;
  ask: number;
  last: number;
  volume: number;
  openInterest: number;
  impliedVolatility: number;
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
}

@Injectable()
export class PolygonService {
  private readonly logger = new Logger(PolygonService.name);
  private readonly apiKey: string;
  private readonly baseUrl = "https://api.polygon.io";

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("POLYGON_API_KEY") ?? "";
  }

  /**
   * Get real-time quote for a symbol
   */
  async getQuote(symbol: string): Promise<PolygonQuote | null> {
    if (!this.apiKey) {
      this.logger.warn("POLYGON_API_KEY not configured");
      return null;
    }

    try {
      const response = await axios.get(
        `${this.baseUrl}/v2/last/trade/${symbol}`,
        {
          params: { apiKey: this.apiKey },
          timeout: 10000,
        },
      );

      return response.data?.results ?? null;
    } catch (error) {
      this.logger.error(`Failed to fetch quote for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get options chain for a symbol
   */
  async getOptionsChain(
    symbol: string,
    expirationDate?: string,
  ): Promise<PolygonOptionsChain[]> {
    if (!this.apiKey) return [];

    try {
      const params: any = {
        apiKey: this.apiKey,
        underlying_asset: symbol,
      };

      if (expirationDate) {
        params.expiration_date = expirationDate;
      }

      const response = await axios.get(
        `${this.baseUrl}/v3/snapshot/options/${symbol}`,
        {
          params,
          timeout: 15000,
        },
      );

      return response.data?.results ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch options chain for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }

  /**
   * Get historical OHLCV data
   */
  async getHistoricalBars(
    symbol: string,
    from: string,
    to: string,
    timespan = "day",
  ): Promise<any[]> {
    if (!this.apiKey) return [];

    try {
      const response = await axios.get(
        `${this.baseUrl}/v2/aggs/ticker/${symbol}/range/1/${timespan}/${from}/${to}`,
        {
          params: { apiKey: this.apiKey },
          timeout: 15000,
        },
      );

      return response.data?.results ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch historical bars for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }
}
