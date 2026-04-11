import { ConfigService } from '@nestjs/config';
export declare class AlphaVantageService {
    private config;
    private readonly logger;
    private readonly apiKey;
    private readonly baseUrl;
    constructor(config: ConfigService);
    getNewsSentiment(ticker?: string, topics?: string): Promise<any>;
    getSMA(symbol: string, interval?: string, timePeriod?: number): Promise<any>;
    getTopGainersLosers(): Promise<any>;
}
