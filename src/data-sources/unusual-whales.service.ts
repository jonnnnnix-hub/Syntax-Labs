import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

interface OptionsFlow {
  symbol: string;
  date: string;
  time: string;
  strike: number;
  expiration: string;
  call_put: "call" | "put";
  sentiment: "bullish" | "bearish" | "neutral";
  premium: number;
  size: number;
  volume: number;
  open_interest: number;
  underlying_price: number;
}

interface DarkPoolPrint {
  symbol: string;
  size: number;
  price: number;
  time: string;
  date: string;
}

@Injectable()
export class UnusualWhalesService {
  private readonly logger = new Logger(UnusualWhalesService.name);
  private readonly apiKey: string;
  private readonly baseUrl = "https://api.unusualwhales.com/api";

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("UNUSUAL_WHALES_API_KEY") ?? "";
  }

  /**
   * Get unusual options activity (flow)
   */
  async getOptionsFlow(symbol?: string): Promise<OptionsFlow[]> {
    if (!this.apiKey) {
      this.logger.warn("UNUSUAL_WHALES_API_KEY not configured");
      return [];
    }

    try {
      const params: any = {};
      if (symbol) params.symbol = symbol;

      const response = await axios.get<OptionsFlow[]>(
        `${this.baseUrl}/options-flow`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
          params,
          timeout: 15000,
        },
      );

      return response.data ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch options flow: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }

  /**
   * Get dark pool prints
   */
  async getDarkPoolPrints(symbol?: string): Promise<DarkPoolPrint[]> {
    if (!this.apiKey) return [];

    try {
      const params: any = {};
      if (symbol) params.symbol = symbol;

      const response = await axios.get<DarkPoolPrint[]>(
        `${this.baseUrl}/darkpool`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
          params,
          timeout: 15000,
        },
      );

      return response.data ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch dark pool prints: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }

  /**
   * Get insider trades
   */
  async getInsiderTrades(symbol: string): Promise<any[]> {
    if (!this.apiKey) return [];

    try {
      const response = await axios.get(
        `${this.baseUrl}/insider-trades/${symbol}`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
          timeout: 10000,
        },
      );

      return response.data ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch insider trades for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }
}
