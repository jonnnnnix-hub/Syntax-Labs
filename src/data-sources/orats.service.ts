import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";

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
  private readonly client: AxiosInstance;

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("ORATS_API_KEY") ?? "";
    this.client = axios.create({
      baseURL: "https://api.orats.io/datav2",
      timeout: 15000,
    });
  }

  async getStrikes(symbol: string): Promise<OratsStrike[]> {
    if (!this.apiKey) {
      this.logger.warn("ORATS_API_KEY not configured");
      return [];
    }

    try {
      const response = await this.client.get<{ data: OratsStrike[] }>(
        "/strikes",
        {
          params: { token: this.apiKey, ticker: symbol },
        },
      );

      return response.data?.data ?? [];
    } catch (error) {
      this.logger.error(
        `Failed to fetch strikes for ${symbol}: ${(error as Error).message}`,
      );
      return [];
    }
  }

  async getIVRank(symbol: string): Promise<number | null> {
    if (!this.apiKey) return null;

    try {
      const response = await this.client.get<{ data: any[] }>("/hist/ivrank", {
        params: { token: this.apiKey, ticker: symbol },
      });

      const latest = response.data?.data?.[0];
      return latest?.ivRank ?? null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch IV rank for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getVolatility(symbol: string): Promise<any> {
    if (!this.apiKey) return null;

    try {
      const response = await this.client.get<{ data: any[] }>(
        "/hist/volatility",
        {
          params: { token: this.apiKey, ticker: symbol },
        },
      );

      return response.data?.data?.[0] ?? null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch volatility for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }
}
