import { Controller, Post, Body, UseGuards } from "@nestjs/common";
import { AnalyticsService } from "./analytics.service";
import { TrackEventDto } from "./dto/track-event.dto";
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
  async trackEvent(@GetUser() user: any, @Body() dto: TrackEventDto) {
    await this.analyticsService.trackEvent({ ...dto, userId: user.id });
    return { success: true };
  }
}
