import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

interface TaapiIndicator {
  value: number;
  backtrack?: number;
}

interface TaapiResponse {
  value?: number;
  valueMASignal?: string;
  valueMACDSignal?: string;
  valueBBSignal?: string;
}

@Injectable()
export class TaapiService {
  private readonly logger = new Logger(TaapiService.name);
  private readonly apiKey: string;
  private readonly baseUrl = "https://api.taapi.io";

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("TAAPI_API_KEY") ?? "";
  }

  /**
   * Get RSI (Relative Strength Index) for a symbol
   * RSI < 30 = oversold, RSI > 70 = overbought
   */
  async getRSI(symbol: string, interval = "1h"): Promise<number | null> {
    if (!this.apiKey) {
      this.logger.warn("TAAPI_API_KEY not configured");
      return null;
    }

    try {
      const response = await axios.get<TaapiResponse>(`${this.baseUrl}/rsi`, {
        params: {
          secret: this.apiKey,
          exchange: "binance",
          symbol: `${symbol}/USD`,
          interval,
        },
        timeout: 10000,
      });

      return response.data?.value ?? null;
    } catch (error) {
      this.logger.error(`Failed to fetch RSI for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get MACD (Moving Average Convergence Divergence)
   * Positive MACD = bullish, Negative = bearish
   */
  async getMACD(
    symbol: string,
    interval = "1h",
  ): Promise<{ macd: number; signal: number; histogram: number } | null> {
    if (!this.apiKey) return null;

    try {
      const response = await axios.get<any>(`${this.baseUrl}/macd`, {
        params: {
          secret: this.apiKey,
          exchange: "binance",
          symbol: `${symbol}/USD`,
          interval,
        },
        timeout: 10000,
      });

      return {
        macd: response.data?.valueMACD ?? 0,
        signal: response.data?.valueMACDSignal ?? 0,
        histogram: response.data?.valueMACDHist ?? 0,
      };
    } catch (error) {
      this.logger.error(`Failed to fetch MACD for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get Bollinger Bands
   * Price near lower band = oversold, near upper band = overbought
   */
  async getBollingerBands(
    symbol: string,
    interval = "1h",
  ): Promise<{ upper: number; middle: number; lower: number } | null> {
    if (!this.apiKey) return null;

    try {
      const response = await axios.get<any>(`${this.baseUrl}/bbands`, {
        params: {
          secret: this.apiKey,
          exchange: "binance",
          symbol: `${symbol}/USD`,
          interval,
        },
        timeout: 10000,
      });

      return {
        upper: response.data?.valueUpperBand ?? 0,
        middle: response.data?.valueMiddleBand ?? 0,
        lower: response.data?.valueLowerBand ?? 0,
      };
    } catch (error) {
      this.logger.error(`Failed to fetch Bollinger Bands for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get EMA (Exponential Moving Average)
   * Price > EMA = uptrend, Price < EMA = downtrend
   */
  async getEMA(
    symbol: string,
    period = 20,
    interval = "1h",
  ): Promise<number | null> {
    if (!this.apiKey) return null;

    try {
      const response = await axios.get<TaapiResponse>(`${this.baseUrl}/ema`, {
        params: {
          secret: this.apiKey,
          exchange: "binance",
          symbol: `${symbol}/USD`,
          interval,
          period,
        },
        timeout: 10000,
      });

      return response.data?.value ?? null;
    } catch (error) {
      this.logger.error(`Failed to fetch EMA for ${symbol}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }
}
