import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from "@nestjs/swagger";
import { PerformanceService } from "./performance.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { GetUser } from "../auth/get-user.decorator";

@ApiTags("Performance")
@Controller("api/performance")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PerformanceController {
  constructor(private performanceService: PerformanceService) {}

  @Get()
  @ApiOperation({ summary: "Get user performance statistics" })
  @ApiQuery({
    name: "period",
    required: false,
    enum: ["1w", "1m", "3m", "all"],
    description: "Time period (default: all)",
  })
  @ApiResponse({ status: 200, description: "Performance data retrieved" })
  async getPerformance(
    @GetUser() user: any,
    @Query("period") period?: "1w" | "1m" | "3m" | "all",
  ) {
    return this.performanceService.getPerformance(user.id, period || "all");
  }
}
