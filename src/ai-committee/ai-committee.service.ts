import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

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

@Injectable()
export class AICommitteeService {
  private readonly logger = new Logger(AICommitteeService.name);
  private readonly apiKey: string;
  private readonly baseUrl = "https://api.abacus.ai/v1";

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get<string>("ABACUSAI_API_KEY") ?? "";
  }

  async getCommitteeDecision(
    ticker: string,
    dataSignals: any,
  ): Promise<CommitteeDecision> {
    this.logger.log(`Getting committee decision for ${ticker}...`);

    const prompt = this.buildPrompt(ticker, dataSignals);

    // Get votes from multiple models in parallel
    const [gpt4Vote, claudeVote, geminiVote] = await Promise.allSettled([
      this.getModelVote("gpt-4o", prompt),
      this.getModelVote("claude-3.5-sonnet", prompt),
      this.getModelVote("gemini-2.0-flash-exp", prompt),
    ]);

    const votes: ModelVote[] = [];
    if (gpt4Vote.status === "fulfilled") votes.push(gpt4Vote.value);
    if (claudeVote.status === "fulfilled") votes.push(claudeVote.value);
    if (geminiVote.status === "fulfilled") votes.push(geminiVote.value);

    if (votes.length === 0) {
      throw new Error("All models failed to provide votes");
    }

    // Calculate consensus
    const consensus = this.calculateConsensus(votes);

    this.logger.log(
      `Committee decision for ${ticker}: ${consensus.consensusStrategy} (${consensus.aiScore}/100)`,
    );

    return consensus;
  }

  private async getModelVote(
    model: string,
    prompt: string,
  ): Promise<ModelVote> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model,
          messages: [
            {
              role: "system",
              content:
                "You are an expert options trading AI. Analyze data and provide strategy recommendations in valid JSON format only.",
            },
            { role: "user", content: prompt },
          ],
          temperature: 0.3,
          max_tokens: 1000,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 30000,
        },
      );

      const content = response.data?.choices?.[0]?.message?.content ?? "";
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error(`No JSON found in response from ${model}`);
      }

      const result = JSON.parse(jsonMatch[0]);

      return {
        model,
        strategy: result.strategy ?? "Long Call",
        confidence: result.confidence ?? 50,
        reasoning: result.reasoning ?? "No reasoning provided",
        entryPrice: result.entryPrice ?? 0,
        targetPrice: result.targetPrice ?? 0,
        stopLoss: result.stopLoss ?? 0,
        successRate: result.successRate ?? 50,
      };
    } catch (error: any) {
      this.logger.error(`Failed to get vote from ${model}:`, error?.message);
      throw error;
    }
  }

  private calculateConsensus(votes: ModelVote[]): CommitteeDecision {
    if (votes.length === 0) {
      throw new Error("No votes to calculate consensus");
    }

    // Find most common strategy (weighted by confidence)
    const strategyScores = new Map<string, number>();
    votes.forEach((vote) => {
      const current = strategyScores.get(vote.strategy) ?? 0;
      strategyScores.set(vote.strategy, current + vote.confidence);
    });

    const consensusStrategy = Array.from(strategyScores.entries()).sort(
      (a, b) => b[1] - a[1],
    )[0][0];

    // Calculate agreement (% of models that chose consensus strategy)
    const agreementCount = votes.filter(
      (v) => v.strategy === consensusStrategy,
    ).length;
    const agreement = (agreementCount / votes.length) * 100;

    // Get votes for consensus strategy only
    const consensusVotes = votes.filter(
      (v) => v.strategy === consensusStrategy,
    );

    // Calculate weighted averages
    const totalConfidence = consensusVotes.reduce(
      (sum, v) => sum + v.confidence,
      0,
    );

    // Guard against divide-by-zero when all confidence values are 0
    if (totalConfidence === 0) {
      const simpleAvg = (field: keyof ModelVote) =>
        consensusVotes.reduce((sum, v) => sum + (v[field] as number), 0) /
        consensusVotes.length;

      return {
        consensusStrategy,
        consensusConfidence: 0,
        aiScore: 0,
        entryPrice: parseFloat(simpleAvg("entryPrice").toFixed(2)),
        targetPrice: parseFloat(simpleAvg("targetPrice").toFixed(2)),
        stopLoss: parseFloat(simpleAvg("stopLoss").toFixed(2)),
        successRate: Math.round(simpleAvg("successRate")),
        votes,
        agreement: Math.round(agreement),
        reasoning: "No consensus — all models reported zero confidence.",
      };
    }

    const avgConfidence = totalConfidence / consensusVotes.length;

    const avgEntry =
      consensusVotes.reduce((sum, v) => sum + v.entryPrice * v.confidence, 0) /
      totalConfidence;
    const avgTarget =
      consensusVotes.reduce((sum, v) => sum + v.targetPrice * v.confidence, 0) /
      totalConfidence;
    const avgStop =
      consensusVotes.reduce((sum, v) => sum + v.stopLoss * v.confidence, 0) /
      totalConfidence;
    const avgSuccessRate =
      consensusVotes.reduce((sum, v) => sum + v.successRate * v.confidence, 0) /
      totalConfidence;

    // Calculate final AI score (boosted by agreement)
    const agreementBonus = agreement > 66 ? 10 : agreement > 33 ? 5 : 0;
    const aiScore = Math.min(100, Math.round(avgConfidence + agreementBonus));

    // Combine reasoning from all models
    const reasoning = this.combineReasoning(
      votes,
      consensusStrategy,
      agreement,
    );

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

  private combineReasoning(
    votes: ModelVote[],
    consensusStrategy: string,
    agreement: number,
  ): string {
    const consensusVotes = votes.filter(
      (v) => v.strategy === consensusStrategy,
    );

    let reasoning = `**Multi-Model Consensus (${Math.round(agreement)}% agreement)**\n\n`;

    if (agreement === 100) {
      reasoning += "🎯 **UNANIMOUS** - All models agree on this strategy.\n\n";
    } else if (agreement >= 66) {
      reasoning += "✅ **STRONG CONSENSUS** - Majority of models agree.\n\n";
    } else {
      reasoning +=
        "⚠️ **SPLIT DECISION** - Models have differing opinions.\n\n";
    }

    // Add key insights from each model
    consensusVotes.forEach((vote, idx) => {
      const modelName = vote.model.includes("gpt")
        ? "GPT-4"
        : vote.model.includes("claude")
          ? "Claude"
          : "Gemini";
      reasoning += `**${modelName}** (${vote.confidence}% confidence): ${vote.reasoning.substring(0, 150)}...\n\n`;
    });

    return reasoning;
  }

  private sanitizeForPrompt(value: unknown): string {
    if (value === null || value === undefined) return "N/A";
    const str =
      typeof value === "object"
        ? JSON.stringify(value)
        : String(value as string | number | boolean);
    return str
      .replace(/```/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/(?:system|assistant|user)\s*:/gi, "")
      .replace(/<\/?[a-z][^>]*>/gi, "")
      .replace(/\[INST\]|\[\/INST\]|<<SYS>>|<<\/SYS>>/gi, "")
      .substring(0, 500);
  }

  private buildPrompt(ticker: string, dataSignals: any): string {
    const s = (v: unknown) => this.sanitizeForPrompt(v);

    return `Analyze this options trading opportunity and recommend the optimal strategy.

**Ticker:** ${s(ticker)}

**Technical Indicators:**
- RSI: ${s(dataSignals.technical?.rsi)}
- MACD: ${s(dataSignals.technical?.macd)}
- Bollinger Bands: ${s(dataSignals.technical?.bb)}
- EMA Trend: ${s(dataSignals.technical?.ema)}

**Options Data:**
- IV Rank: ${s(dataSignals.options?.ivRank)}
- Greeks: ${s(JSON.stringify(dataSignals.options?.greeks ?? {}))}
- Unusual Activity: ${dataSignals.options?.unusualActivity ? "Yes" : "No"}

**Fundamentals:**
- Price: $${s(dataSignals.fundamentals?.price)}
- Market Cap: ${s(dataSignals.fundamentals?.marketCap)}
- Earnings: ${s(dataSignals.fundamentals?.earnings)}

**Sentiment:**
- News Sentiment: ${s(dataSignals.sentiment?.news)}
- Social Sentiment: ${s(dataSignals.sentiment?.social)}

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
}
