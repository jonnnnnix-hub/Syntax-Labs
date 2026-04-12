import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";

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
  private readonly client: AxiosInstance;

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("FMP_API_KEY") ?? "";
    this.client = axios.create({
      baseURL: "https://financialmodelingprep.com/api/v3",
      timeout: 10000,
    });
  }

  async getQuote(symbol: string): Promise<FmpQuote | null> {
    if (!this.apiKey) {
      this.logger.warn("FMP_API_KEY not configured");
      return null;
    }

    try {
      const response = await this.client.get<FmpQuote[]>(`/quote/${symbol}`, {
        params: { apikey: this.apiKey },
      });

      return response.data?.[0] ?? null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch quote for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getEarningsCalendar(
    fromDate?: string,
    toDate?: string,
  ): Promise<EarningsCalendar[]> {
    if (!this.apiKey) return [];

    try {
      const params: any = { apikey: this.apiKey };
      if (fromDate) params.from = fromDate;
      if (toDate) params.to = toDate;

      const response = await this.client.get<EarningsCalendar[]>(
        "/earning_calendar",
        { params },
      );

      return response.data ?? [];
    } catch (error) {
      this.logger.error(
        `Failed to fetch earnings calendar: ${(error as Error).message}`,
      );
      return [];
    }
  }

  async getProfile(symbol: string): Promise<any> {
    if (!this.apiKey) return null;

    try {
      const response = await this.client.get(`/profile/${symbol}`, {
        params: { apikey: this.apiKey },
      });

      return response.data?.[0] ?? null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch profile for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getAnalystRecommendations(symbol: string): Promise<any[]> {
    if (!this.apiKey) return [];

    try {
      const response = await this.client.get(
        `/analyst-stock-recommendations/${symbol}`,
        {
          params: { apikey: this.apiKey },
        },
      );

      return response.data ?? [];
    } catch (error) {
      this.logger.error(
        `Failed to fetch analyst recommendations for ${symbol}: ${(error as Error).message}`,
      );
      return [];
    }
  }
}
