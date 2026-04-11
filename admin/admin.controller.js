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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const analytics_service_1 = require("../analytics/analytics.service");
const prisma_service_1 = require("../prisma/prisma.service");
let AdminController = class AdminController {
    analyticsService;
    prisma;
    constructor(analyticsService, prisma) {
        this.analyticsService = analyticsService;
        this.prisma = prisma;
    }
    async getOverview(days = '7') {
        const daysNum = parseInt(days) || 7;
        const since = new Date();
        since.setDate(since.getDate() - daysNum);
        const [userStats, pickStats, positionStats, engagement, eventStats, platformStats] = await Promise.all([
            this.getUserStats(since),
            this.getPickStats(since),
            this.getPositionStats(since),
            this.analyticsService.getUserEngagement(daysNum),
            this.analyticsService.getEventStats(daysNum),
            this.analyticsService.getPlatformBreakdown(daysNum),
        ]);
        return {
            users: userStats,
            picks: pickStats,
            positions: positionStats,
            engagement,
            events: eventStats,
            platforms: platformStats,
            period: `Last ${daysNum} days`,
        };
    }
    async getScannerStats(days = '7') {
        const daysNum = parseInt(days) || 7;
        const since = new Date();
        since.setDate(since.getDate() - daysNum);
        const [totalPicks, avgScore, strategyBreakdown, dailyPicks] = await Promise.all([
            this.prisma.pick.count({ where: { createdAt: { gte: since } } }),
            this.prisma.pick.aggregate({
                where: { createdAt: { gte: since } },
                _avg: { aiScore: true },
            }),
            this.prisma.$queryRaw `
        SELECT strategy, COUNT(*) as count, AVG("aiScore") as "avgScore"
        FROM "Pick"
        WHERE "createdAt" >= ${since}
        GROUP BY strategy
      `,
            this.prisma.$queryRaw `
        SELECT DATE("createdAt") as date, COUNT(*) as count, AVG("aiScore") as "avgScore"
        FROM "Pick"
        WHERE "createdAt" >= ${since}
        GROUP BY DATE("createdAt")
        ORDER BY date ASC
      `,
        ]);
        return {
            totalPicks,
            averageAiScore: avgScore._avg.aiScore?.toFixed(1) ?? '0',
            strategyBreakdown: strategyBreakdown.map((s) => ({
                strategy: s.strategy,
                count: Number(s.count),
                avgScore: s.avgScore.toFixed(1),
            })),
            dailyPicks: dailyPicks.map((d) => ({
                date: d.date,
                count: Number(d.count),
                avgScore: d.avgScore.toFixed(1),
            })),
        };
    }
    async getUserActivity(days = '7') {
        const daysNum = parseInt(days) || 7;
        const since = new Date();
        since.setDate(since.getDate() - daysNum);
        const recentUsers = await this.prisma.user.findMany({
            orderBy: { createdAt: 'desc' },
            take: 20,
            select: { id: true, email: true, name: true, createdAt: true },
        });
        const activeUsers = await this.prisma.$queryRaw `
      SELECT "userId", COUNT(*) as "tradeCount"
      FROM "Position"
      WHERE "createdAt" >= ${since}
      GROUP BY "userId"
      ORDER BY "tradeCount" DESC
      LIMIT 10
    `;
        return {
            recentUsers,
            topTraders: activeUsers.map((u) => ({ userId: u.userId, tradeCount: Number(u.tradeCount) })),
        };
    }
    async getUserStats(since) {
        const [total, newUsers, activeUsersResult] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.count({ where: { createdAt: { gte: since } } }),
            this.prisma.$queryRaw `
        SELECT COUNT(DISTINCT "userId") as count
        FROM "Position"
        WHERE "createdAt" >= ${since}
      `,
        ]);
        return {
            total,
            new: newUsers,
            active: Number(activeUsersResult[0]?.count ?? 0),
        };
    }
    async getPickStats(since) {
        const [total, highConfidence, avgScore] = await Promise.all([
            this.prisma.pick.count({ where: { createdAt: { gte: since } } }),
            this.prisma.pick.count({ where: { aiScore: { gte: 80 }, createdAt: { gte: since } } }),
            this.prisma.pick.aggregate({
                where: { createdAt: { gte: since } },
                _avg: { aiScore: true },
            }),
        ]);
        return {
            total,
            highConfidence,
            averageScore: avgScore._avg.aiScore?.toFixed(1) ?? '0',
        };
    }
    async getPositionStats(since) {
        const [total, wins, totalPnlResult] = await Promise.all([
            this.prisma.position.count({ where: { status: 'closed', createdAt: { gte: since } } }),
            this.prisma.position.count({ where: { status: 'closed', pnl: { gt: 0 }, createdAt: { gte: since } } }),
            this.prisma.position.aggregate({
                where: { status: 'closed', createdAt: { gte: since } },
                _sum: { pnl: true },
            }),
        ]);
        const winRate = total > 0 ? ((wins / total) * 100).toFixed(1) : '0.0';
        return {
            total,
            wins,
            winRate: parseFloat(winRate),
            totalPnl: totalPnlResult._sum.pnl ?? 0,
        };
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('overview'),
    (0, swagger_1.ApiOperation)({ summary: 'Get admin dashboard overview' }),
    (0, swagger_1.ApiQuery)({ name: 'days', required: false, type: Number }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)('scanner-stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get AI scanner performance stats' }),
    (0, swagger_1.ApiQuery)({ name: 'days', required: false, type: Number }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getScannerStats", null);
__decorate([
    (0, common_1.Get)('user-activity'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user activity timeline' }),
    (0, swagger_1.ApiQuery)({ name: 'days', required: false, type: Number }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getUserActivity", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('Admin Dashboard'),
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [analytics_service_1.AnalyticsService,
        prisma_service_1.PrismaService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map