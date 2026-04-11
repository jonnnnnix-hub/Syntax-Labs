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
var PicksService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PicksService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PicksService = PicksService_1 = class PicksService {
    prisma;
    logger = new common_1.Logger(PicksService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getPicks(userId, minSuccessRate = 65) {
        try {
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
            this.logger.log(`Retrieved ${picks.length} picks for user ${userId} with minSuccessRate ${minSuccessRate}`);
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
        }
        catch (error) {
            this.logger.error(`Error getting picks: ${error.message}`);
            throw error;
        }
    }
    async handlePickAction(userId, pickId, action) {
        try {
            const pick = await this.prisma.pick.findUnique({
                where: { id: pickId },
            });
            if (!pick) {
                throw new common_1.NotFoundException('Pick not found');
            }
            const existingAction = await this.prisma.pickaction.findUnique({
                where: {
                    userId_pickId: { userId, pickId },
                },
            });
            if (existingAction) {
                throw new common_1.ConflictException('You have already acted on this pick');
            }
            await this.prisma.pickaction.create({
                data: {
                    userId,
                    pickId,
                    action,
                },
            });
            if (action === 'save') {
                await this.prisma.watchlistitem.create({
                    data: {
                        userId,
                        pickId,
                    },
                });
                this.logger.log(`User ${userId} saved pick ${pickId} to watchlist`);
            }
            else {
                this.logger.log(`User ${userId} skipped pick ${pickId}`);
            }
            return { success: true };
        }
        catch (error) {
            this.logger.error(`Error handling pick action: ${error.message}`);
            throw error;
        }
    }
};
exports.PicksService = PicksService;
exports.PicksService = PicksService = PicksService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PicksService);
//# sourceMappingURL=picks.service.js.map