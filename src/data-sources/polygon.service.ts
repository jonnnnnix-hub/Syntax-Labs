import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";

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
  private readonly client: AxiosInstance;

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("POLYGON_API_KEY") ?? "";
    this.client = axios.create({
      baseURL: "https://api.polygon.io",
      timeout: 15000,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
    });
  }

  async getQuote(symbol: string): Promise<PolygonQuote | null> {
    if (!this.apiKey) {
      this.logger.warn("POLYGON_API_KEY not configured");
      return null;
    }

    try {
      const response = await this.client.get(`/v2/last/trade/${symbol}`);

      return response.data?.results ?? null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch quote for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getOptionsChain(
    symbol: string,
    expirationDate?: string,
  ): Promise<PolygonOptionsChain[]> {
    if (!this.apiKey) return [];

    try {
      const params: any = {
        underlying_asset: symbol,
      };

      if (expirationDate) {
        params.expiration_date = expirationDate;
      }

      const response = await this.client.get(`/v3/snapshot/options/${symbol}`, {
        params,
      });

      return response.data?.results ?? [];
    } catch (error) {
      this.logger.error(
        `Failed to fetch options chain for ${symbol}: ${(error as Error).message}`,
      );
      return [];
    }
  }

  async getHistoricalBars(
    symbol: string,
    from: string,
    to: string,
    timespan = "day",
  ): Promise<any[]> {
    if (!this.apiKey) return [];

    try {
      const response = await this.client.get(
        `/v2/aggs/ticker/${symbol}/range/1/${timespan}/${from}/${to}`,
      );

      return response.data?.results ?? [];
    } catch (error) {
      this.logger.error(
        `Failed to fetch historical bars for ${symbol}: ${(error as Error).message}`,
      );
      return [];
    }
  }
}
