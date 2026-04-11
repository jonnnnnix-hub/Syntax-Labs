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
var PerformanceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PerformanceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PerformanceService = PerformanceService_1 = class PerformanceService {
    prisma;
    logger = new common_1.Logger(PerformanceService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getPerformance(userId, period = 'all') {
        try {
            let dateThreshold = null;
            const now = new Date();
            switch (period) {
                case '1w':
                    dateThreshold = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    break;
                case '1m':
                    dateThreshold = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    break;
                case '3m':
                    dateThreshold = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                    break;
                case 'all':
                default:
                    dateThreshold = null;
                    break;
            }
            const whereClause = {
                userId,
                status: 'closed',
                pnl: { not: null },
            };
            if (dateThreshold) {
                whereClause.closedAt = { gte: dateThreshold };
            }
            const closedPositions = await this.prisma.position.findMany({
                where: whereClause,
                orderBy: {
                    closedAt: 'asc',
                },
            });
            const totalTrades = closedPositions.length;
            const wins = closedPositions.filter((p) => (p.pnl ?? 0) > 0);
            const losses = closedPositions.filter((p) => (p.pnl ?? 0) < 0);
            const winRate = totalTrades > 0 ? (wins.length / totalTrades) * 100 : 0;
            const totalPnl = closedPositions.reduce((sum, p) => sum + (p.pnl ?? 0), 0);
            const avgWin = wins.length > 0 ? wins.reduce((sum, p) => sum + (p.pnl ?? 0), 0) / wins.length : 0;
            const avgLoss = losses.length > 0 ? losses.reduce((sum, p) => sum + (p.pnl ?? 0), 0) / losses.length : 0;
            let bestTrade = null;
            let worstTrade = null;
            if (closedPositions.length > 0) {
                const sortedByPnl = [...closedPositions].sort((a, b) => (b.pnl ?? 0) - (a.pnl ?? 0));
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
            const pnlTimeline = [];
            let cumulativePnl = 0;
            const timelineMap = new Map();
            closedPositions.forEach((p) => {
                if (p.closedAt) {
                    const dateKey = p.closedAt.toISOString().split('T')[0];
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
            const monthlyMap = new Map();
            closedPositions.forEach((p) => {
                if (p.closedAt) {
                    const month = p.closedAt.toISOString().substring(0, 7);
                    if (!monthlyMap.has(month)) {
                        monthlyMap.set(month, { wins: 0, losses: 0 });
                    }
                    const monthData = monthlyMap.get(month);
                    if ((p.pnl ?? 0) > 0) {
                        monthData.wins++;
                    }
                    else if ((p.pnl ?? 0) < 0) {
                        monthData.losses++;
                    }
                }
            });
            const monthlyBreakdown = [];
            monthlyMap.forEach((data, month) => {
                monthlyBreakdown.push({
                    month,
                    wins: data.wins,
                    losses: data.losses,
                });
            });
            monthlyBreakdown.sort((a, b) => a.month.localeCompare(b.month));
            this.logger.log(`Retrieved performance data for user ${userId} (period: ${period})`);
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
        }
        catch (error) {
            this.logger.error(`Error getting performance data: ${error.message}`);
            throw error;
        }
    }
};
exports.PerformanceService = PerformanceService;
exports.PerformanceService = PerformanceService = PerformanceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PerformanceService);
//# sourceMappingURL=performance.service.js.map