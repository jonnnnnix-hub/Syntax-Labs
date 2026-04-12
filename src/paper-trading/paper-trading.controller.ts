import {
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
  Logger,
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { PaperTradingService, TradeStats } from "./paper-trading.service";
import { AlpacaService } from "./alpaca.service";

@Controller("api/paper-trading")
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaperTradingController {
  private readonly logger = new Logger(PaperTradingController.name);

  constructor(
    private readonly paperTradingService: PaperTradingService,
    private readonly alpacaService: AlpacaService,
  ) {}

  /** Current open positions for both configs */
  @Get("status")
  @Roles("admin")
  async getStatus() {
    const positions = await this.paperTradingService.getOpenPositions();
    return {
      openPositions: positions.length,
      positions,
    };
  }

  /** Aggregate stats, optionally filtered by config */
  @Get("stats")
  @Roles("admin")
  async getStats(@Query("config") configLabel?: string): Promise<TradeStats[]> {
    return this.paperTradingService.getStats(configLabel);
  }

  /** Side-by-side A/B comparison */
  @Get("ab-comparison")
  @Roles("admin")
  async getABComparison(): Promise<{ configA: TradeStats; configB: TradeStats; winner: string; verdict: string }> {
    return this.paperTradingService.getABComparison();
  }

  /** Paginated trade history with filters */
  @Get("trades")
  @Roles("admin")
  async getTrades(
    @Query("config") configLabel?: string,
    @Query("status") status?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ) {
    return this.paperTradingService.getTradeHistory({
      configLabel,
      status,
      limit: limit ? parseInt(limit, 10) : 50,
      offset: offset ? parseInt(offset, 10) : 0,
    });
  }

  /** Manually trigger exit evaluation */
  @Post("run-exits")
  @Roles("admin")
  async runExits() {
    this.logger.log("Manual exit evaluation triggered");
    const result = await this.paperTradingService.evaluateAllExits();
    return {
      message: "Exit evaluation complete",
      ...result,
    };
  }

  /** Alpaca account status and positions */
  @Get("alpaca-status")
  @Roles("admin")
  async getAlpacaStatus() {
    const [account, positions] = await Promise.all([
      this.alpacaService.getAccount(),
      this.alpacaService.getPositions(),
    ]);
    return {
      connected: this.alpacaService.configured,
      account,
      positions,
    };
  }
}
