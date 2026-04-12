import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreatePositionDto } from "./dto/create-position.dto";
import { UpdatePositionDto } from "./dto/update-position.dto";

@Injectable()
export class PositionsService {
  private readonly logger = new Logger(PositionsService.name);

  constructor(private prisma: PrismaService) {}

  private formatPosition(position: any) {
    return {
      id: position.id,
      pickId: position.pickId,
      ticker: position.ticker,
      strategy: position.strategy,
      strikePrice: position.strikePrice,
      expiry: position.expiry.toISOString(),
      entryPrice: position.entryPrice,
      exitPrice: position.exitPrice,
      quantity: position.quantity,
      stopLoss: position.stopLoss,
      targetPrice: position.targetPrice,
      pnl: position.pnl,
      status: position.status,
      checkEntry: position.checkEntry,
      checkStopLoss: position.checkStopLoss,
      checkTarget: position.checkTarget,
      notes: position.notes,
      closedAt: position.closedAt ? position.closedAt.toISOString() : null,
      createdAt: position.createdAt.toISOString(),
      updatedAt: position.updatedAt.toISOString(),
    };
  }

  async getPositions(userId: string, status?: "active" | "closed") {
    try {
      const whereClause: any = { userId };
      if (status) {
        whereClause.status = status;
      }

      const positions = await this.prisma.position.findMany({
        where: whereClause,
        orderBy: {
          createdAt: "desc",
        },
      });

      this.logger.log(
        `Retrieved ${positions.length} positions for user ${userId}${status ? ` with status ${status}` : ""}`,
      );

      return {
        items: positions.map(this.formatPosition),
      };
    } catch (error) {
      this.logger.error(`Error getting positions: ${error.message}`);
      throw error;
    }
  }

  async createPosition(userId: string, dto: CreatePositionDto) {
    try {
      const position = await this.prisma.position.create({
        data: {
          userId,
          pickId: dto.pickId || null,
          ticker: dto.ticker,
          strategy: dto.strategy,
          strikePrice: dto.strikePrice,
          expiry: new Date(dto.expiry),
          entryPrice: dto.entryPrice,
          quantity: dto.quantity,
          stopLoss: dto.stopLoss || null,
          targetPrice: dto.targetPrice || null,
          notes: dto.notes || null,
          status: "active",
        },
      });

      this.logger.log(`User ${userId} created position ${position.id}`);

      return this.formatPosition(position);
    } catch (error) {
      this.logger.error(`Error creating position: ${error.message}`);
      throw error;
    }
  }

  async getPosition(userId: string, positionId: string) {
    try {
      const position = await this.prisma.position.findFirst({
        where: {
          id: positionId,
          userId,
        },
      });

      if (!position) {
        throw new NotFoundException("Position not found");
      }

      return this.formatPosition(position);
    } catch (error) {
      this.logger.error(`Error getting position: ${error.message}`);
      throw error;
    }
  }

  async updatePosition(
    userId: string,
    positionId: string,
    dto: UpdatePositionDto,
  ) {
    try {
      // Verify position exists and belongs to user
      const existingPosition = await this.prisma.position.findFirst({
        where: {
          id: positionId,
          userId,
        },
      });

      if (!existingPosition) {
        throw new NotFoundException("Position not found");
      }

      const updateData: any = {};

      if (dto.exitPrice !== undefined) {
        updateData.exitPrice = dto.exitPrice;
      }
      if (dto.status !== undefined) {
        updateData.status = dto.status;
      }
      if (dto.stopLoss !== undefined) {
        updateData.stopLoss = dto.stopLoss;
      }
      if (dto.targetPrice !== undefined) {
        updateData.targetPrice = dto.targetPrice;
      }
      if (dto.notes !== undefined) {
        updateData.notes = dto.notes;
      }
      if (dto.checkEntry !== undefined) {
        updateData.checkEntry = dto.checkEntry;
      }
      if (dto.checkStopLoss !== undefined) {
        updateData.checkStopLoss = dto.checkStopLoss;
      }
      if (dto.checkTarget !== undefined) {
        updateData.checkTarget = dto.checkTarget;
      }

      // Calculate P&L if status is being changed to closed
      if (dto.status === "closed") {
        if (dto.exitPrice === undefined || dto.exitPrice === null) {
          throw new BadRequestException(
            "exitPrice is required when closing a position",
          );
        }
        updateData.pnl =
          Math.round(
            (dto.exitPrice - existingPosition.entryPrice) *
              existingPosition.quantity *
              100,
          ) / 100;
        updateData.closedAt = new Date();
      }

      const position = await this.prisma.position.update({
        where: { id: positionId },
        data: updateData,
      });

      this.logger.log(`User ${userId} updated position ${positionId}`);

      return this.formatPosition(position);
    } catch (error) {
      this.logger.error(`Error updating position: ${error.message}`);
      throw error;
    }
  }

  async deletePosition(userId: string, positionId: string) {
    try {
      // Verify position exists and belongs to user
      const position = await this.prisma.position.findFirst({
        where: {
          id: positionId,
          userId,
        },
      });

      if (!position) {
        throw new NotFoundException("Position not found");
      }

      if (position.status === "active") {
        throw new BadRequestException(
          "Cannot delete an active position. Close it first.",
        );
      }

      await this.prisma.position.delete({
        where: { id: positionId },
      });

      this.logger.log(`User ${userId} deleted position ${positionId}`);

      return { success: true };
    } catch (error) {
      this.logger.error(`Error deleting position: ${error.message}`);
      throw error;
    }
  }
}
