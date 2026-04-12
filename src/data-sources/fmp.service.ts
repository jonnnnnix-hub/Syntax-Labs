import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

interface FmpQuote {
  symbol: string;
  price: number;
  changesPercentage: number;
  change: number;
  dayLow: number;
  dayHigh: number;
  yearHigh: number;
  yearLow: number;
  marketCap: number;
  priceAvg50: number;
  priceAvg200: number;
  volume: number;
  avgVolume: number;
  open: number;
  previousClose: number;
  eps: number;
  pe: number;
  earningsAnnouncement?: string;
}

interface EarningsCalendar {
  date: string;
  symbol: string;
  eps: number;
  epsEstimated: number;
  time: string;
  revenue: number;
  revenueEstimated: number;
}

@Injectable()
export class FmpService {
  private readonly logger = new Logger(FmpService.name);
  private readonly apiKey: string;
  private readonly baseUrl = "https://financialmodelingprep.com/api/v3";

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("FMP_API_KEY") ?? "";
  }

  /**
   * Get real-time quote for a symbol
   */
  async getQuote(symbol: string): Promise<FmpQuote | null> {
    if (!this.apiKey) {
      this.logger.warn("FMP_API_KEY not configured");
      return null;
    }

    try {
      const response = await axios.get<FmpQuote[]>(
        `${this.baseUrl}/quote/${symbol}`,
        {
          params: { apikey: this.apiKey },
          timeout: 10000,
        },
      );

      return response.data?.[0] ?? null;
    } catch (error) {
      this.logger.error(`Failed to fetch quote for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get earnings calendar for upcoming earnings
   */
  async getEarningsCalendar(
    fromDate?: string,
    toDate?: string,
  ): Promise<EarningsCalendar[]> {
    if (!this.apiKey) return [];

    try {
      const params: any = { apikey: this.apiKey };
      if (fromDate) params.from = fromDate;
      if (toDate) params.to = toDate;

      const response = await axios.get<EarningsCalendar[]>(
        `${this.baseUrl}/earning_calendar`,
        {
          params,
          timeout: 10000,
        },
      );

      return response.data ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch earnings calendar: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }

  /**
   * Get company profile
   */
  async getProfile(symbol: string): Promise<any> {
    if (!this.apiKey) return null;

    try {
      const response = await axios.get(`${this.baseUrl}/profile/${symbol}`, {
        params: { apikey: this.apiKey },
        timeout: 10000,
      });

      return response.data?.[0] ?? null;
    } catch (error) {
      this.logger.error(`Failed to fetch profile for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get analyst recommendations
   */
  async getAnalystRecommendations(symbol: string): Promise<any[]> {
    if (!this.apiKey) return [];

    try {
      const response = await axios.get(
        `${this.baseUrl}/analyst-stock-recommendations/${symbol}`,
        {
          params: { apikey: this.apiKey },
          timeout: 10000,
        },
      );

      return response.data ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch analyst recommendations for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }
}
