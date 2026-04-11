import { ConfigService } from '@nestjs/config';
interface OratsStrike {
    ticker: string;
    tradeDate: string;
    expirDate: string;
    strike: number;
    stockPrice: number;
    callVolume: number;
    callOpenInterest: number;
    callBidPrice: number;
    callValue: number;
    callAskPrice: number;
    putVolume: number;
    putOpenInterest: number;
    putBidPrice: number;
    putValue: number;
    putAskPrice: number;
    callBidIv: number;
    callMidIv: number;
    callAskIv: number;
    smvVol: number;
    putBidIv: number;
    putMidIv: number;
    putAskIv: number;
    delta: number;
    gamma: number;
    theta: number;
    vega: number;
}
export declare class OratsService {
    private config;
    private readonly logger;
    private readonly apiKey;
    private readonly baseUrl;
    constructor(config: ConfigService);
    getStrikes(symbol: string): Promise<OratsStrike[]>;
    getIVRank(symbol: string): Promise<number | null>;
    getVolatility(symbol: string): Promise<any>;
}
export {};
