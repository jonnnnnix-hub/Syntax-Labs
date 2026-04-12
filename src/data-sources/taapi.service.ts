import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";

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
  private readonly client: AxiosInstance;

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("TAAPI_API_KEY") ?? "";
    this.client = axios.create({
      baseURL: "https://api.taapi.io",
      timeout: 10000,
    });
  }

  async getRSI(symbol: string, interval = "1h"): Promise<number | null> {
    if (!this.apiKey) {
      this.logger.warn("TAAPI_API_KEY not configured");
      return null;
    }

    try {
      const response = await this.client.get<TaapiResponse>("/rsi", {
        params: {
          secret: this.apiKey,
          exchange: "binance",
          symbol: `${symbol}/USD`,
          interval,
        },
      });

      return response.data?.value ?? null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch RSI for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getMACD(
    symbol: string,
    interval = "1h",
  ): Promise<{ macd: number; signal: number; histogram: number } | null> {
    if (!this.apiKey) return null;

    try {
      const response = await this.client.get<any>("/macd", {
        params: {
          secret: this.apiKey,
          exchange: "binance",
          symbol: `${symbol}/USD`,
          interval,
        },
      });

      return {
        macd: response.data?.valueMACD ?? 0,
        signal: response.data?.valueMACDSignal ?? 0,
        histogram: response.data?.valueMACDHist ?? 0,
      };
    } catch (error) {
      this.logger.error(
        `Failed to fetch MACD for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getBollingerBands(
    symbol: string,
    interval = "1h",
  ): Promise<{ upper: number; middle: number; lower: number } | null> {
    if (!this.apiKey) return null;

    try {
      const response = await this.client.get<any>("/bbands", {
        params: {
          secret: this.apiKey,
          exchange: "binance",
          symbol: `${symbol}/USD`,
          interval,
        },
      });

      return {
        upper: response.data?.valueUpperBand ?? 0,
        middle: response.data?.valueMiddleBand ?? 0,
        lower: response.data?.valueLowerBand ?? 0,
      };
    } catch (error) {
      this.logger.error(
        `Failed to fetch Bollinger Bands for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getEMA(
    symbol: string,
    period = 20,
    interval = "1h",
  ): Promise<number | null> {
    if (!this.apiKey) return null;

    try {
      const response = await this.client.get<TaapiResponse>("/ema", {
        params: {
          secret: this.apiKey,
          exchange: "binance",
          symbol: `${symbol}/USD`,
          interval,
          period,
        },
      });

      return response.data?.value ?? null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch EMA for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }
}
