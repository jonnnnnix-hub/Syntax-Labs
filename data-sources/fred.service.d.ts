import { ConfigService } from '@nestjs/config';
export declare class FredService {
    private config;
    private readonly logger;
    private readonly apiKey;
    private readonly baseUrl;
    constructor(config: ConfigService);
    private getSeries;
    getFedFundsRate(): Promise<number | null>;
    getCPI(): Promise<number | null>;
    getUnemploymentRate(): Promise<number | null>;
    getGDPGrowth(): Promise<number | null>;
    getVIX(): Promise<number | null>;
    getTreasuryYield(): Promise<number | null>;
}
