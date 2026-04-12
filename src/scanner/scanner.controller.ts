import {
  Controller,
  Post,
  Get,
  UseGuards,
  Logger,
  InternalServerErrorException,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { ScannerService } from "./scanner.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { PushNotificationsService } from "../push-notifications/push-notifications.service";

@ApiTags("Scanner")
@Controller("scanner")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class ScannerController {
  private readonly logger = new Logger(ScannerController.name);

  constructor(
    private scannerService: ScannerService,
    private pushNotificationsService: PushNotificationsService,
  ) {}

  /**
   * Manually trigger market scan (admin only)
   * In production, this would be called by a cron job
   */
  @Post("run")
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Run market scanner",
    description:
      "Scans the market for high-probability options setups and saves them as picks",
  })
  async runScan() {
    try {
      this.logger.log("Manual scan triggered");

      const results = await this.scannerService.scanMarket();

      // Save results to database
      await this.scannerService.savePicksToDatabase(results);

      // Get recently saved high-confidence picks from database
      const highConfidencePicks =
        await this.scannerService.getRecentHighConfidencePicks();

      // Send push notifications for each high-confidence pick
      if (highConfidencePicks.length > 0) {
        this.logger.log(
          `Sending push notifications for ${highConfidencePicks.length} high-confidence picks`,
        );

        for (const pick of highConfidencePicks) {
          try {
            await this.pushNotificationsService.sendHighConfidencePickNotifications(
              pick.id,
            );
          } catch (error) {
            this.logger.error(
              `Failed to send notification for pick ${pick.id}:`,
              error,
            );
          }
        }
      }

      return {
        success: true,
        totalScanned: 70, // SCAN_UNIVERSE length
        setupsFound: results.length,
        highConfidence: highConfidencePicks.length,
        picks: results.slice(0, 10), // Return top 10 for preview
      };
    } catch (error) {
      this.logger.error("Scan failed", error.message);
      throw new InternalServerErrorException(
        "Scan failed. Check logs for details.",
      );
    }
  }

  /**
   * Get scanner status (last run time, config, etc.)
   */
  @Get("status")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get scanner status" })
  async getStatus() {
    return {
      status: "ready",
      scanUniverse: 70, // Number of symbols scanned
      dataSources: {
        taapi: "✓",
        fmp: "✓",
        orats: "✓",
        unusualWhales: "✓",
        polygon: "✓",
        finnhub: "✓",
        stocktwits: "✓",
        fred: "✓ (FREE)",
        alphaVantage: "✓ (FREE)",
      },
      aiModel: "Abacus AI GPT-4o",
      minSuccessRate: 65,
      pushNotificationThreshold: 80,
    };
  }
}
