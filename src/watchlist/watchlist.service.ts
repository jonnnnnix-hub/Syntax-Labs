import { Injectable, NotFoundException, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class WatchlistService {
  private readonly logger = new Logger(WatchlistService.name);

  constructor(private prisma: PrismaService) {}

  async getWatchlist(userId: string) {
    try {
      const watchlistItems = await this.prisma.watchlistitem.findMany({
        where: { userId },
        include: {
          pick: true,
        },
        orderBy: {
          savedAt: "desc",
        },
      });

      this.logger.log(
        `Retrieved ${watchlistItems.length} watchlist items for user ${userId}`,
      );

      return {
        items: watchlistItems.map((item) => ({
          id: item.id,
          savedAt: item.savedAt.toISOString(),
          pick: {
            id: item.pick.id,
            ticker: item.pick.ticker,
            strategy: item.pick.strategy,
            strikePrice: item.pick.strikePrice,
            expiry: item.pick.expiry.toISOString(),
            entryPrice: item.pick.entryPrice,
            targetPrice: item.pick.targetPrice,
            stopLoss: item.pick.stopLoss,
            aiScore: item.pick.aiScore,
            successRate: item.pick.successRate,
            createdAt: item.pick.createdAt.toISOString(),
          },
        })),
      };
    } catch (error) {
      this.logger.error(`Error getting watchlist: ${error.message}`);
      throw error;
    }
  }

  async removeFromWatchlist(userId: string, watchlistItemId: string) {
    try {
      // Verify item exists and belongs to user
      const item = await this.prisma.watchlistitem.findUnique({
        where: { id: watchlistItemId },
      });

      if (!item) {
        throw new NotFoundException("Watchlist item not found");
      }

      if (item.userId !== userId) {
        throw new NotFoundException("Watchlist item not found");
      }

      // Delete the watchlist item
      await this.prisma.watchlistitem.delete({
        where: { id: watchlistItemId },
      });

      this.logger.log(
        `User ${userId} removed watchlist item ${watchlistItemId}`,
      );

      return { success: true };
    } catch (error) {
      this.logger.error(`Error removing from watchlist: ${error.message}`);
      throw error;
    }
  }
}
