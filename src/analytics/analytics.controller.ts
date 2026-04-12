import { Controller, Post, Body, UseGuards } from "@nestjs/common";
import { AnalyticsService, TrackEventDto } from "./analytics.service";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { GetUser } from "../auth/get-user.decorator";

@ApiTags("Analytics")
@Controller("analytics")
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Post("track")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Track an analytics event" })
  async trackEvent(
    @GetUser() user: { id: string },
    @Body() dto: Omit<TrackEventDto, "userId">,
  ) {
    await this.analyticsService.trackEvent({ ...dto, userId: user.id });
    return { success: true };
  }
}
