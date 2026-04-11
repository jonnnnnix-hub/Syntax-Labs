import { PerformanceService } from './performance.service';
export declare class PerformanceController {
    private performanceService;
    constructor(performanceService: PerformanceService);
    getPerformance(user: any, period?: '1w' | '1m' | '3m' | 'all'): Promise<{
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
