import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { AnalyticsService } from "../analytics/analytics.service";
import { PrismaService } from "../prisma/prisma.service";

@ApiTags("Admin Dashboard")
@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
@ApiBearerAuth()
export class AdminController {
  constructor(
    private analyticsService: AnalyticsService,
    private prisma: PrismaService,
  ) {}

  @Get("overview")
  @ApiOperation({ summary: "Get admin dashboard overview" })
  @ApiQuery({ name: "days", required: false, type: Number })
  async getOverview(@Query("days") days: string = "7") {
    const daysNum = Math.min(Math.max(parseInt(days) || 7, 1), 365);
    const since = new Date();
    since.setDate(since.getDate() - daysNum);

    const [
      userStats,
      pickStats,
      positionStats,
      engagement,
      eventStats,
      platformStats,
    ] = await Promise.all([
      this.getUserStats(since),
      this.getPickStats(since),
      this.getPositionStats(since),
      this.analyticsService.getUserEngagement(daysNum),
      this.analyticsService.getEventStats(daysNum),
      this.analyticsService.getPlatformBreakdown(daysNum),
    ]);

    return {
      users: userStats,
      picks: pickStats,
      positions: positionStats,
      engagement,
      events: eventStats,
      platforms: platformStats,
      period: `Last ${daysNum} days`,
    };
  }

  @Get("scanner-stats")
  @ApiOperation({ summary: "Get AI scanner performance stats" })
  @ApiQuery({ name: "days", required: false, type: Number })
  async getScannerStats(@Query("days") days: string = "7") {
    const daysNum = Math.min(Math.max(parseInt(days) || 7, 1), 365);
    const since = new Date();
    since.setDate(since.getDate() - daysNum);

    const [totalPicks, avgScore, strategyBreakdown, dailyPicks] =
      await Promise.all([
        this.prisma.pick.count({ where: { createdAt: { gte: since } } }),
        this.prisma.pick.aggregate({
          where: { createdAt: { gte: since } },
          _avg: { aiScore: true },
        }),
        this.prisma.$queryRaw<
          Array<{ strategy: string; count: bigint; avgScore: number }>
        >`
        SELECT strategy, COUNT(*) as count, AVG("ai_score") as "avgScore"
        FROM "pick"
        WHERE "created_at" >= ${since}
        GROUP BY strategy
      `,
        this.prisma.$queryRaw<
          Array<{ date: Date; count: bigint; avgScore: number }>
        >`
        SELECT DATE("created_at") as date, COUNT(*) as count, AVG("ai_score") as "avgScore"
        FROM "pick"
        WHERE "created_at" >= ${since}
        GROUP BY DATE("created_at")
        ORDER BY date ASC
      `,
      ]);

    return {
      totalPicks,
      averageAiScore: avgScore._avg.aiScore?.toFixed(1) ?? "0",
      strategyBreakdown: strategyBreakdown.map((s) => ({
        strategy: s.strategy,
        count: Number(s.count),
        avgScore: (s.avgScore ?? 0).toFixed(1),
      })),
      dailyPicks: dailyPicks.map((d) => ({
        date: d.date,
        count: Number(d.count),
        avgScore: (d.avgScore ?? 0).toFixed(1),
      })),
    };
  }

  @Get("user-activity")
  @ApiOperation({ summary: "Get user activity timeline" })
  @ApiQuery({ name: "days", required: false, type: Number })
  async getUserActivity(@Query("days") days: string = "7") {
    const daysNum = Math.min(Math.max(parseInt(days) || 7, 1), 365);
    const since = new Date();
    since.setDate(since.getDate() - daysNum);

    const recentUsers = await this.prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, email: true, name: true, createdAt: true },
    });

    const activeUsers = await this.prisma.$queryRaw<
      Array<{ userId: string; tradeCount: bigint }>
    >`
      SELECT "user_id" as "userId", COUNT(*) as "tradeCount"
      FROM "position"
      WHERE "created_at" >= ${since}
      GROUP BY "user_id"
      ORDER BY "tradeCount" DESC
      LIMIT 10
    `;

    return {
      recentUsers,
      topTraders: activeUsers.map((u) => ({
        userId: u.userId,
        tradeCount: Number(u.tradeCount),
      })),
    };
  }

  private async getUserStats(since: Date) {
    const [total, newUsers, activeUsersResult] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { createdAt: { gte: since } } }),
      this.prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT COUNT(DISTINCT "user_id") as count
        FROM "position"
        WHERE "created_at" >= ${since}
      `,
    ]);

    return {
      total,
      new: newUsers,
      active: Number(activeUsersResult[0]?.count ?? 0),
    };
  }

  private async getPickStats(since: Date) {
    const [total, highConfidence, avgScore] = await Promise.all([
      this.prisma.pick.count({ where: { createdAt: { gte: since } } }),
      this.prisma.pick.count({
        where: { aiScore: { gte: 80 }, createdAt: { gte: since } },
      }),
      this.prisma.pick.aggregate({
        where: { createdAt: { gte: since } },
        _avg: { aiScore: true },
      }),
    ]);

    return {
      total,
      highConfidence,
      averageScore: avgScore._avg.aiScore?.toFixed(1) ?? "0",
    };
  }

  private async getPositionStats(since: Date) {
    const [total, wins, totalPnlResult] = await Promise.all([
      this.prisma.position.count({
        where: { status: "closed", createdAt: { gte: since } },
      }),
      this.prisma.position.count({
        where: { status: "closed", pnl: { gt: 0 }, createdAt: { gte: since } },
      }),
      this.prisma.position.aggregate({
        where: { status: "closed", createdAt: { gte: since } },
        _sum: { pnl: true },
      }),
    ]);

    const winRate = total > 0 ? ((wins / total) * 100).toFixed(1) : "0.0";

    return {
      total,
      wins,
      winRate: parseFloat(winRate),
      totalPnl: totalPnlResult._sum.pnl ?? 0,
    };
  }
}
