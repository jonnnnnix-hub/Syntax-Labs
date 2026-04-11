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
var AlphaVantageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlphaVantageService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let AlphaVantageService = AlphaVantageService_1 = class AlphaVantageService {
    config;
    logger = new common_1.Logger(AlphaVantageService_1.name);
    apiKey;
    baseUrl = 'https://www.alphavantage.co/query';
    constructor(config) {
        this.config = config;
        this.apiKey = this.config.get('ALPHA_VANTAGE_API_KEY') ?? '';
    }
    async getNewsSentiment(ticker, topics) {
        if (!this.apiKey) {
            this.logger.warn('ALPHA_VANTAGE_API_KEY not configured');
            return null;
        }
        try {
            const params = {
                function: 'NEWS_SENTIMENT',
                apikey: this.apiKey,
            };
            if (ticker)
                params.tickers = ticker;
            if (topics)
                params.topics = topics;
            const response = await axios_1.default.get(this.baseUrl, {
                params,
                timeout: 10000,
            });
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to fetch news sentiment:', error);
            return null;
        }
    }
    async getSMA(symbol, interval = 'daily', timePeriod = 20) {
        if (!this.apiKey)
            return null;
        try {
            const response = await axios_1.default.get(this.baseUrl, {
                params: {
                    function: 'SMA',
                    symbol,
                    interval,
                    time_period: timePeriod,
                    series_type: 'close',
                    apikey: this.apiKey,
                },
                timeout: 10000,
            });
            return response.data;
        }
        catch (error) {
            this.logger.error(`Failed to fetch SMA for ${symbol}:`, error);
            return null;
        }
    }
    async getTopGainersLosers() {
        if (!this.apiKey)
            return null;
        try {
            const response = await axios_1.default.get(this.baseUrl, {
                params: {
                    function: 'TOP_GAINERS_LOSERS',
                    apikey: this.apiKey,
                },
                timeout: 10000,
            });
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to fetch top gainers/losers:', error);
            return null;
        }
    }
};
exports.AlphaVantageService = AlphaVantageService;
exports.AlphaVantageService = AlphaVantageService = AlphaVantageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AlphaVantageService);
//# sourceMappingURL=alpha-vantage.service.js.map