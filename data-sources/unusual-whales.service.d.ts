import { ConfigService } from '@nestjs/config';
interface OptionsFlow {
    symbol: string;
    date: string;
    time: string;
    strike: number;
    expiration: string;
    call_put: 'call' | 'put';
    sentiment: 'bullish' | 'bearish' | 'neutral';
    premium: number;
    size: number;
    volume: number;
    open_interest: number;
    underlying_price: number;
}
interface DarkPoolPrint {
    symbol: string;
    size: number;
    price: number;
    time: string;
    date: string;
}
export declare class UnusualWhalesService {
    private config;
    private readonly logger;
    private readonly apiKey;
    private readonly baseUrl;
    constructor(config: ConfigService);
    getOptionsFlow(symbol?: string): Promise<OptionsFlow[]>;
    getDarkPoolPrints(symbol?: string): Promise<DarkPoolPrint[]>;
    getInsiderTrades(symbol: string): Promise<any[]>;
}
export {};
