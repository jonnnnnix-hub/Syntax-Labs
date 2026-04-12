import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";

interface FinnhubNews {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

interface FinnhubSentiment {
  symbol: string;
  sentiment: number; // -1 to 1
  score: number;
}

@Injectable()
export class FinnhubService {
  private readonly logger = new Logger(FinnhubService.name);
  private readonly apiKey: string;
  private readonly client: AxiosInstance;

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("FINNHUB_API_KEY") ?? "";
    this.client = axios.create({
      baseURL: "https://finnhub.io/api/v1",
      timeout: 10000,
      headers: {
        "X-Finnhub-Token": this.apiKey,
      },
    });
  }

  async getNews(
    symbol: string,
    fromDate?: string,
    toDate?: string,
  ): Promise<FinnhubNews[]> {
    if (!this.apiKey) {
      this.logger.warn("FINNHUB_API_KEY not configured");
      return [];
    }

    try {
      const from =
        fromDate ??
        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0];
      const to = toDate ?? new Date().toISOString().split("T")[0];

      const response = await this.client.get<FinnhubNews[]>("/company-news", {
        params: { symbol, from, to },
      });

      return response.data ?? [];
    } catch (error) {
      this.logger.error(
        `Failed to fetch news for ${symbol}: ${(error as Error).message}`,
      );
      return [];
    }
  }

  async getMarketNews(category = "general"): Promise<FinnhubNews[]> {
    if (!this.apiKey) return [];

    try {
      const response = await this.client.get<FinnhubNews[]>("/news", {
        params: { category },
      });

      return response.data ?? [];
    } catch (error) {
      this.logger.error(
        `Failed to fetch market news: ${(error as Error).message}`,
      );
      return [];
    }
  }

  async getSentiment(symbol: string): Promise<FinnhubSentiment | null> {
    if (!this.apiKey) return null;

    try {
      const response = await this.client.get("/news-sentiment", {
        params: { symbol },
      });

      return response.data ?? null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch sentiment for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getEarnings(symbol: string): Promise<any[]> {
    if (!this.apiKey) return [];

    try {
      const response = await this.client.get("/stock/earnings", {
        params: { symbol },
      });

      return response.data ?? [];
    } catch (error) {
      this.logger.error(
        `Failed to fetch earnings for ${symbol}: ${(error as Error).message}`,
      );
      return [];
    }
  }
}
