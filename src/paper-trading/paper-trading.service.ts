import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { PrismaService } from "../prisma/prisma.service";
import { FmpService } from "../data-sources/fmp.service";
import { AlpacaService } from "./alpaca.service";
import {
  PaperTradingConfig,
  ALL_CONFIGS,
  CONFIG_BEST_INDIVIDUAL,
  CONFIG_B1_T1_ONLY,
} from "./paper-trading.config";
import { ScannerResult } from "../scanner/scanner.service";

export interface TradeStats {
  configLabel: string;
  description: string;
  total: number;
  open: number;
  won: number;
  lost: number;
  deepLoss: number;
  winRate: number;
  avgPnl: number;
  totalPnl: number;
  avgHoldDays: number;
  trailExits: number;
  targetExits: number;
  timeExits: number;
}

@Injectable()
export class PaperTradingService {
  private readonly logger = new Logger(PaperTradingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly fmp: FmpService,
    private readonly alpaca: AlpacaService,
  ) {}

  // ─── ENTRY LOGIC ──────────────────────────────────────────────

  /**
   * Process scan results through both A/B configs.
   * Called by ScannerService after each market scan.
   */
  async processScanResults(results: ScannerResult[]): Promise<void> {
    this.logger.log(
      `Processing ${results.length} scan results through A/B configs...`,
    );

    for (const result of results) {
      for (const config of ALL_CONFIGS) {
        try {
          await this.evaluateEntry(result, config);
        } catch (err) {
          this.logger.error(
            `Entry eval failed for ${result.symbol} / ${config.label}: ${(err as Error).message}`,
          );
        }
      }
    }
  }

  /**
   * Evaluate whether a scan result should trigger a paper trade for a given config.
   */
  private async evaluateEntry(
    result: ScannerResult,
    config: PaperTradingConfig,
  ): Promise<void> {
    // Map aiScore to expert agreement tier (simulate 5-expert committee)
    // aiScore >= 80 → T1 (5/5), >= 70 → T2 (4/5), >= 60 → 3/5
    const agreement = result.aiScore >= 80 ? 5 : result.aiScore >= 70 ? 4 : 3;

    // Determine tier eligibility
    const isT1 = agreement >= config.positionParams.minExpertAgreementT1;
    const isT2 =
      config.positionParams.tier2Enabled &&
      agreement >= config.positionParams.minExpertAgreementT2;

    if (!isT1 && !isT2) return;

    const tier = isT1 ? 1 : 2;
    const positionSize =
      tier === 1
        ? config.positionParams.tier1PositionSize
        : config.positionParams.tier2PositionSize;

    if (positionSize <= 0) return;

    // Check max open positions for this config
    const openCount = await this.prisma.paper_trade.count({
      where: { configLabel: config.label, status: "open" },
    });

    if (openCount >= config.positionParams.maxOpen) return;

    // Check no duplicate ticker already open for this config
    const existing = await this.prisma.paper_trade.findFirst({
      where: {
        configLabel: config.label,
        ticker: result.symbol,
        status: "open",
      },
    });

    if (existing) return;

    // Get current price — prefer Alpaca, fall back to FMP
    let entryPrice: number;
    const alpacaQuote = await this.alpaca.getLatestQuote(result.symbol);
    if (alpacaQuote?.price) {
      entryPrice = alpacaQuote.price;
    } else {
      const fmpQuote = await this.fmp.getQuote(result.symbol);
      if (!fmpQuote?.price) return;
      entryPrice = fmpQuote.price;
    }

    // Submit order to Alpaca paper trading if configured
    const tradeId = `${config.label}-${result.symbol}-${Date.now()}`;
    if (this.alpaca.configured) {
      const order = await this.alpaca.submitMarketBuy(
        result.symbol,
        positionSize,
        tradeId,
      );
      if (!order) {
        this.logger.warn(
          `Alpaca order failed for ${result.symbol} [${config.label}] — recording paper trade only`,
        );
      }
    }

    // Create paper trade
    await this.prisma.paper_trade.create({
      data: {
        configLabel: config.label,
        ticker: result.symbol,
        direction: "long",
        entryPrice,
        entryDate: new Date(),
        positionSize,
        tier,
        expertAgreement: agreement,
        status: "open",
        peakPrice: entryPrice,
        aiScore: result.aiScore,
        metadata: {
          strategy: result.strategy,
          successRate: result.successRate,
          signals: result.signals,
          reasoning: result.reasoning,
        },
      },
    });

    this.logger.log(
      `📝 PAPER TRADE OPENED [${config.label}] ${result.symbol} @ $${entryPrice.toFixed(2)} | T${tier} | Agreement: ${agreement}/5 | Size: $${positionSize}`,
    );
  }

  // ─── EXIT LOGIC ───────────────────────────────────────────────

  /**
   * Run daily at 4:00 PM ET (21:00 UTC) on weekdays — market close.
   */
  @Cron("0 21 * * 1-5")
  async runScheduledExitEvaluation(): Promise<void> {
    this.logger.log("⏰ Running scheduled exit evaluation (market close)...");
    await this.evaluateAllExits();
  }

  /**
   * Evaluate exits for all open trades across both configs.
   */
  async evaluateAllExits(): Promise<{ closed: number; errors: number }> {
    let closed = 0;
    let errors = 0;

    for (const config of ALL_CONFIGS) {
      const result = await this.evaluateExitsForConfig(config);
      closed += result.closed;
      errors += result.errors;
    }

    this.logger.log(
      `Exit evaluation complete: ${closed} trades closed, ${errors} errors`,
    );
    return { closed, errors };
  }

  /**
   * Evaluate exits for all open trades under a specific config.
   */
  private async evaluateExitsForConfig(
    config: PaperTradingConfig,
  ): Promise<{ closed: number; errors: number }> {
    const openTrades = await this.prisma.paper_trade.findMany({
      where: { configLabel: config.label, status: "open" },
    });

    if (openTrades.length === 0) return { closed: 0, errors: 0 };

    this.logger.log(
      `Evaluating ${openTrades.length} open trades for ${config.label}...`,
    );

    let closed = 0;
    let errors = 0;

    for (const trade of openTrades) {
      try {
        const didClose = await this.evaluateSingleExit(trade, config);
        if (didClose) closed++;
      } catch (err) {
        errors++;
        this.logger.error(
          `Exit eval failed for trade ${trade.id} (${trade.ticker}): ${(err as Error).message}`,
        );
      }
    }

    return { closed, errors };
  }

  /**
   * Core exit logic for a single trade — matches V4 backtest exactly.
   *
   * SACROSANCT: No hard stop losses. Trailing stop only.
   * Exit priority: Target → Trail → Time
   */
  private async evaluateSingleExit(
    trade: any,
    config: PaperTradingConfig,
  ): Promise<boolean> {
    // Get current price — prefer Alpaca, fall back to FMP
    let currentPrice: number;
    const alpacaQuote = await this.alpaca.getLatestQuote(trade.ticker);
    if (alpacaQuote?.price) {
      currentPrice = alpacaQuote.price;
    } else {
      const fmpQuote = await this.fmp.getQuote(trade.ticker);
      if (!fmpQuote?.price) return false;
      currentPrice = fmpQuote.price;
    }
    const entryPrice = trade.entryPrice;
    const pnlPct = (currentPrice - entryPrice) / entryPrice;
    const holdDays = Math.floor(
      (Date.now() - new Date(trade.entryDate).getTime()) /
        (1000 * 60 * 60 * 24),
    );

    // Update peak price
    const peakPrice = Math.max(trade.peakPrice ?? entryPrice, currentPrice);

    // Calculate ATR — use Alpaca historical bars for accuracy, fall back to estimate
    let atr: number;
    const alpacaATR = await this.alpaca.getATR(trade.ticker);
    if (alpacaATR) {
      atr = alpacaATR;
    } else {
      // Fallback: estimate ATR as ~1.5% of price
      atr = currentPrice * 0.015;
    }

    // Check trailing stop activation
    const trailActivationPrice =
      entryPrice + atr * config.exitParams.trailActMult;
    const trailActivated = trade.trailActivated || peakPrice >= trailActivationPrice;

    // Save daily snapshot
    await this.prisma.paper_trade_snapshot.create({
      data: {
        tradeId: trade.id,
        price: currentPrice,
        dayNumber: holdDays,
        pnlPct,
        trailActive: trailActivated,
      },
    });

    // ─── EXIT CHECK 1: Target ───
    if (pnlPct >= config.exitParams.targetPct) {
      await this.closeTrade(trade, currentPrice, holdDays, "won", "target");
      return true;
    }

    // ─── EXIT CHECK 2: Trailing Stop ───
    if (trailActivated) {
      const trailStopPrice =
        peakPrice - atr * config.exitParams.trailDistMult;
      if (currentPrice <= trailStopPrice) {
        const status = pnlPct >= 0 ? "won" : "lost";
        await this.closeTrade(trade, currentPrice, holdDays, status, "trail");
        return true;
      }
    }

    // ─── EXIT CHECK 3: Time Exit ───
    if (holdDays >= config.exitParams.baseHoldDays) {
      let status: string;
      if (pnlPct >= 0) {
        status = "won";
      } else if (pnlPct > config.exitParams.deepThreshold) {
        status = "lost";
      } else {
        status = "deep_loss";
      }
      await this.closeTrade(trade, currentPrice, holdDays, status, "time");
      return true;
    }

    // No exit — update tracking fields
    await this.prisma.paper_trade.update({
      where: { id: trade.id },
      data: {
        peakPrice,
        trailActivated,
        holdDays,
      },
    });

    return false;
  }

  /**
   * Close a paper trade with final P&L calculation.
   */
  private async closeTrade(
    trade: any,
    exitPrice: number,
    holdDays: number,
    status: string,
    exitReason: string,
  ): Promise<void> {
    const pnlPct = (exitPrice - trade.entryPrice) / trade.entryPrice;
    const pnl = pnlPct * trade.positionSize;

    // Close position on Alpaca if configured
    if (this.alpaca.configured) {
      const alpacaPos = await this.alpaca.getPosition(trade.ticker);
      if (alpacaPos) {
        await this.alpaca.closePosition(trade.ticker);
      }
    }

    await this.prisma.paper_trade.update({
      where: { id: trade.id },
      data: {
        exitPrice,
        exitDate: new Date(),
        status,
        exitReason,
        pnl: parseFloat(pnl.toFixed(2)),
        pnlPct: parseFloat(pnlPct.toFixed(6)),
        holdDays,
      },
    });

    const emoji =
      status === "won" ? "✅" : status === "deep_loss" ? "🔴" : "❌";
    this.logger.log(
      `${emoji} PAPER TRADE CLOSED [${trade.configLabel}] ${trade.ticker} | ${status} via ${exitReason} | P&L: $${pnl.toFixed(2)} (${(pnlPct * 100).toFixed(2)}%) | Hold: ${holdDays}d`,
    );
  }

  // ─── STATS & REPORTING ────────────────────────────────────────

  /**
   * Get aggregate stats for a config (or all).
   */
  async getStats(configLabel?: string): Promise<TradeStats[]> {
    const configs = configLabel
      ? ALL_CONFIGS.filter((c) => c.label === configLabel)
      : ALL_CONFIGS;

    const stats: TradeStats[] = [];

    for (const config of configs) {
      const trades = await this.prisma.paper_trade.findMany({
        where: { configLabel: config.label },
      });

      const closedTrades = trades.filter((t) => t.status !== "open");
      const wonTrades = closedTrades.filter((t) => t.status === "won");

      const stat: TradeStats = {
        configLabel: config.label,
        description: config.description,
        total: trades.length,
        open: trades.filter((t) => t.status === "open").length,
        won: wonTrades.length,
        lost: closedTrades.filter((t) => t.status === "lost").length,
        deepLoss: closedTrades.filter((t) => t.status === "deep_loss").length,
        winRate:
          closedTrades.length > 0
            ? parseFloat(
                ((wonTrades.length / closedTrades.length) * 100).toFixed(1),
              )
            : 0,
        avgPnl:
          closedTrades.length > 0
            ? parseFloat(
                (
                  closedTrades.reduce((s, t) => s + (t.pnl ?? 0), 0) /
                  closedTrades.length
                ).toFixed(2),
              )
            : 0,
        totalPnl: parseFloat(
          closedTrades.reduce((s, t) => s + (t.pnl ?? 0), 0).toFixed(2),
        ),
        avgHoldDays:
          closedTrades.length > 0
            ? parseFloat(
                (
                  closedTrades.reduce((s, t) => s + (t.holdDays ?? 0), 0) /
                  closedTrades.length
                ).toFixed(1),
              )
            : 0,
        trailExits: closedTrades.filter((t) => t.exitReason === "trail").length,
        targetExits: closedTrades.filter((t) => t.exitReason === "target")
          .length,
        timeExits: closedTrades.filter((t) => t.exitReason === "time").length,
      };

      stats.push(stat);
    }

    return stats;
  }

  /**
   * Get side-by-side A/B comparison.
   */
  async getABComparison(): Promise<{
    configA: TradeStats;
    configB: TradeStats;
    winner: string;
    verdict: string;
  }> {
    const [statsA, statsB] = await Promise.all([
      this.getStats(CONFIG_BEST_INDIVIDUAL.label),
      this.getStats(CONFIG_B1_T1_ONLY.label),
    ]);

    const a = statsA[0];
    const b = statsB[0];

    // Determine winner based on composite score: WR * 0.6 + (1 - deepLoss/total) * 0.4
    const scoreA =
      a.total > 0
        ? a.winRate * 0.6 +
          (1 - a.deepLoss / Math.max(a.total, 1)) * 100 * 0.4
        : 0;
    const scoreB =
      b.total > 0
        ? b.winRate * 0.6 +
          (1 - b.deepLoss / Math.max(b.total, 1)) * 100 * 0.4
        : 0;

    const winner = scoreA >= scoreB ? a.configLabel : b.configLabel;

    let verdict: string;
    const minTrades = 20;
    if (a.total - a.open < minTrades || b.total - b.open < minTrades) {
      verdict = `Insufficient data — need at least ${minTrades} closed trades per config for a reliable comparison. Currently: A=${a.total - a.open}, B=${b.total - b.open}.`;
    } else if (Math.abs(a.winRate - b.winRate) < 2) {
      verdict = `Configs are within 2pp WR — statistically indistinguishable. Continue collecting data.`;
    } else {
      verdict = `${winner} is outperforming: ${winner === a.configLabel ? a.winRate : b.winRate}% WR vs ${winner === a.configLabel ? b.winRate : a.winRate}% WR.`;
    }

    return { configA: a, configB: b, winner, verdict };
  }

  /**
   * Get current open positions for both configs.
   */
  async getOpenPositions(): Promise<any[]> {
    return this.prisma.paper_trade.findMany({
      where: { status: "open" },
      orderBy: { entryDate: "desc" },
    });
  }

  /**
   * Get paginated trade history.
   */
  async getTradeHistory(params: {
    configLabel?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ trades: any[]; total: number }> {
    const where: any = {};
    if (params.configLabel) where.configLabel = params.configLabel;
    if (params.status) where.status = params.status;

    const [trades, total] = await Promise.all([
      this.prisma.paper_trade.findMany({
        where,
        orderBy: { entryDate: "desc" },
        take: params.limit ?? 50,
        skip: params.offset ?? 0,
        include: { snapshots: { orderBy: { dayNumber: "asc" } } },
      }),
      this.prisma.paper_trade.count({ where }),
    ]);

    return { trades, total };
  }
}
