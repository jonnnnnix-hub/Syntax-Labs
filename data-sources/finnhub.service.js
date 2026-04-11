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
var FinnhubService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinnhubService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let FinnhubService = FinnhubService_1 = class FinnhubService {
    config;
    logger = new common_1.Logger(FinnhubService_1.name);
    apiKey;
    baseUrl = 'https://finnhub.io/api/v1';
    constructor(config) {
        this.config = config;
        this.apiKey = this.config.get('FINNHUB_API_KEY') ?? '';
    }
    async getNews(symbol, fromDate, toDate) {
        if (!this.apiKey) {
            this.logger.warn('FINNHUB_API_KEY not configured');
            return [];
        }
        try {
            const from = fromDate ?? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
            const to = toDate ?? new Date().toISOString().split('T')[0];
            const response = await axios_1.default.get(`${this.baseUrl}/company-news`, {
                params: {
                    token: this.apiKey,
                    symbol,
                    from,
                    to,
                },
                timeout: 10000,
            });
            return response.data ?? [];
        }
        catch (error) {
            this.logger.error(`Failed to fetch news for ${symbol}:`, error);
            return [];
        }
    }
    async getMarketNews(category = 'general') {
        if (!this.apiKey)
            return [];
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/news`, {
                params: {
                    token: this.apiKey,
                    category,
                },
                timeout: 10000,
            });
            return response.data ?? [];
        }
        catch (error) {
            this.logger.error('Failed to fetch market news:', error);
            return [];
        }
    }
    async getSentiment(symbol) {
        if (!this.apiKey)
            return null;
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/news-sentiment`, {
                params: {
                    token: this.apiKey,
                    symbol,
                },
                timeout: 10000,
            });
            return response.data ?? null;
        }
        catch (error) {
            this.logger.error(`Failed to fetch sentiment for ${symbol}:`, error);
            return null;
        }
    }
    async getEarnings(symbol) {
        if (!this.apiKey)
            return [];
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/stock/earnings`, {
                params: {
                    token: this.apiKey,
                    symbol,
                },
                timeout: 10000,
            });
            return response.data ?? [];
        }
        catch (error) {
            this.logger.error(`Failed to fetch earnings for ${symbol}:`, error);
            return [];
        }
    }
};
exports.FinnhubService = FinnhubService;
exports.FinnhubService = FinnhubService = FinnhubService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], FinnhubService);
//# sourceMappingURL=finnhub.service.js.map