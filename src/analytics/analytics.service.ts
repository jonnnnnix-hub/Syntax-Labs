import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

export interface TrackEventDto {
  eventType: string;
  userId?: string;
  properties?: Record<string, any>;
  metadata?: {
    platform?: "ios" | "android" | "web";
    appVersion?: string;
    deviceId?: string;
    sessionId?: string;
  };
}

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private prisma: PrismaService) {}

  async trackEvent(dto: TrackEventDto): Promise<void> {
    try {
      await this.prisma.analyticsEvent.create({
        data: {
          eventType: dto.eventType,
          userId: dto.userId,
          properties: dto.properties ?? {},
          metadata: dto.metadata ?? {},
        },
      });
    } catch (error) {
      this.logger.error(
        `Failed to track event: ${(error as Error).message}`,
        (error as Error).stack,
      );
    }
  }

  async getEventStats(days: number = 7) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const events = await this.prisma.$queryRaw<
      Array<{ eventType: string; count: bigint }>
    >`
      SELECT "eventType", COUNT(*) as count
      FROM "AnalyticsEvent"
      WHERE "createdAt" >= ${since}
      GROUP BY "eventType"
      ORDER BY count DESC
    `;

    return events.map((e) => ({
      eventType: e.eventType,
      count: Number(e.count),
    }));
  }

  async getUserEngagement(days: number = 7) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    const today = new Date(new Date().setHours(0, 0, 0, 0));
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);

    const [dau, mau, events] = await Promise.all([
      this.prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT COUNT(DISTINCT "userId") as count
        FROM "AnalyticsEvent"
        WHERE "createdAt" >= ${today}
      `,
      this.prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT COUNT(DISTINCT "userId") as count
        FROM "AnalyticsEvent"
        WHERE "createdAt" >= ${monthAgo}
      `,
      this.prisma.$queryRaw<Array<{ date: Date; count: bigint }>>`
        SELECT DATE("createdAt") as date, COUNT(*) as count
        FROM "AnalyticsEvent"
        WHERE "createdAt" >= ${since}
        GROUP BY DATE("createdAt")
        ORDER BY date ASC
      `,
    ]);

    return {
      dailyActiveUsers: Number(dau[0]?.count ?? 0),
      monthlyActiveUsers: Number(mau[0]?.count ?? 0),
      eventsOverTime: events.map((e) => ({
        date: e.date,
        count: Number(e.count),
      })),
    };
  }

  async getPlatformBreakdown(days: number = 7) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const platforms = await this.prisma.$queryRaw<
      Array<{ platform: string; count: bigint }>
    >`
      SELECT metadata->>'platform' as platform, COUNT(*) as count
      FROM "AnalyticsEvent"
      WHERE "createdAt" >= ${since}
      GROUP BY platform
    `;

    return platforms.map((p) => ({
      platform: p.platform,
      count: Number(p.count),
    }));
  }
}
