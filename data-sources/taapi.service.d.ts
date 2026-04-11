import { ConfigService } from '@nestjs/config';
export declare class TaapiService {
    private config;
    private readonly logger;
    private readonly apiKey;
    private readonly baseUrl;
    constructor(config: ConfigService);
    getRSI(symbol: string, interval?: string): Promise<number | null>;
    getMACD(symbol: string, interval?: string): Promise<{
        macd: number;
        signal: number;
        histogram: number;
    } | null>;
    getBollingerBands(symbol: string, interval?: string): Promise<{
        upper: number;
        middle: number;
        lower: number;
    } | null>;
    getEMA(symbol: string, period?: number, interval?: string): Promise<number | null>;
}
