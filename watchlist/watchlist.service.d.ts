import { PrismaService } from '../prisma/prisma.service';
export declare class WatchlistService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    getWatchlist(userId: string): Promise<{
        items: {
            id: string;
            savedAt: string;
            pick: {
                id: string;
                ticker: string;
                strategy: string;
                strikePrice: number;
                expiry: string;
                entryPrice: number;
                targetPrice: number;
                stopLoss: number;
                aiScore: number;
                successRate: number;
                createdAt: string;
            };
        }[];
    }>;
    removeFromWatchlist(userId: string, watchlistItemId: string): Promise<{
        success: boolean;
    }>;
}
