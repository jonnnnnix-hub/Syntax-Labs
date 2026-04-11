"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PositionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PositionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PositionsService = PositionsService_1 = class PositionsService {
    prisma;
    logger = new common_1.Logger(PositionsService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    formatPosition(position) {
        return {
            id: position.id,
            userId: position.userId,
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
    async getPositions(userId, status) {
        try {
            const whereClause = { userId };
            if (status) {
                whereClause.status = status;
            }
            const positions = await this.prisma.position.findMany({
                where: whereClause,
                orderBy: {
                    createdAt: 'desc',
                },
            });
            this.logger.log(`Retrieved ${positions.length} positions for user ${userId}${status ? ` with status ${status}` : ''}`);
            return {
                items: positions.map(this.formatPosition),
            };
        }
        catch (error) {
            this.logger.error(`Error getting positions: ${error.message}`);
            throw error;
        }
    }
    async createPosition(userId, dto) {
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
                    status: 'active',
                },
            });
            this.logger.log(`User ${userId} created position ${position.id}`);
            return this.formatPosition(position);
        }
        catch (error) {
            this.logger.error(`Error creating position: ${error.message}`);
            throw error;
        }
    }
    async getPosition(userId, positionId) {
        try {
            const position = await this.prisma.position.findFirst({
                where: {
                    id: positionId,
                    userId,
                },
            });
            if (!position) {
                throw new common_1.NotFoundException('Position not found');
            }
            return this.formatPosition(position);
        }
        catch (error) {
            this.logger.error(`Error getting position: ${error.message}`);
            throw error;
        }
    }
    async updatePosition(userId, positionId, dto) {
        try {
            const existingPosition = await this.prisma.position.findFirst({
                where: {
                    id: positionId,
                    userId,
                },
            });
            if (!existingPosition) {
                throw new common_1.NotFoundException('Position not found');
            }
            const updateData = {};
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
            if (dto.status === 'closed' && dto.exitPrice !== undefined) {
                updateData.pnl = (dto.exitPrice - existingPosition.entryPrice) * existingPosition.quantity;
                updateData.closedAt = new Date();
            }
            const position = await this.prisma.position.update({
                where: { id: positionId },
                data: updateData,
            });
            this.logger.log(`User ${userId} updated position ${positionId}`);
            return this.formatPosition(position);
        }
        catch (error) {
            this.logger.error(`Error updating position: ${error.message}`);
            throw error;
        }
    }
    async deletePosition(userId, positionId) {
        try {
            const position = await this.prisma.position.findFirst({
                where: {
                    id: positionId,
                    userId,
                },
            });
            if (!position) {
                throw new common_1.NotFoundException('Position not found');
            }
            await this.prisma.position.delete({
                where: { id: positionId },
            });
            this.logger.log(`User ${userId} deleted position ${positionId}`);
            return { success: true };
        }
        catch (error) {
            this.logger.error(`Error deleting position: ${error.message}`);
            throw error;
        }
    }
};
exports.PositionsService = PositionsService;
exports.PositionsService = PositionsService = PositionsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PositionsService);
//# sourceMappingURL=positions.service.js.map