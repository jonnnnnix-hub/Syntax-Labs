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

    // Consolidate user/pick/position stats into a single CTE query
    const [coreStats, engagement, eventStats, platformStats] =
      await Promise.all([
        this.getCoreStats(since),
        this.analyticsService.getUserEngagement(daysNum),
        this.analyticsService.getEventStats(daysNum),
        this.analyticsService.getPlatformBreakdown(daysNum),
      ]);

    return {
      users: coreStats.users,
      picks: coreStats.picks,
      positions: coreStats.positions,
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
        avgScore: Number(s.avgScore).toFixed(1),
      })),
      dailyPicks: dailyPicks.map((d) => ({
        date: d.date,
        count: Number(d.count),
        avgScore: Number(d.avgScore).toFixed(1),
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

  private async getCoreStats(since: Date) {
    const result = await this.prisma.$queryRaw<
      Array<{
        total_users: bigint;
        new_users: bigint;
        active_users: bigint;
        total_picks: bigint;
        high_confidence_picks: bigint;
        avg_ai_score: number | null;
        closed_positions: bigint;
        winning_positions: bigint;
        total_pnl: number | null;
      }>
    >`
      WITH user_stats AS (
        SELECT
          COUNT(*) as total_users,
          COUNT(*) FILTER (WHERE "created_at" >= ${since}) as new_users
        FROM "user"
      ),
      active_users AS (
        SELECT COUNT(DISTINCT "user_id") as active_users
        FROM "position"
        WHERE "created_at" >= ${since}
      ),
      pick_stats AS (
        SELECT
          COUNT(*) as total_picks,
          COUNT(*) FILTER (WHERE "ai_score" >= 80) as high_confidence_picks,
          AVG("ai_score") as avg_ai_score
        FROM "pick"
        WHERE "created_at" >= ${since}
      ),
      position_stats AS (
        SELECT
          COUNT(*) as closed_positions,
          COUNT(*) FILTER (WHERE pnl > 0) as winning_positions,
          COALESCE(SUM(pnl), 0) as total_pnl
        FROM "position"
        WHERE status = 'closed'
          AND "created_at" >= ${since}
      )
      SELECT *
      FROM user_stats, active_users, pick_stats, position_stats
    `;

    const row = result[0];
    const totalUsers = Number(row?.total_users ?? 0);
    const newUsers = Number(row?.new_users ?? 0);
    const activeUsers = Number(row?.active_users ?? 0);
    const totalPicks = Number(row?.total_picks ?? 0);
    const highConfidencePicks = Number(row?.high_confidence_picks ?? 0);
    const avgAiScore = row?.avg_ai_score;
    const closedPositions = Number(row?.closed_positions ?? 0);
    const winningPositions = Number(row?.winning_positions ?? 0);
    const totalPnl = row?.total_pnl ?? 0;

    const winRate =
      closedPositions > 0
        ? ((winningPositions / closedPositions) * 100).toFixed(1)
        : "0.0";

    return {
      users: {
        total: totalUsers,
        new: newUsers,
        active: activeUsers,
      },
      picks: {
        total: totalPicks,
        highConfidence: highConfidencePicks,
        averageScore: avgAiScore?.toFixed(1) ?? "0",
      },
      positions: {
        total: closedPositions,
        wins: winningPositions,
        winRate: parseFloat(winRate),
        totalPnl: totalPnl,
      },
    };
  }
}
