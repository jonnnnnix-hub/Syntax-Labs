import { Injectable, Logger, ConflictException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";
import { TaapiService } from "../data-sources/taapi.service";
import { FmpService } from "../data-sources/fmp.service";
import { OratsService } from "../data-sources/orats.service";
import { UnusualWhalesService } from "../data-sources/unusual-whales.service";
import { PolygonService } from "../data-sources/polygon.service";
import { FinnhubService } from "../data-sources/finnhub.service";
import { StockTwitsService } from "../data-sources/stocktwits.service";
import { FredService } from "../data-sources/fred.service";
import { AlphaVantageService } from "../data-sources/alpha-vantage.service";
import { AICommitteeService } from "../ai-committee/ai-committee.service";
import { PaperTradingService } from "../paper-trading/paper-trading.service";
import axios from "axios";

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

/**
 * AI Scanner Service - Orchestrates all data sources to find high-probability options setups
 */
@Injectable()
export class ScannerService {
  private readonly logger = new Logger(ScannerService.name);
  private readonly abacusApiKey: string;
  private scanLock = false;

  // S&P 500 + high-volume tech/growth stocks
  private readonly SCAN_UNIVERSE = [
    "AAPL",
    "MSFT",
    "GOOGL",
    "AMZN",
    "NVDA",
    "TSLA",
    "META",
    "NFLX",
    "AMD",
    "CRM",
    "BABA",
    "DIS",
    "PYPL",
    "INTC",
    "CSCO",
    "ADBE",
    "ORCL",
    "QCOM",
    "TXN",
    "AVGO",
    "COST",
    "PEP",
    "CMCSA",
    "TMUS",
    "CHTR",
    "SBUX",
    "INTU",
    "ISRG",
    "GILD",
    "AMGN",
    "MDLZ",
    "VRTX",
    "ADP",
    "REGN",
    "LRCX",
    "KLAC",
    "SNPS",
    "CDNS",
    "ASML",
    "AMAT",
    "MU",
    "MRVL",
    "NXPI",
    "MCHP",
    "ADI",
    "LULU",
    "PANW",
    "CRWD",
    "ZS",
    "DDOG",
    "SNOW",
    "NET",
    "TEAM",
    "NOW",
    "WDAY",
    "ZM",
    "DOCU",
    "OKTA",
    "SPLK",
    "FTNT",
    "SPY",
    "QQQ",
    "IWM",
    "DIA",
    "EEM",
    "TLT",
    "GLD",
    "SLV",
    "USO",
    "XLE",
  ];

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private taapi: TaapiService,
    private fmp: FmpService,
    private orats: OratsService,
    private unusualWhales: UnusualWhalesService,
    private polygon: PolygonService,
    private finnhub: FinnhubService,
    private stocktwits: StockTwitsService,
    private fred: FredService,
    private alphaVantage: AlphaVantageService,
    private aiCommittee: AICommitteeService,
    private paperTrading: PaperTradingService,
  ) {
    this.abacusApiKey = this.config.get<string>("ABACUSAI_API_KEY") ?? "";
  }

  /**
   * Main scanner - runs through universe and finds setups
   */
  async scanMarket(): Promise<ScannerResult[]> {
    if (this.scanLock) {
      throw new ConflictException("Scan already in progress");
    }

    this.scanLock = true;
    try {
      return await this.runScan();
    } finally {
      this.scanLock = false;
    }
  }

  private async runScan(): Promise<ScannerResult[]> {
    this.logger.log("Starting market scan...");

    const results: ScannerResult[] = [];

    // Get macro context first (affects all stocks)
    const macroData = await this.getMacroContext();

    // Scan each symbol in parallel (with rate limiting)
    const batchSize = 5;
    for (let i = 0; i < this.SCAN_UNIVERSE.length; i += batchSize) {
      const batch = this.SCAN_UNIVERSE.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map((symbol) => this.analyzeSymbol(symbol, macroData)),
      );

      results.push(...batchResults.filter((r) => r !== null));

      // Rate limiting: wait 1 second between batches
      if (i + batchSize < this.SCAN_UNIVERSE.length) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    // Sort by AI score descending
    results.sort((a, b) => b.aiScore - a.aiScore);

    this.logger.log(`Scan complete. Found ${results.length} setups.`);

    // Feed results into paper trading A/B engine
    if (results.length > 0) {
      try {
        await this.paperTrading.processScanResults(results);
      } catch (err) {
        this.logger.error(
          `Paper trading processing failed: ${(err as Error).message}`,
        );
      }
    }

    return results;
  }

  /**
   * Analyze a single symbol across all data sources
   */
  private async analyzeSymbol(
    symbol: string,
    macroData: any,
  ): Promise<ScannerResult | null> {
    try {
      // Fetch all data in parallel
      const [quote, rsi, macd, ivRank, optionsFlow, sentiment, news] =
        await Promise.all([
          this.fmp.getQuote(symbol),
          this.taapi.getRSI(symbol),
          this.taapi.getMACD(symbol),
          this.orats.getIVRank(symbol),
          this.unusualWhales.getOptionsFlow(symbol),
          this.stocktwits.getMessages(symbol),
          this.finnhub.getNews(symbol),
        ]);

      // Skip if insufficient data (need at least quote + one other signal)
      if (!quote) return null;
      const availableSignals = [
        rsi,
        macd,
        ivRank,
        optionsFlow,
        sentiment,
      ].filter((s) => s != null).length;
      if (availableSignals < 2) {
        this.logger.warn(
          `Insufficient data for ${symbol}: only ${availableSignals} signals available`,
        );
        return null;
      }

      // Calculate sentiment score
      const sentimentScore = this.stocktwits.calculateSentiment(
        sentiment ?? [],
      );

      // Detect setup signals
      const signals = {
        technical: {
          rsi,
          macd,
          price: quote.price,
          volume: quote.volume,
          avgVolume: quote.avgVolume,
        },
        options: {
          ivRank,
          flowStrength: optionsFlow?.length ?? 0,
        },
        sentiment: {
          score: sentimentScore,
          newsCount: news?.length ?? 0,
        },
        macro: macroData,
      };

      // LOCAL COMPOSITE SCORER — pre-filter before LLM committee
      // Gives base functionality even without LLM availability
      const { CompositeScorer } = await import(
        "../scoring/composite-scorer.service"
      );
      const scorer = new CompositeScorer();
      const composite = scorer.calculate({
        technical: { rsi },
        options: { ivRank },
        flow: { netBullishPremium: optionsFlow?.length ? optionsFlow.length * 10_000 : 0 },
        sentiment: { bullishRatio: sentimentScore > 0 ? 0.6 : sentimentScore < 0 ? 0.3 : 0.5 },
        macro: { vix: macroData?.vix },
      });

      // Pre-filter: only send to LLM committee if localScore >= 40
      if (composite.normalizedScore < 40) {
        this.logger.log(
          `${symbol} filtered by composite scorer: ${composite.normalizedScore}/100`,
        );
        return null;
      }

      // Use LLM to analyze and generate setup
      const setup = await this.generateSetupWithAI(symbol, quote, signals);

      if (!setup) return null;

      // Blend local + AI scores: finalScore = 0.35 * local + 0.65 * AI
      const blendedScore = scorer.blend(composite.normalizedScore, setup.aiScore);

      return {
        symbol,
        strategy: setup.strategy,
        strike: setup.strike,
        expiration: setup.expiration,
        aiScore: blendedScore,
        successRate: setup.successRate,
        reasoning: setup.reasoning,
        signals,
        localScore: composite.normalizedScore,
        compositeBreakdown: composite,
      };
    } catch (error) {
      this.logger.error(`Failed to analyze ${symbol}:`, error);
      return null;
    }
  }

  /**
   * Get macro economic context
   */
  private async getMacroContext(): Promise<any> {
    const results = await Promise.allSettled([
      this.fred.getFedFundsRate(),
      this.fred.getVIX(),
      this.fred.getTreasuryYield(),
    ]);

    const fedFunds =
      results[0].status === "fulfilled" ? results[0].value : null;
    const vix = results[1].status === "fulfilled" ? results[1].value : null;
    const treasuryYield =
      results[2].status === "fulfilled" ? results[2].value : null;

    return {
      fedFundsRate: fedFunds,
      vix,
      treasuryYield,
      marketRegime:
        vix && vix > 30
          ? "high_volatility"
          : vix && vix > 25
            ? "elevated_volatility"
            : "normal",
      // VIX > 30 gating: bias toward premium selling strategies
      strategyBias:
        vix && vix > 30
          ? "premium_selling" // Iron Condor, Short Strangle
          : vix && vix < 15
            ? "directional" // Long Call, Long Put
            : "balanced",
    };
  }

  /**
   * Use Multi-Model AI Committee to analyze signals and generate trade setup
   * Now using GPT-4o + Claude + Gemini for consensus-based decisions
   */
  private async generateSetupWithAI(
    symbol: string,
    quote: any,
    signals: any,
  ): Promise<any> {
    if (!this.abacusApiKey) {
      // Fallback to simple heuristics if no LLM available
      return this.generateSetupHeuristic(symbol, quote, signals);
    }

    try {
      // Prepare data for AI committee
      const dataSignals = {
        technical: signals.technical,
        options: signals.options,
        fundamentals: {
          price: quote.price,
          marketCap: quote.marketCap,
          earnings: quote.earningsDate,
        },
        sentiment: {
          news:
            signals.sentiment.score > 0
              ? "Positive"
              : signals.sentiment.score < 0
                ? "Negative"
                : "Neutral",
          social: signals.sentiment.social,
        },
        macro: signals.macro,
      };

      // Get multi-model consensus decision
      const decision = await this.aiCommittee.getCommitteeDecision(
        symbol,
        dataSignals,
      );

      // Map strategy abbreviations
      const strategyMap: Record<string, string> = {
        "Long Call": "LC",
        "Long Put": "LP",
        "Call Credit Spread": "CCS",
        "Put Credit Spread": "PCS",
        "Iron Condor": "IC",
        Straddle: "Straddle",
        Strangle: "Strangle",
      };

      const strategy =
        strategyMap[decision.consensusStrategy] || decision.consensusStrategy;

      // Calculate strike and expiration
      const strike = this.calculateStrike(quote.price, strategy);
      const expiration = this.calculateExpiration(14); // 2 weeks default

      const setup = {
        strategy,
        strike,
        expiration,
        aiScore: decision.aiScore,
        successRate: decision.successRate,
        reasoning: `**🤖 Multi-Model Consensus (${decision.agreement}% agreement)**\\n\\n${decision.reasoning}`,
        committeeVotes: decision.votes, // Store for analytics
        agreement: decision.agreement,
      };

      // Validate setup (more conservative with committee)
      if (!setup || setup.aiScore < 60 || setup.successRate < 65) {
        this.logger.log(
          `Committee rejected ${symbol}: AI Score ${setup?.aiScore ?? 0}/100`,
        );
        return null;
      }

      this.logger.log(
        `✅ Committee approved ${symbol}: ${strategy} (AI ${setup.aiScore}/100, ${setup.agreement}% agreement)`,
      );

      return setup;
    } catch (error) {
      this.logger.error(`AI Committee failed for ${symbol}:`, error);
      return this.generateSetupHeuristic(symbol, quote, signals);
    }
  }

  /**
   * Calculate optimal strike price based on strategy
   */
  private calculateStrike(currentPrice: number, strategy: string): number {
    const price = parseFloat(currentPrice?.toString() ?? "0");

    switch (strategy) {
      case "LC": // Long Call - slightly OTM
        return Math.round(price * 1.02);
      case "LP": // Long Put - slightly OTM
        return Math.round(price * 0.98);
      case "CCS": // Call Credit Spread - OTM
        return Math.round(price * 1.05);
      case "PCS": // Put Credit Spread - OTM
        return Math.round(price * 0.95);
      case "IC": // Iron Condor - centered on current price
        return Math.round(price);
      case "Straddle": // ATM
        return Math.round(price);
      case "Strangle": // Slightly OTM
        return Math.round(price);
      default:
        return Math.round(price);
    }
  }

  /**
   * Calculate expiration date N days out
   */
  private calculateExpiration(daysOut: number): string {
    const date = new Date();
    date.setDate(date.getDate() + daysOut);
    return date.toISOString().split("T")[0];
  }

  /**
   * Fallback heuristic-based setup generation (when LLM unavailable)
   */
  private generateSetupHeuristic(
    symbol: string,
    quote: any,
    signals: any,
  ): any {
    const rsi = signals.technical.rsi ?? 50;
    const ivRank = signals.options.ivRank ?? 50;
    const sentimentScore = signals.sentiment.score ?? 0;
    const vix = signals.macro.vix ?? 15;

    let strategy = "LC";
    let strike = Math.round(quote.price);
    let successRate = 65;
    let aiScore = 60;
    let reasoning = "Neutral setup";

    // Bullish setup: RSI < 40, positive sentiment, low VIX
    if (rsi < 40 && sentimentScore > 0.3 && vix < 20) {
      strategy = "LC";
      strike = Math.round(quote.price * 1.05); // 5% OTM call
      successRate = 72;
      aiScore = 75;
      reasoning = "Oversold with bullish sentiment, low volatility environment";
    }
    // Bearish setup: RSI > 60, negative sentiment
    else if (rsi > 60 && sentimentScore < -0.3) {
      strategy = "LP";
      strike = Math.round(quote.price * 0.95); // 5% OTM put
      successRate = 68;
      aiScore = 72;
      reasoning = "Overbought with bearish sentiment";
    }
    // High IV setup: sell premium
    else if (ivRank > 70) {
      strategy = "IC"; // Iron Condor
      strike = Math.round(quote.price);
      successRate = 70;
      aiScore = 68;
      reasoning = "High IV rank, sell premium strategy";
    }
    // No clear edge
    else {
      return null;
    }

    const expiration = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0]; // 3 weeks out

    return {
      strategy,
      strike,
      expiration,
      aiScore,
      successRate,
      reasoning,
    };
  }

  /**
   * Get recently saved high-confidence picks (AI score >= 80)
   */
  async getRecentHighConfidencePicks(): Promise<any[]> {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    return this.prisma.pick.findMany({
      where: {
        aiScore: {
          gte: 80,
        },
        createdAt: {
          gte: fiveMinutesAgo,
        },
      },
      orderBy: {
        aiScore: "desc",
      },
    });
  }

  /**
   * Save scanner results to database as picks
   */
  async savePicksToDatabase(results: ScannerResult[]): Promise<void> {
    this.logger.log(`Saving ${results.length} picks to database...`);

    // Deactivate old picks before saving new ones
    await this.prisma.pick.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });

    const picks = results.map((result) => {
      const currentPrice = result.signals.technical.price ?? 100;
      const strikePrice = result.strike;

      // Calculate reasonable entry/target/stop based on strategy
      let entryPrice = strikePrice * 0.1; // Default ~10% of strike
      let targetPrice = entryPrice * 1.5; // 50% profit target
      let stopLoss = entryPrice * 0.5; // 50% stop loss

      // Adjust based on strategy
      if (result.strategy === "LC" || result.strategy === "LP") {
        // Long options: use premium estimate
        entryPrice = strikePrice * 0.05; // ~5% of strike as premium
        targetPrice = entryPrice * 2; // 100% profit target
        stopLoss = entryPrice * 0.3; // 70% stop loss
      } else if (result.strategy === "CCS" || result.strategy === "PCS") {
        // Credit spreads: use width-based premium
        entryPrice = strikePrice * 0.02; // ~2% credit collected
        targetPrice = entryPrice * 0.5; // Close at 50% profit
        stopLoss = entryPrice * 2; // Stop if doubles (loss of 1x premium)
      }

      return {
        ticker: result.symbol,
        strategy: result.strategy,
        strikePrice: strikePrice,
        expiry: new Date(result.expiration),
        entryPrice: parseFloat(entryPrice.toFixed(2)),
        targetPrice: parseFloat(targetPrice.toFixed(2)),
        stopLoss: parseFloat(stopLoss.toFixed(2)),
        aiScore: result.aiScore,
        successRate: Math.round(result.successRate),
      };
    });

    await this.prisma.pick.createMany({
      data: picks,
      skipDuplicates: true,
    });

    this.logger.log("Picks saved successfully");
  }
}
