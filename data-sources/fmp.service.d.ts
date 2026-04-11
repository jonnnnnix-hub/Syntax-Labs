import { ConfigService } from '@nestjs/config';
interface FmpQuote {
    symbol: string;
    price: number;
    changesPercentage: number;
    change: number;
    dayLow: number;
    dayHigh: number;
    yearHigh: number;
    yearLow: number;
    marketCap: number;
    priceAvg50: number;
    priceAvg200: number;
    volume: number;
    avgVolume: number;
    open: number;
    previousClose: number;
    eps: number;
    pe: number;
    earningsAnnouncement?: string;
}
interface EarningsCalendar {
    date: string;
    symbol: string;
    eps: number;
    epsEstimated: number;
    time: string;
    revenue: number;
    revenueEstimated: number;
}
export declare class FmpService {
    private config;
    private readonly logger;
    private readonly apiKey;
    private readonly baseUrl;
    constructor(config: ConfigService);
    getQuote(symbol: string): Promise<FmpQuote | null>;
    getEarningsCalendar(fromDate?: string, toDate?: string): Promise<EarningsCalendar[]>;
    getProfile(symbol: string): Promise<any>;
    getAnalystRecommendations(symbol: string): Promise<any[]>;
}
export {};
