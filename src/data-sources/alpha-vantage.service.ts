import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";

@Injectable()
export class AlphaVantageService {
  private readonly logger = new Logger(AlphaVantageService.name);
  private readonly apiKey: string;
  private readonly client: AxiosInstance;

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("ALPHA_VANTAGE_API_KEY") ?? "";
    this.client = axios.create({
      baseURL: "https://www.alphavantage.co",
      timeout: 10000,
    });
  }

  async getNewsSentiment(ticker?: string, topics?: string): Promise<any> {
    if (!this.apiKey) {
      this.logger.warn("ALPHA_VANTAGE_API_KEY not configured");
      return null;
    }

    try {
      const params: any = {
        function: "NEWS_SENTIMENT",
        apikey: this.apiKey,
      };

      if (ticker) params.tickers = ticker;
      if (topics) params.topics = topics;

      const response = await this.client.get("/query", { params });

      return response.data;
    } catch (error) {
      this.logger.error(
        `Failed to fetch news sentiment: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getSMA(
    symbol: string,
    interval = "daily",
    timePeriod = 20,
  ): Promise<any> {
    if (!this.apiKey) return null;

    try {
      const response = await this.client.get("/query", {
        params: {
          function: "SMA",
          symbol,
          interval,
          time_period: timePeriod,
          series_type: "close",
          apikey: this.apiKey,
        },
      });

      return response.data;
    } catch (error) {
      this.logger.error(
        `Failed to fetch SMA for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getTopGainersLosers(): Promise<any> {
    if (!this.apiKey) return null;

    try {
      const response = await this.client.get("/query", {
        params: {
          function: "TOP_GAINERS_LOSERS",
          apikey: this.apiKey,
        },
      });

      return response.data;
    } catch (error) {
      this.logger.error(
        `Failed to fetch top gainers/losers: ${(error as Error).message}`,
      );
      return null;
    }
  }
}
