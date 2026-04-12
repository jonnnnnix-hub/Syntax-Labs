import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

interface OratsStrike {
  ticker: string;
  tradeDate: string;
  expirDate: string;
  strike: number;
  stockPrice: number;
  callVolume: number;
  callOpenInterest: number;
  callBidPrice: number;
  callValue: number;
  callAskPrice: number;
  putVolume: number;
  putOpenInterest: number;
  putBidPrice: number;
  putValue: number;
  putAskPrice: number;
  callBidIv: number;
  callMidIv: number;
  callAskIv: number;
  smvVol: number;
  putBidIv: number;
  putMidIv: number;
  putAskIv: number;
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
}

@Injectable()
export class OratsService {
  private readonly logger = new Logger(OratsService.name);
  private readonly apiKey: string;
  private readonly baseUrl = "https://api.orats.io/datav2";

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("ORATS_API_KEY") ?? "";
  }

  /**
   * Get options strikes data for a symbol
   * Includes Greeks, IV, volume, OI
   */
  async getStrikes(symbol: string): Promise<OratsStrike[]> {
    if (!this.apiKey) {
      this.logger.warn("ORATS_API_KEY not configured");
      return [];
    }

    try {
      const response = await axios.get<{ data: OratsStrike[] }>(
        `${this.baseUrl}/strikes`,
        {
          params: {
            token: this.apiKey,
            ticker: symbol,
          },
          timeout: 15000,
        },
      );

      return response.data?.data ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch strikes for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }

  /**
   * Get IV rank (implied volatility percentile)
   * IV Rank > 50 = expensive options, < 50 = cheap options
   */
  async getIVRank(symbol: string): Promise<number | null> {
    if (!this.apiKey) return null;

    try {
      const response = await axios.get<{ data: any[] }>(
        `${this.baseUrl}/hist/ivrank`,
        {
          params: {
            token: this.apiKey,
            ticker: symbol,
          },
          timeout: 10000,
        },
      );

      const latest = response.data?.data?.[0];
      return latest?.ivRank ?? null;
    } catch (error) {
      this.logger.error(`Failed to fetch IV rank for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get historical volatility data
   */
  async getVolatility(symbol: string): Promise<any> {
    if (!this.apiKey) return null;

    try {
      const response = await axios.get<{ data: any[] }>(
        `${this.baseUrl}/hist/volatility`,
        {
          params: {
            token: this.apiKey,
            ticker: symbol,
          },
          timeout: 10000,
        },
      );

      return response.data?.data?.[0] ?? null;
    } catch (error) {
      this.logger.error(`Failed to fetch volatility for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }
}
