import { ConfigService } from '@nestjs/config';
interface PolygonQuote {
    symbol: string;
    last: number;
    lastSize: number;
    bid: number;
    bidSize: number;
    ask: number;
    askSize: number;
    volume: number;
    timestamp: number;
}
interface PolygonOptionsChain {
    symbol: string;
    strike: number;
    expiration: string;
    type: 'call' | 'put';
    bid: number;
    ask: number;
    last: number;
    volume: number;
    openInterest: number;
    impliedVolatility: number;
    delta: number;
    gamma: number;
    theta: number;
    vega: number;
}
export declare class PolygonService {
    private config;
    private readonly logger;
    private readonly apiKey;
    private readonly baseUrl;
    constructor(config: ConfigService);
    getQuote(symbol: string): Promise<PolygonQuote | null>;
    getOptionsChain(symbol: string, expirationDate?: string): Promise<PolygonOptionsChain[]>;
    getHistoricalBars(symbol: string, from: string, to: string, timespan?: string): Promise<any[]>;
}
export {};
