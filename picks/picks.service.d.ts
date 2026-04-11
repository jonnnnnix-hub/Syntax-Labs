import { PrismaService } from '../prisma/prisma.service';
export declare class PicksService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    getPicks(userId: string, minSuccessRate?: number): Promise<{
        items: {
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
        }[];
    }>;
    handlePickAction(userId: string, pickId: string, action: 'save' | 'skip'): Promise<{
        success: boolean;
    }>;
}
