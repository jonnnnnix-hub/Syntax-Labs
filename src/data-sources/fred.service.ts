import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

interface FredObservation {
  date: string;
  value: string;
}

/**
 * FREE Federal Reserve Economic Data (FRED) API
 * Provides macro indicators: interest rates, inflation, GDP, unemployment, etc.
 */
@Injectable()
export class FredService {
  private readonly logger = new Logger(FredService.name);
  private readonly apiKey: string;
  private readonly baseUrl = "https://api.stlouisfed.org/fred";

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("FRED_API_KEY") ?? "";
  }

  /**
   * Get series data (generic method)
   */
  private async getSeries(seriesId: string): Promise<number | null> {
    if (!this.apiKey) {
      this.logger.warn("FRED_API_KEY not configured");
      return null;
    }

    try {
      const response = await axios.get<{ observations: FredObservation[] }>(
        `${this.baseUrl}/series/observations`,
        {
          params: {
            api_key: this.apiKey,
            series_id: seriesId,
            file_type: "json",
            sort_order: "desc",
            limit: 1,
          },
          timeout: 10000,
        },
      );

      const latest = response.data?.observations?.[0];
      return latest?.value ? parseFloat(latest.value) : null;
    } catch (error) {
      this.logger.error(`Failed to fetch FRED series ${seriesId}: ${error.message} (status: ${error.response?.status})`);
      return null;
    }
  }

  /**
   * Get Federal Funds Rate (interest rate)
   * Higher rates = tighter monetary policy, bearish for growth stocks
   */
  async getFedFundsRate(): Promise<number | null> {
    return this.getSeries("DFF"); // Daily Federal Funds Rate
  }

  /**
   * Get CPI (Consumer Price Index - inflation)
   * Higher CPI = higher inflation, can trigger Fed rate hikes
   */
  async getCPI(): Promise<number | null> {
    return this.getSeries("CPIAUCSL"); // Consumer Price Index for All Urban Consumers
  }

  /**
   * Get Unemployment Rate
   * Lower unemployment = strong economy, bullish
   */
  async getUnemploymentRate(): Promise<number | null> {
    return this.getSeries("UNRATE"); // Civilian Unemployment Rate
  }

  /**
   * Get GDP Growth Rate
   * Positive GDP growth = strong economy
   */
  async getGDPGrowth(): Promise<number | null> {
    return this.getSeries("A191RL1Q225SBEA"); // Real GDP Growth Rate
  }

  /**
   * Get VIX (CBOE Volatility Index)
   * VIX > 20 = fear, VIX < 15 = complacency
   */
  async getVIX(): Promise<number | null> {
    return this.getSeries("VIXCLS"); // CBOE Volatility Index
  }

  /**
   * Get 10-Year Treasury Yield
   * Rising yields = money flows out of stocks into bonds
   */
  async getTreasuryYield(): Promise<number | null> {
    return this.getSeries("DGS10"); // 10-Year Treasury Constant Maturity Rate
  }
}
