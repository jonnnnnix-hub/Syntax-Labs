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
var WatchlistService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WatchlistService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let WatchlistService = WatchlistService_1 = class WatchlistService {
    prisma;
    logger = new common_1.Logger(WatchlistService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getWatchlist(userId) {
        try {
            const watchlistItems = await this.prisma.watchlistitem.findMany({
                where: { userId },
                include: {
                    pick: true,
                },
                orderBy: {
                    savedAt: 'desc',
                },
            });
            this.logger.log(`Retrieved ${watchlistItems.length} watchlist items for user ${userId}`);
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
        }
        catch (error) {
            this.logger.error(`Error getting watchlist: ${error.message}`);
            throw error;
        }
    }
    async removeFromWatchlist(userId, watchlistItemId) {
        try {
            const item = await this.prisma.watchlistitem.findUnique({
                where: { id: watchlistItemId },
            });
            if (!item) {
                throw new common_1.NotFoundException('Watchlist item not found');
            }
            if (item.userId !== userId) {
                throw new common_1.NotFoundException('Watchlist item not found');
            }
            await this.prisma.watchlistitem.delete({
                where: { id: watchlistItemId },
            });
            this.logger.log(`User ${userId} removed watchlist item ${watchlistItemId}`);
            return { success: true };
        }
        catch (error) {
            this.logger.error(`Error removing from watchlist: ${error.message}`);
            throw error;
        }
    }
};
exports.WatchlistService = WatchlistService;
exports.WatchlistService = WatchlistService = WatchlistService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WatchlistService);
//# sourceMappingURL=watchlist.service.js.map