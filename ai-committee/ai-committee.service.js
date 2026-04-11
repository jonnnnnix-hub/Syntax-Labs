"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var AICommitteeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AICommitteeService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let AICommitteeService = AICommitteeService_1 = class AICommitteeService {
    config;
    logger = new common_1.Logger(AICommitteeService_1.name);
    apiKey;
    baseUrl = 'https://api.abacus.ai/v1';
    constructor(config) {
        this.config = config;
        this.apiKey = this.config.get('ABACUSAI_API_KEY') ?? '';
    }
    async getCommitteeDecision(ticker, dataSignals) {
        this.logger.log(`Getting committee decision for ${ticker}...`);
        const prompt = this.buildPrompt(ticker, dataSignals);
        const [gpt4Vote, claudeVote, geminiVote] = await Promise.allSettled([
            this.getModelVote('gpt-4o', prompt),
            this.getModelVote('claude-3.5-sonnet', prompt),
            this.getModelVote('gemini-2.0-flash-exp', prompt),
        ]);
        const votes = [];
        if (gpt4Vote.status === 'fulfilled')
            votes.push(gpt4Vote.value);
        if (claudeVote.status === 'fulfilled')
            votes.push(claudeVote.value);
        if (geminiVote.status === 'fulfilled')
            votes.push(geminiVote.value);
        if (votes.length === 0) {
            throw new Error('All models failed to provide votes');
        }
        const consensus = this.calculateConsensus(votes);
        this.logger.log(`Committee decision for ${ticker}: ${consensus.consensusStrategy} (${consensus.aiScore}/100)`);
        return consensus;
    }
    async getModelVote(model, prompt) {
        try {
            const response = await axios_1.default.post(`${this.baseUrl}/chat/completions`, {
                model,
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert options trading AI. Analyze data and provide strategy recommendations in valid JSON format only.',
                    },
                    { role: 'user', content: prompt },
                ],
                temperature: 0.3,
                max_tokens: 1000,
            }, {
                headers: {
                    Authorization: `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                timeout: 30000,
            });
            const content = response.data?.choices?.[0]?.message?.content ?? '';
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error(`No JSON found in response from ${model}`);
            }
            const result = JSON.parse(jsonMatch[0]);
            return {
                model,
                strategy: result.strategy ?? 'Long Call',
                confidence: result.confidence ?? 50,
                reasoning: result.reasoning ?? 'No reasoning provided',
                entryPrice: result.entryPrice ?? 0,
                targetPrice: result.targetPrice ?? 0,
                stopLoss: result.stopLoss ?? 0,
                successRate: result.successRate ?? 50,
            };
        }
        catch (error) {
            this.logger.error(`Failed to get vote from ${model}:`, error?.message);
            throw error;
        }
    }
    calculateConsensus(votes) {
        if (votes.length === 0) {
            throw new Error('No votes to calculate consensus');
        }
        const strategyScores = new Map();
        votes.forEach((vote) => {
            const current = strategyScores.get(vote.strategy) ?? 0;
            strategyScores.set(vote.strategy, current + vote.confidence);
        });
        const consensusStrategy = Array.from(strategyScores.entries()).sort((a, b) => b[1] - a[1])[0][0];
        const agreementCount = votes.filter((v) => v.strategy === consensusStrategy).length;
        const agreement = (agreementCount / votes.length) * 100;
        const consensusVotes = votes.filter((v) => v.strategy === consensusStrategy);
        const totalConfidence = consensusVotes.reduce((sum, v) => sum + v.confidence, 0);
        const avgConfidence = totalConfidence / consensusVotes.length;
        const avgEntry = consensusVotes.reduce((sum, v) => sum + v.entryPrice * v.confidence, 0) /
            totalConfidence;
        const avgTarget = consensusVotes.reduce((sum, v) => sum + v.targetPrice * v.confidence, 0) /
            totalConfidence;
        const avgStop = consensusVotes.reduce((sum, v) => sum + v.stopLoss * v.confidence, 0) /
            totalConfidence;
        const avgSuccessRate = consensusVotes.reduce((sum, v) => sum + v.successRate * v.confidence, 0) /
            totalConfidence;
        const agreementBonus = agreement > 66 ? 10 : agreement > 33 ? 5 : 0;
        const aiScore = Math.min(100, Math.round(avgConfidence + agreementBonus));
        const reasoning = this.combineReasoning(votes, consensusStrategy, agreement);
        return {
            consensusStrategy,
            consensusConfidence: Math.round(avgConfidence),
            aiScore,
            entryPrice: parseFloat(avgEntry.toFixed(2)),
            targetPrice: parseFloat(avgTarget.toFixed(2)),
            stopLoss: parseFloat(avgStop.toFixed(2)),
            successRate: Math.round(avgSuccessRate),
            votes,
            agreement: Math.round(agreement),
            reasoning,
        };
    }
    combineReasoning(votes, consensusStrategy, agreement) {
        const consensusVotes = votes.filter((v) => v.strategy === consensusStrategy);
        let reasoning = `**Multi-Model Consensus (${Math.round(agreement)}% agreement)**\n\n`;
        if (agreement === 100) {
            reasoning += '🎯 **UNANIMOUS** - All models agree on this strategy.\n\n';
        }
        else if (agreement >= 66) {
            reasoning += '✅ **STRONG CONSENSUS** - Majority of models agree.\n\n';
        }
        else {
            reasoning += '⚠️ **SPLIT DECISION** - Models have differing opinions.\n\n';
        }
        consensusVotes.forEach((vote, idx) => {
            const modelName = vote.model.includes('gpt')
                ? 'GPT-4'
                : vote.model.includes('claude')
                    ? 'Claude'
                    : 'Gemini';
            reasoning += `**${modelName}** (${vote.confidence}% confidence): ${vote.reasoning.substring(0, 150)}...\n\n`;
        });
        return reasoning;
    }
    buildPrompt(ticker, dataSignals) {
        return `Analyze this options trading opportunity and recommend the optimal strategy.

**Ticker:** ${ticker}

**Technical Indicators:**
- RSI: ${dataSignals.technical?.rsi ?? 'N/A'}
- MACD: ${dataSignals.technical?.macd ?? 'N/A'}
- Bollinger Bands: ${dataSignals.technical?.bb ?? 'N/A'}
- EMA Trend: ${dataSignals.technical?.ema ?? 'N/A'}

**Options Data:**
- IV Rank: ${dataSignals.options?.ivRank ?? 'N/A'}
- Greeks: ${JSON.stringify(dataSignals.options?.greeks ?? {})}
- Unusual Activity: ${dataSignals.options?.unusualActivity ? 'Yes' : 'No'}

**Fundamentals:**
- Price: $${dataSignals.fundamentals?.price ?? 'N/A'}
- Market Cap: ${dataSignals.fundamentals?.marketCap ?? 'N/A'}
- Earnings: ${dataSignals.fundamentals?.earnings ?? 'N/A'}

**Sentiment:**
- News Sentiment: ${dataSignals.sentiment?.news ?? 'N/A'}
- Social Sentiment: ${dataSignals.sentiment?.social ?? 'N/A'}

**Available Strategies:**
- Long Call (LC) - Bullish, limited risk
- Long Put (LP) - Bearish, limited risk
- Call Credit Spread (CCS) - Bearish, defined risk
- Put Credit Spread (PCS) - Bullish, defined risk
- Iron Condor (IC) - Neutral, range-bound
- Straddle - High volatility expected
- Strangle - Moderate volatility expected

**Respond with ONLY valid JSON in this exact format:**
\`\`\`json
{
  "strategy": "Long Call",
  "confidence": 75,
  "reasoning": "Strong bullish signals with RSI oversold and positive earnings catalyst. IV is relatively low, making long calls attractive.",
  "entryPrice": 2.50,
  "targetPrice": 5.00,
  "stopLoss": 1.50,
  "successRate": 70
}
\`\`\`

Be conservative with confidence scores. Only recommend high confidence (>80) when signals are extremely clear.`;
    }
};
exports.AICommitteeService = AICommitteeService;
exports.AICommitteeService = AICommitteeService = AICommitteeService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AICommitteeService);
//# sourceMappingURL=ai-committee.service.js.map