import { PrismaService } from '../prisma/prisma.service';
export declare class PerformanceService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    getPerformance(userId: string, period?: '1w' | '1m' | '3m' | 'all'): Promise<{
        totalTrades: number;
        winRate: number;
        totalPnl: number;
        avgWin: number;
        avgLoss: number;
        bestTrade: any;
        worstTrade: any;
        pnlTimeline: any[];
        monthlyBreakdown: any[];
    }>;
}
