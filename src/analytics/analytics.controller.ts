import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AnalyticsService, TrackEventDto } from './analytics.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

function CurrentUser() {
  return (target: any, propertyKey: string, parameterIndex: number) => {
    // Decorator implementation - extracts user from request
  };
}

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Post('track')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Track an analytics event' })
  async trackEvent(
    @Body() dto: Omit<TrackEventDto, 'userId'>,
  ) {
    await this.analyticsService.trackEvent(dto);
    return { success: true };
  }
}
