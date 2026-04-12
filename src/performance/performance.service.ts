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
      // Calculate date threshold based on period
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

      const whereClause: any = {
        userId,
        status: "closed",
        pnl: { not: null },
      };

      if (dateThreshold) {
        whereClause.closedAt = { gte: dateThreshold };
      }

      const closedPositions = await this.prisma.position.findMany({
        where: whereClause,
        orderBy: {
          closedAt: "asc",
        },
      });

      // Calculate statistics
      const totalTrades = closedPositions.length;
      const wins = closedPositions.filter((p) => (p.pnl ?? 0) > 0);
      const losses = closedPositions.filter((p) => (p.pnl ?? 0) < 0);
      const winRate = totalTrades > 0 ? (wins.length / totalTrades) * 100 : 0;
      const totalPnl = closedPositions.reduce(
        (sum, p) => sum + (p.pnl ?? 0),
        0,
      );
      const avgWin =
        wins.length > 0
          ? wins.reduce((sum, p) => sum + (p.pnl ?? 0), 0) / wins.length
          : 0;
      const avgLoss =
        losses.length > 0
          ? losses.reduce((sum, p) => sum + (p.pnl ?? 0), 0) / losses.length
          : 0;

      // Find best and worst trades
      let bestTrade: any = null;
      let worstTrade: any = null;

      if (closedPositions.length > 0) {
        const sortedByPnl = [...closedPositions].sort(
          (a, b) => (b.pnl ?? 0) - (a.pnl ?? 0),
        );
        const best = sortedByPnl[0];
        const worst = sortedByPnl[sortedByPnl.length - 1];

        if ((best.pnl ?? 0) > 0) {
          bestTrade = {
            ticker: best.ticker,
            pnl: best.pnl,
            strategy: best.strategy,
          };
        }

        if ((worst.pnl ?? 0) < 0) {
          worstTrade = {
            ticker: worst.ticker,
            pnl: worst.pnl,
            strategy: worst.strategy,
          };
        }
      }

      // Build P&L timeline (cumulative)
      const pnlTimeline: any[] = [];
      let cumulativePnl = 0;
      const timelineMap = new Map<string, number>();

      closedPositions.forEach((p) => {
        if (p.closedAt) {
          const dateKey = p.closedAt.toISOString().split("T")[0];
          cumulativePnl += p.pnl ?? 0;
          timelineMap.set(dateKey, cumulativePnl);
        }
      });

      timelineMap.forEach((cumulativePnl, date) => {
        pnlTimeline.push({
          date,
          cumulativePnl,
        });
      });

      // Build monthly breakdown
      const monthlyMap = new Map<string, { wins: number; losses: number }>();

      closedPositions.forEach((p) => {
        if (p.closedAt) {
          const month = p.closedAt.toISOString().substring(0, 7); // YYYY-MM
          if (!monthlyMap.has(month)) {
            monthlyMap.set(month, { wins: 0, losses: 0 });
          }
          const monthData = monthlyMap.get(month)!;
          if ((p.pnl ?? 0) > 0) {
            monthData.wins++;
          } else if ((p.pnl ?? 0) < 0) {
            monthData.losses++;
          }
        }
      });

      const monthlyBreakdown: any[] = [];
      monthlyMap.forEach((data, month) => {
        monthlyBreakdown.push({
          month,
          wins: data.wins,
          losses: data.losses,
        });
      });

      monthlyBreakdown.sort((a, b) => a.month.localeCompare(b.month));

      this.logger.log(
        `Retrieved performance data for user ${userId} (period: ${period})`,
      );

      return {
        totalTrades,
        winRate: Math.round(winRate * 100) / 100,
        totalPnl: Math.round(totalPnl * 100) / 100,
        avgWin: Math.round(avgWin * 100) / 100,
        avgLoss: Math.round(avgLoss * 100) / 100,
        bestTrade,
        worstTrade,
        pnlTimeline,
        monthlyBreakdown,
      };
    } catch (error) {
      this.logger.error(`Error getting performance data: ${error.message}`);
      throw error;
    }
  }
}
