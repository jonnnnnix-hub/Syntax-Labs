import { AnalyticsService } from '../analytics/analytics.service';
import { PrismaService } from '../prisma/prisma.service';
export declare class AdminController {
    private analyticsService;
    private prisma;
    constructor(analyticsService: AnalyticsService, prisma: PrismaService);
    getOverview(days?: string): Promise<{
        users: {
            total: number;
            new: number;
            active: number;
        };
        picks: {
            total: number;
            highConfidence: number;
            averageScore: string;
        };
        positions: {
            total: number;
            wins: number;
            winRate: number;
            totalPnl: number;
        };
        engagement: {
            dailyActiveUsers: number;
            monthlyActiveUsers: number;
            eventsOverTime: {
                date: Date;
                count: number;
            }[];
        };
        events: {
            eventType: string;
            count: number;
        }[];
        platforms: {
            platform: string;
            count: number;
        }[];
        period: string;
    }>;
    getScannerStats(days?: string): Promise<{
        totalPicks: number;
        averageAiScore: string;
        strategyBreakdown: {
            strategy: string;
            count: number;
            avgScore: string;
        }[];
        dailyPicks: {
            date: Date;
            count: number;
            avgScore: string;
        }[];
    }>;
    getUserActivity(days?: string): Promise<{
        recentUsers: {
            id: string;
            email: string;
            name: string;
            createdAt: Date;
        }[];
        topTraders: {
            userId: string;
            tradeCount: number;
        }[];
    }>;
    private getUserStats;
    private getPickStats;
    private getPositionStats;
}
