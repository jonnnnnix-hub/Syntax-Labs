import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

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
  private readonly baseUrl = "https://finnhub.io/api/v1";

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("FINNHUB_API_KEY") ?? "";
  }

  /**
   * Get company news for a symbol
   */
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

      const response = await axios.get<FinnhubNews[]>(
        `${this.baseUrl}/company-news`,
        {
          params: {
            token: this.apiKey,
            symbol,
            from,
            to,
          },
          timeout: 10000,
        },
      );

      return response.data ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch news for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }

  /**
   * Get market news (general)
   */
  async getMarketNews(category = "general"): Promise<FinnhubNews[]> {
    if (!this.apiKey) return [];

    try {
      const response = await axios.get<FinnhubNews[]>(`${this.baseUrl}/news`, {
        params: {
          token: this.apiKey,
          category,
        },
        timeout: 10000,
      });

      return response.data ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch market news: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }

  /**
   * Get news sentiment for a symbol
   */
  async getSentiment(symbol: string): Promise<FinnhubSentiment | null> {
    if (!this.apiKey) return null;

    try {
      const response = await axios.get(`${this.baseUrl}/news-sentiment`, {
        params: {
          token: this.apiKey,
          symbol,
        },
        timeout: 10000,
      });

      return response.data ?? null;
    } catch (error) {
      this.logger.error(`Failed to fetch sentiment for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get earnings calendar
   */
  async getEarnings(symbol: string): Promise<any[]> {
    if (!this.apiKey) return [];

    try {
      const response = await axios.get(`${this.baseUrl}/stock/earnings`, {
        params: {
          token: this.apiKey,
          symbol,
        },
        timeout: 10000,
      });

      return response.data ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch earnings for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }
}
