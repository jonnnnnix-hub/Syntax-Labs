import { ConfigService } from '@nestjs/config';
interface FinnhubNews {
    category: string;
    datetime: number;
    headline: string;
    id: number;
    image: string;
    related: string;
    source: string;
    summary: string;
    url: string;
}
interface FinnhubSentiment {
    symbol: string;
    sentiment: number;
    score: number;
}
export declare class FinnhubService {
    private config;
    private readonly logger;
    private readonly apiKey;
    private readonly baseUrl;
    constructor(config: ConfigService);
    getNews(symbol: string, fromDate?: string, toDate?: string): Promise<FinnhubNews[]>;
    getMarketNews(category?: string): Promise<FinnhubNews[]>;
    getSentiment(symbol: string): Promise<FinnhubSentiment | null>;
    getEarnings(symbol: string): Promise<any[]>;
}
export {};
