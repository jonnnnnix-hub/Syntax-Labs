import { ConfigService } from '@nestjs/config';
export interface ModelVote {
    model: string;
    strategy: string;
    confidence: number;
    reasoning: string;
    entryPrice: number;
    targetPrice: number;
    stopLoss: number;
    successRate: number;
}
export interface CommitteeDecision {
    consensusStrategy: string;
    consensusConfidence: number;
    aiScore: number;
    entryPrice: number;
    targetPrice: number;
    stopLoss: number;
    successRate: number;
    votes: ModelVote[];
    agreement: number;
    reasoning: string;
}
export declare class AICommitteeService {
    private config;
    private readonly logger;
    private readonly apiKey;
    private readonly baseUrl;
    constructor(config: ConfigService);
    getCommitteeDecision(ticker: string, dataSignals: any): Promise<CommitteeDecision>;
    private getModelVote;
    private calculateConsensus;
    private combineReasoning;
    private buildPrompt;
}
