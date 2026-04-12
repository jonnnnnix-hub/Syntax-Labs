import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

/**
 * FREE Alpha Vantage API (25 calls/day free tier)
 * Provides technical indicators and news
 */
@Injectable()
export class AlphaVantageService {
  private readonly logger = new Logger(AlphaVantageService.name);
  private readonly apiKey: string;
  private readonly baseUrl = "https://www.alphavantage.co/query";

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("ALPHA_VANTAGE_API_KEY") ?? "";
  }

  /**
   * Get news and sentiment for a ticker or topic
   */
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

      const response = await axios.get(this.baseUrl, {
        params,
        timeout: 10000,
      });

      return response.data;
    } catch (error) {
      this.logger.error(`Failed to fetch news sentiment: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get SMA (Simple Moving Average)
   */
  async getSMA(
    symbol: string,
    interval = "daily",
    timePeriod = 20,
  ): Promise<any> {
    if (!this.apiKey) return null;

    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          function: "SMA",
          symbol,
          interval,
          time_period: timePeriod,
          series_type: "close",
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      return response.data;
    } catch (error) {
      this.logger.error(`Failed to fetch SMA for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get top gainers/losers
   */
  async getTopGainersLosers(): Promise<any> {
    if (!this.apiKey) return null;

    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          function: "TOP_GAINERS_LOSERS",
          apikey: this.apiKey,
        },
        timeout: 10000,
      });

      return response.data;
    } catch (error) {
      this.logger.error(`Failed to fetch top gainers/losers: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }
}
