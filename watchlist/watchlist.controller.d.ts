import { WatchlistService } from './watchlist.service';
export declare class WatchlistController {
    private watchlistService;
    constructor(watchlistService: WatchlistService);
    getWatchlist(user: any): Promise<{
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
    removeFromWatchlist(user: any, watchlistItemId: string): Promise<{
        success: boolean;
    }>;
}
