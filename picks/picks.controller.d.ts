import { PicksService } from './picks.service';
import { PickActionDto } from './dto/pick-action.dto';
export declare class PicksController {
    private picksService;
    constructor(picksService: PicksService);
    getPicks(user: any, minSuccessRate: number): Promise<{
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
    handlePickAction(user: any, pickId: string, dto: PickActionDto): Promise<{
        success: boolean;
    }>;
}
