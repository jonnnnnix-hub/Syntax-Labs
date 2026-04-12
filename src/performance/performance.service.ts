import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class PerformanceService {
  private readonly logger = new Logger(PerformanceService.name);

  constructor(private prisma: PrismaService) {}

  async getPerformance(
    userId: string,
    period: "1w" | "1m" | "3m" | "all" = "all",
  ) {
    try {
      let dateThreshold: Date | null = null;
      const now = new Date();

      switch (period) {
        case "1w":
          dateThreshold = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "1m":
          dateThreshold = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case "3m":
          dateThreshold = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        case "all":
        default:
          dateThreshold = null;
          break;
      }

      // Use SQL aggregation instead of fetching all positions into memory
      const dateFilter = dateThreshold ?? new Date("1970-01-01");
      const useDate = dateThreshold !== null;

      const [stats, bestTrade, worstTrade, pnlTimeline, monthlyBreakdown] =
        await Promise.all([
          this.prisma.$queryRaw<
            Array<{
              total_trades: bigint;
              wins: bigint;
              losses: bigint;
              total_pnl: number | null;
              avg_win: number | null;
              avg_loss: number | null;
            }>
          >`
          SELECT
            COUNT(*) as total_trades,
            COUNT(*) FILTER (WHERE pnl > 0) as wins,
            COUNT(*) FILTER (WHERE pnl < 0) as losses,
            SUM(pnl) as total_pnl,
            AVG(pnl) FILTER (WHERE pnl > 0) as avg_win,
            AVG(pnl) FILTER (WHERE pnl < 0) as avg_loss
          FROM "position"
          WHERE "user_id" = ${userId}::uuid
            AND status = 'closed'
            AND pnl IS NOT NULL
            AND (${!useDate}::boolean OR "closed_at" >= ${dateFilter})
        `,
          this.prisma.$queryRaw<
            Array<{ ticker: string; pnl: number; strategy: string }>
          >`
          SELECT ticker, pnl, strategy
          FROM "position"
          WHERE "user_id" = ${userId}::uuid
            AND status = 'closed'
            AND pnl IS NOT NULL
            AND pnl > 0
            AND (${!useDate}::boolean OR "closed_at" >= ${dateFilter})
          ORDER BY pnl DESC
          LIMIT 1
        `,
          this.prisma.$queryRaw<
            Array<{ ticker: string; pnl: number; strategy: string }>
          >`
          SELECT ticker, pnl, strategy
          FROM "position"
          WHERE "user_id" = ${userId}::uuid
            AND status = 'closed'
            AND pnl IS NOT NULL
            AND pnl < 0
            AND (${!useDate}::boolean OR "closed_at" >= ${dateFilter})
          ORDER BY pnl ASC
          LIMIT 1
        `,
          this.prisma.$queryRaw<
            Array<{ date: string; cumulative_pnl: number }>
          >`
          SELECT
            DATE("closed_at")::text as date,
            SUM(pnl) OVER (ORDER BY DATE("closed_at")) as cumulative_pnl
          FROM (
            SELECT "closed_at", SUM(pnl) as pnl
            FROM "position"
            WHERE "user_id" = ${userId}::uuid
              AND status = 'closed'
              AND pnl IS NOT NULL
              AND "closed_at" IS NOT NULL
              AND (${!useDate}::boolean OR "closed_at" >= ${dateFilter})
            GROUP BY DATE("closed_at"), "closed_at"
          ) daily
          ORDER BY date
        `,
          this.prisma.$queryRaw<
            Array<{
              month: string;
              wins: bigint;
              losses: bigint;
            }>
          >`
          SELECT
            TO_CHAR("closed_at", 'YYYY-MM') as month,
            COUNT(*) FILTER (WHERE pnl > 0) as wins,
            COUNT(*) FILTER (WHERE pnl < 0) as losses
          FROM "position"
          WHERE "user_id" = ${userId}::uuid
            AND status = 'closed'
            AND pnl IS NOT NULL
            AND "closed_at" IS NOT NULL
            AND (${!useDate}::boolean OR "closed_at" >= ${dateFilter})
          GROUP BY TO_CHAR("closed_at", 'YYYY-MM')
          ORDER BY month ASC
        `,
        ]);

      const row = stats[0];
      const totalTrades = Number(row?.total_trades ?? 0);
      const wins = Number(row?.wins ?? 0);
      const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
      const totalPnl = row?.total_pnl ?? 0;
      const avgWin = row?.avg_win ?? 0;
      const avgLoss = row?.avg_loss ?? 0;

      this.logger.log(
        `Retrieved performance data for user ${userId} (period: ${period})`,
      );

      return {
        totalTrades,
        winRate: Math.round(winRate * 100) / 100,
        totalPnl: Math.round(totalPnl * 100) / 100,
        avgWin: Math.round(avgWin * 100) / 100,
        avgLoss: Math.round(avgLoss * 100) / 100,
        bestTrade: bestTrade[0]
          ? {
              ticker: bestTrade[0].ticker,
              pnl: bestTrade[0].pnl,
              strategy: bestTrade[0].strategy,
            }
          : null,
        worstTrade: worstTrade[0]
          ? {
              ticker: worstTrade[0].ticker,
              pnl: worstTrade[0].pnl,
              strategy: worstTrade[0].strategy,
            }
          : null,
        pnlTimeline: pnlTimeline.map((p) => ({
          date: p.date,
          cumulativePnl: p.cumulative_pnl,
        })),
        monthlyBreakdown: monthlyBreakdown.map((m) => ({
          month: m.month,
          wins: Number(m.wins),
          losses: Number(m.losses),
        })),
      };
    } catch (error) {
      this.logger.error(
        `Error getting performance data: ${(error as Error).message}`,
      );
      throw error;
    }
  }
}
