import { ConfigService } from '@nestjs/config';
interface StockTwitsMessage {
    id: number;
    body: string;
    created_at: string;
    user: {
        username: string;
        followers: number;
    };
    symbols: Array<{
        symbol: string;
    }>;
    sentiment?: 'bullish' | 'bearish';
}
interface StockTwitsTrending {
    symbol: string;
    title: string;
    watchlist_count: number;
}
export declare class StockTwitsService {
    private config;
    private readonly logger;
    private readonly accessToken;
    private readonly baseUrl;
    constructor(config: ConfigService);
    getMessages(symbol: string, limit?: number): Promise<StockTwitsMessage[]>;
    getTrending(): Promise<StockTwitsTrending[]>;
    calculateSentiment(messages: StockTwitsMessage[]): number;
}
export {};
