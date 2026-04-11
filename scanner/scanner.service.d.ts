import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { TaapiService } from '../data-sources/taapi.service';
import { FmpService } from '../data-sources/fmp.service';
import { OratsService } from '../data-sources/orats.service';
import { UnusualWhalesService } from '../data-sources/unusual-whales.service';
import { PolygonService } from '../data-sources/polygon.service';
import { FinnhubService } from '../data-sources/finnhub.service';
import { StockTwitsService } from '../data-sources/stocktwits.service';
import { FredService } from '../data-sources/fred.service';
import { AlphaVantageService } from '../data-sources/alpha-vantage.service';
import { AICommitteeService } from '../ai-committee/ai-committee.service';
export interface ScannerResult {
    symbol: string;
    strategy: string;
    strike: number;
    expiration: string;
    aiScore: number;
    successRate: number;
    reasoning: string;
    signals: {
        technical?: any;
        options?: any;
        sentiment?: any;
        macro?: any;
    };
}
export declare class ScannerService {
    private prisma;
    private config;
    private taapi;
    private fmp;
    private orats;
    private unusualWhales;
    private polygon;
    private finnhub;
    private stocktwits;
    private fred;
    private alphaVantage;
    private aiCommittee;
    private readonly logger;
    private readonly abacusApiKey;
    private readonly SCAN_UNIVERSE;
    constructor(prisma: PrismaService, config: ConfigService, taapi: TaapiService, fmp: FmpService, orats: OratsService, unusualWhales: UnusualWhalesService, polygon: PolygonService, finnhub: FinnhubService, stocktwits: StockTwitsService, fred: FredService, alphaVantage: AlphaVantageService, aiCommittee: AICommitteeService);
    scanMarket(): Promise<ScannerResult[]>;
    private analyzeSymbol;
    private getMacroContext;
    private generateSetupWithAI;
    private calculateStrike;
    private calculateExpiration;
    private generateSetupHeuristic;
    getRecentHighConfidencePicks(): Promise<any[]>;
    savePicksToDatabase(results: ScannerResult[]): Promise<void>;
}
