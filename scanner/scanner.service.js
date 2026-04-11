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
var ScannerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScannerService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../prisma/prisma.service");
const taapi_service_1 = require("../data-sources/taapi.service");
const fmp_service_1 = require("../data-sources/fmp.service");
const orats_service_1 = require("../data-sources/orats.service");
const unusual_whales_service_1 = require("../data-sources/unusual-whales.service");
const polygon_service_1 = require("../data-sources/polygon.service");
const finnhub_service_1 = require("../data-sources/finnhub.service");
const stocktwits_service_1 = require("../data-sources/stocktwits.service");
const fred_service_1 = require("../data-sources/fred.service");
const alpha_vantage_service_1 = require("../data-sources/alpha-vantage.service");
const ai_committee_service_1 = require("../ai-committee/ai-committee.service");
let ScannerService = ScannerService_1 = class ScannerService {
    prisma;
    config;
    taapi;
    fmp;
    orats;
    unusualWhales;
    polygon;
    finnhub;
    stocktwits;
    fred;
    alphaVantage;
    aiCommittee;
    logger = new common_1.Logger(ScannerService_1.name);
    abacusApiKey;
    SCAN_UNIVERSE = [
        'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'TSLA', 'META', 'NFLX', 'AMD', 'CRM',
        'BABA', 'DIS', 'PYPL', 'INTC', 'CSCO', 'ADBE', 'ORCL', 'QCOM', 'TXN', 'AVGO',
        'COST', 'PEP', 'CMCSA', 'TMUS', 'CHTR', 'SBUX', 'INTU', 'ISRG', 'GILD', 'AMGN',
        'MDLZ', 'VRTX', 'ADP', 'REGN', 'LRCX', 'KLAC', 'SNPS', 'CDNS', 'ASML', 'AMAT',
        'MU', 'MRVL', 'NXPI', 'MCHP', 'ADI', 'LULU', 'PANW', 'CRWD', 'ZS', 'DDOG',
        'SNOW', 'NET', 'TEAM', 'NOW', 'WDAY', 'ZM', 'DOCU', 'OKTA', 'SPLK', 'FTNT',
        'SPY', 'QQQ', 'IWM', 'DIA', 'EEM', 'TLT', 'GLD', 'SLV', 'USO', 'XLE',
    ];
    constructor(prisma, config, taapi, fmp, orats, unusualWhales, polygon, finnhub, stocktwits, fred, alphaVantage, aiCommittee) {
        this.prisma = prisma;
        this.config = config;
        this.taapi = taapi;
        this.fmp = fmp;
        this.orats = orats;
        this.unusualWhales = unusualWhales;
        this.polygon = polygon;
        this.finnhub = finnhub;
        this.stocktwits = stocktwits;
        this.fred = fred;
        this.alphaVantage = alphaVantage;
        this.aiCommittee = aiCommittee;
        this.abacusApiKey = this.config.get('ABACUSAI_API_KEY') ?? '';
    }
    async scanMarket() {
        this.logger.log('Starting market scan...');
        const results = [];
        const macroData = await this.getMacroContext();
        const batchSize = 5;
        for (let i = 0; i < this.SCAN_UNIVERSE.length; i += batchSize) {
            const batch = this.SCAN_UNIVERSE.slice(i, i + batchSize);
            const batchResults = await Promise.all(batch.map((symbol) => this.analyzeSymbol(symbol, macroData)));
            results.push(...batchResults.filter((r) => r !== null));
            if (i + batchSize < this.SCAN_UNIVERSE.length) {
                await new Promise((resolve) => setTimeout(resolve, 1000));
            }
        }
        results.sort((a, b) => b.aiScore - a.aiScore);
        this.logger.log(`Scan complete. Found ${results.length} setups.`);
        return results;
    }
    async analyzeSymbol(symbol, macroData) {
        try {
            const [quote, rsi, macd, ivRank, optionsFlow, sentiment, news] = await Promise.all([
                this.fmp.getQuote(symbol),
                this.taapi.getRSI(symbol),
                this.taapi.getMACD(symbol),
                this.orats.getIVRank(symbol),
                this.unusualWhales.getOptionsFlow(symbol),
                this.stocktwits.getMessages(symbol),
                this.finnhub.getNews(symbol),
            ]);
            if (!quote)
                return null;
            const sentimentScore = this.stocktwits.calculateSentiment(sentiment ?? []);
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
            const setup = await this.generateSetupWithAI(symbol, quote, signals);
            if (!setup)
                return null;
            return {
                symbol,
                strategy: setup.strategy,
                strike: setup.strike,
                expiration: setup.expiration,
                aiScore: setup.aiScore,
                successRate: setup.successRate,
                reasoning: setup.reasoning,
                signals,
            };
        }
        catch (error) {
            this.logger.error(`Failed to analyze ${symbol}:`, error);
            return null;
        }
    }
    async getMacroContext() {
        const [fedFunds, vix, treasuryYield] = await Promise.all([
            this.fred.getFedFundsRate(),
            this.fred.getVIX(),
            this.fred.getTreasuryYield(),
        ]);
        return {
            fedFundsRate: fedFunds,
            vix,
            treasuryYield,
            marketRegime: vix && vix > 25 ? 'high_volatility' : 'normal',
        };
    }
    async generateSetupWithAI(symbol, quote, signals) {
        if (!this.abacusApiKey) {
            return this.generateSetupHeuristic(symbol, quote, signals);
        }
        try {
            const dataSignals = {
                technical: signals.technical,
                options: signals.options,
                fundamentals: {
                    price: quote.price,
                    marketCap: quote.marketCap,
                    earnings: quote.earningsDate,
                },
                sentiment: {
                    news: signals.sentiment.score > 0 ? 'Positive' : signals.sentiment.score < 0 ? 'Negative' : 'Neutral',
                    social: signals.sentiment.social,
                },
                macro: signals.macro,
            };
            const decision = await this.aiCommittee.getCommitteeDecision(symbol, dataSignals);
            const strategyMap = {
                'Long Call': 'LC',
                'Long Put': 'LP',
                'Call Credit Spread': 'CCS',
                'Put Credit Spread': 'PCS',
                'Iron Condor': 'IC',
                'Straddle': 'Straddle',
                'Strangle': 'Strangle',
            };
            const strategy = strategyMap[decision.consensusStrategy] || decision.consensusStrategy;
            const strike = this.calculateStrike(quote.price, strategy);
            const expiration = this.calculateExpiration(14);
            const setup = {
                strategy,
                strike,
                expiration,
                aiScore: decision.aiScore,
                successRate: decision.successRate,
                reasoning: `**🤖 Multi-Model Consensus (${decision.agreement}% agreement)**\\n\\n${decision.reasoning}`,
                committeeVotes: decision.votes,
                agreement: decision.agreement,
            };
            if (!setup || setup.aiScore < 60 || setup.successRate < 65) {
                this.logger.log(`Committee rejected ${symbol}: AI Score ${setup?.aiScore ?? 0}/100`);
                return null;
            }
            this.logger.log(`✅ Committee approved ${symbol}: ${strategy} (AI ${setup.aiScore}/100, ${setup.agreement}% agreement)`);
            return setup;
        }
        catch (error) {
            this.logger.error(`AI Committee failed for ${symbol}:`, error);
            return this.generateSetupHeuristic(symbol, quote, signals);
        }
    }
    calculateStrike(currentPrice, strategy) {
        const price = parseFloat(currentPrice?.toString() ?? '0');
        switch (strategy) {
            case 'LC':
                return Math.round(price * 1.02);
            case 'LP':
                return Math.round(price * 0.98);
            case 'CCS':
                return Math.round(price * 1.05);
            case 'PCS':
                return Math.round(price * 0.95);
            case 'IC':
                return Math.round(price);
            case 'Straddle':
                return Math.round(price);
            case 'Strangle':
                return Math.round(price);
            default:
                return Math.round(price);
        }
    }
    calculateExpiration(daysOut) {
        const date = new Date();
        date.setDate(date.getDate() + daysOut);
        return date.toISOString().split('T')[0];
    }
    generateSetupHeuristic(symbol, quote, signals) {
        const rsi = signals.technical.rsi ?? 50;
        const ivRank = signals.options.ivRank ?? 50;
        const sentimentScore = signals.sentiment.score ?? 0;
        const vix = signals.macro.vix ?? 15;
        let strategy = 'LC';
        let strike = Math.round(quote.price);
        let successRate = 65;
        let aiScore = 60;
        let reasoning = 'Neutral setup';
        if (rsi < 40 && sentimentScore > 0.3 && vix < 20) {
            strategy = 'LC';
            strike = Math.round(quote.price * 1.05);
            successRate = 72;
            aiScore = 75;
            reasoning = 'Oversold with bullish sentiment, low volatility environment';
        }
        else if (rsi > 60 && sentimentScore < -0.3) {
            strategy = 'LP';
            strike = Math.round(quote.price * 0.95);
            successRate = 68;
            aiScore = 72;
            reasoning = 'Overbought with bearish sentiment';
        }
        else if (ivRank > 70) {
            strategy = 'IC';
            strike = Math.round(quote.price);
            successRate = 70;
            aiScore = 68;
            reasoning = 'High IV rank, sell premium strategy';
        }
        else {
            return null;
        }
        const expiration = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        return {
            strategy,
            strike,
            expiration,
            aiScore,
            successRate,
            reasoning,
        };
    }
    async getRecentHighConfidencePicks() {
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
                aiScore: 'desc',
            },
        });
    }
    async savePicksToDatabase(results) {
        this.logger.log(`Saving ${results.length} picks to database...`);
        const picks = results.map((result) => {
            const currentPrice = result.signals.technical.price ?? 100;
            const strikePrice = result.strike;
            let entryPrice = strikePrice * 0.1;
            let targetPrice = entryPrice * 1.5;
            let stopLoss = entryPrice * 0.5;
            if (result.strategy === 'LC' || result.strategy === 'LP') {
                entryPrice = strikePrice * 0.05;
                targetPrice = entryPrice * 2;
                stopLoss = entryPrice * 0.3;
            }
            else if (result.strategy === 'CCS' || result.strategy === 'PCS') {
                entryPrice = strikePrice * 0.02;
                targetPrice = entryPrice * 0.5;
                stopLoss = entryPrice * 2;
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
        this.logger.log('Picks saved successfully');
    }
};
exports.ScannerService = ScannerService;
exports.ScannerService = ScannerService = ScannerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService,
        taapi_service_1.TaapiService,
        fmp_service_1.FmpService,
        orats_service_1.OratsService,
        unusual_whales_service_1.UnusualWhalesService,
        polygon_service_1.PolygonService,
        finnhub_service_1.FinnhubService,
        stocktwits_service_1.StockTwitsService,
        fred_service_1.FredService,
        alpha_vantage_service_1.AlphaVantageService,
        ai_committee_service_1.AICommitteeService])
], ScannerService);
//# sourceMappingURL=scanner.service.js.map