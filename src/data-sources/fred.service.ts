import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";

interface FredObservation {
  date: string;
  value: string;
}

@Injectable()
export class FredService {
  private readonly logger = new Logger(FredService.name);
  private readonly apiKey: string;
  private readonly client: AxiosInstance;

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("FRED_API_KEY") ?? "";
    this.client = axios.create({
      baseURL: "https://api.stlouisfed.org/fred",
      timeout: 10000,
    });
  }

  private async getSeries(seriesId: string): Promise<number | null> {
    if (!this.apiKey) {
      this.logger.warn("FRED_API_KEY not configured");
      return null;
    }

    try {
      const response = await this.client.get<{
        observations: FredObservation[];
      }>("/series/observations", {
        params: {
          api_key: this.apiKey,
          series_id: seriesId,
          file_type: "json",
          sort_order: "desc",
          limit: 1,
        },
      });

      const latest = response.data?.observations?.[0];
      return latest?.value ? parseFloat(latest.value) : null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch FRED series ${seriesId}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async getFedFundsRate(): Promise<number | null> {
    return this.getSeries("DFF");
  }

  async getCPI(): Promise<number | null> {
    return this.getSeries("CPIAUCSL");
  }

  async getUnemploymentRate(): Promise<number | null> {
    return this.getSeries("UNRATE");
  }

  async getGDPGrowth(): Promise<number | null> {
    return this.getSeries("A191RL1Q225SBEA");
  }

  async getVIX(): Promise<number | null> {
    return this.getSeries("VIXCLS");
  }

  async getTreasuryYield(): Promise<number | null> {
    return this.getSeries("DGS10");
  }
}
