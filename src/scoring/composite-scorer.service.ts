/**
 * Local Composite Scorer — pre-filter before LLM committee.
 *
 * Produces a localScore (0-100) from data already available in the scanner,
 * giving the system base functionality even without LLM availability.
 *
 * Components:
 * - RSI momentum (from TAAPI): max +20 pts
 * - IV opportunity (from ORATS): max +20 pts
 * - Flow component (from Unusual Whales): max +15 pts
 * - Sentiment component (from StockTwits): max +10 pts
 * - Macro component (from FRED): max +10 pts
 *
 * Total: 75 possible, normalized to 0-100.
 *
 * Usage:
 *   localScore >= 40 → send to LLM committee
 *   finalScore = 0.35 * localScore + 0.65 * aiScore
 */

import { Injectable, Logger } from "@nestjs/common";

export interface CompositeScoreBreakdown {
  rsiScore: number;
  ivScore: number;
  flowScore: number;
  sentimentScore: number;
  macroScore: number;
  rawTotal: number;
  normalizedScore: number;
}

@Injectable()
export class CompositeScorer {
  private readonly logger = new Logger(CompositeScorer.name);

  /**
   * Compute local composite score from available signal data.
   */
  calculate(signals: {
    technical?: { rsi?: number };
    options?: { ivRank?: number };
    flow?: { netBullishPremium?: number };
    sentiment?: { score?: number; bullishRatio?: number };
    macro?: { vix?: number; treasuryYield?: number; fedFundsRate?: number };
  }): CompositeScoreBreakdown {
    const rsiScore = this.scoreRSI(signals.technical?.rsi);
    const ivScore = this.scoreIV(signals.options?.ivRank);
    const flowScore = this.scoreFlow(signals.flow?.netBullishPremium);
    const sentimentScore = this.scoreSentiment(signals.sentiment?.bullishRatio);
    const macroScore = this.scoreMacro(signals.macro?.vix);

    const rawTotal = rsiScore + ivScore + flowScore + sentimentScore + macroScore;
    const normalizedScore = Math.round(Math.min(100, (rawTotal / 75) * 100));

    this.logger.debug(
      `Composite: RSI=${rsiScore} IV=${ivScore} Flow=${flowScore} ` +
        `Sent=${sentimentScore} Macro=${macroScore} → ${normalizedScore}/100`,
    );

    return {
      rsiScore,
      ivScore,
      flowScore,
      sentimentScore,
      macroScore,
      rawTotal,
      normalizedScore,
    };
  }

  /** RSI momentum component (max 20 pts) */
  private scoreRSI(rsi?: number): number {
    if (rsi == null) return 0;
    if (rsi < 30) return 20; // Oversold — strong buy signal
    if (rsi < 40) return 10;
    if (rsi > 70) return -20; // Overbought — penalty
    if (rsi > 60) return -10;
    return 0; // Neutral zone
  }

  /** IV opportunity component (max 20 pts) */
  private scoreIV(ivRank?: number): number {
    if (ivRank == null) return 0;
    if (ivRank < 25) return 20; // Cheap premium — best for lottos
    if (ivRank < 35) return 15;
    if (ivRank > 75) return 15; // Rich premium — good for selling
    if (ivRank > 60) return 5;
    return 0;
  }

  /** Flow component from Unusual Whales (max 15 pts) */
  private scoreFlow(netBullishPremium?: number): number {
    if (netBullishPremium == null) return 0;
    if (netBullishPremium > 100_000) return 15; // Strong bullish sweep
    if (netBullishPremium > 50_000) return 10;
    if (netBullishPremium > 10_000) return 5;
    return 0;
  }

  /** Sentiment from StockTwits (max 10 pts) */
  private scoreSentiment(bullishRatio?: number): number {
    if (bullishRatio == null) return 0;
    if (bullishRatio > 0.6) return 10;
    if (bullishRatio > 0.5) return 5;
    if (bullishRatio < 0.3) return -10;
    return 0;
  }

  /** Macro component from FRED (max 10 pts) */
  private scoreMacro(vix?: number): number {
    if (vix == null) return 0;
    if (vix < 18) return 10; // Low vol — directional plays favored
    if (vix > 30) return -15; // High vol — risk-off penalty for directional
    if (vix > 25) return -5;
    return 0;
  }

  /**
   * Blend local score with AI committee score.
   * localScore provides base functionality without LLM.
   */
  blend(localScore: number, aiScore: number): number {
    return Math.round(0.35 * localScore + 0.65 * aiScore);
  }
}
