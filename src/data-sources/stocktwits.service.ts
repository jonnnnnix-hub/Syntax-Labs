import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

interface StockTwitsMessage {
  id: number;
  body: string;
  created_at: string;
  user: {
    username: string;
    followers: number;
  };
  symbols: Array<{ symbol: string }>;
  sentiment?: "bullish" | "bearish";
}

interface StockTwitsTrending {
  symbol: string;
  title: string;
  watchlist_count: number;
}

@Injectable()
export class StockTwitsService {
  private readonly logger = new Logger(StockTwitsService.name);
  private readonly accessToken: string;
  private readonly baseUrl = "https://api.stocktwits.com/api/2";

  constructor(private config: ConfigService) {
    this.accessToken = this.config.get<string>("STOCKTWITS_ACCESS_TOKEN") ?? "";
  }

  /**
   * Get messages (tweets) for a symbol
   */
  async getMessages(symbol: string, limit = 30): Promise<StockTwitsMessage[]> {
    if (!this.accessToken) {
      this.logger.warn("STOCKTWITS_ACCESS_TOKEN not configured");
      return [];
    }

    try {
      const response = await axios.get<{ messages: StockTwitsMessage[] }>(
        `${this.baseUrl}/streams/symbol/${symbol}.json`,
        {
          params: {
            access_token: this.accessToken,
            limit,
          },
          timeout: 10000,
        },
      );

      return response.data?.messages ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch StockTwits messages for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }

  /**
   * Get trending stocks
   */
  async getTrending(): Promise<StockTwitsTrending[]> {
    if (!this.accessToken) return [];

    try {
      const response = await axios.get<{ symbols: StockTwitsTrending[] }>(
        `${this.baseUrl}/trending/symbols.json`,
        {
          params: {
            access_token: this.accessToken,
          },
          timeout: 10000,
        },
      );

      return response.data?.symbols ?? [];
    } catch (error) {
      this.logger.error(`Failed to fetch trending symbols: ${error.message} (status: ${error.response?.status})`);
      return [];
    }
  }

  /**
   * Calculate sentiment score from messages
   * Returns value between -1 (bearish) and 1 (bullish)
   */
  calculateSentiment(messages: StockTwitsMessage[]): number {
    if (!messages || messages.length === 0) return 0;

    let bullishCount = 0;
    let bearishCount = 0;

    messages.forEach((msg) => {
      if (msg.sentiment === "bullish") bullishCount++;
      if (msg.sentiment === "bearish") bearishCount++;
    });

    const total = bullishCount + bearishCount;
    if (total === 0) return 0;

    return (bullishCount - bearishCount) / total;
  }
}
