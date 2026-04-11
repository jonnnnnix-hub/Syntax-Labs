import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PicksService {
  private readonly logger = new Logger(PicksService.name);

  constructor(private prisma: PrismaService) {}

  async getPicks(userId: string, minSuccessRate: number = 65) {
    try {
      // Get picks that user hasn't acted on yet and meet success rate threshold
      const actedPickIds = await this.prisma.pickaction.findMany({
        where: { userId },
        select: { pickId: true },
      });

      const actedIds = actedPickIds.map((p) => p.pickId);

      const picks = await this.prisma.pick.findMany({
        where: {
          isActive: true,
          successRate: { gte: minSuccessRate },
          id: { notIn: actedIds },
        },
        orderBy: [
          { aiScore: 'desc' },
          { createdAt: 'desc' },
        ],
      });

      this.logger.log(
        `Retrieved ${picks.length} picks for user ${userId} with minSuccessRate ${minSuccessRate}`,
      );

      return {
        items: picks.map((pick) => ({
          id: pick.id,
          ticker: pick.ticker,
          strategy: pick.strategy,
          strikePrice: pick.strikePrice,
          expiry: pick.expiry.toISOString(),
          entryPrice: pick.entryPrice,
          targetPrice: pick.targetPrice,
          stopLoss: pick.stopLoss,
          aiScore: pick.aiScore,
          successRate: pick.successRate,
          createdAt: pick.createdAt.toISOString(),
        })),
      };
    } catch (error) {
      this.logger.error(`Error getting picks: ${error.message}`);
      throw error;
    }
  }

  async handlePickAction(userId: string, pickId: string, action: 'save' | 'skip') {
    try {
      // Verify pick exists
      const pick = await this.prisma.pick.findUnique({
        where: { id: pickId },
      });

      if (!pick) {
        throw new NotFoundException('Pick not found');
      }

      // Check if user already acted on this pick
      const existingAction = await this.prisma.pickaction.findUnique({
        where: {
          userId_pickId: { userId, pickId },
        },
      });

      if (existingAction) {
        throw new ConflictException('You have already acted on this pick');
      }

      // Create pick action
      await this.prisma.pickaction.create({
        data: {
          userId,
          pickId,
          action,
        },
      });

      // If action is 'save', also add to watchlist
      if (action === 'save') {
        await this.prisma.watchlistitem.create({
          data: {
            userId,
            pickId,
          },
        });
        this.logger.log(`User ${userId} saved pick ${pickId} to watchlist`);
      } else {
        this.logger.log(`User ${userId} skipped pick ${pickId}`);
      }

      return { success: true };
    } catch (error) {
      this.logger.error(`Error handling pick action: ${error.message}`);
      throw error;
    }
  }
}
