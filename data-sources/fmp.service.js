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
var FmpService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FmpService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let FmpService = FmpService_1 = class FmpService {
    config;
    logger = new common_1.Logger(FmpService_1.name);
    apiKey;
    baseUrl = 'https://financialmodelingprep.com/api/v3';
    constructor(config) {
        this.config = config;
        this.apiKey = this.config.get('FMP_API_KEY') ?? '';
    }
    async getQuote(symbol) {
        if (!this.apiKey) {
            this.logger.warn('FMP_API_KEY not configured');
            return null;
        }
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/quote/${symbol}`, {
                params: { apikey: this.apiKey },
                timeout: 10000,
            });
            return response.data?.[0] ?? null;
        }
        catch (error) {
            this.logger.error(`Failed to fetch quote for ${symbol}:`, error);
            return null;
        }
    }
    async getEarningsCalendar(fromDate, toDate) {
        if (!this.apiKey)
            return [];
        try {
            const params = { apikey: this.apiKey };
            if (fromDate)
                params.from = fromDate;
            if (toDate)
                params.to = toDate;
            const response = await axios_1.default.get(`${this.baseUrl}/earning_calendar`, {
                params,
                timeout: 10000,
            });
            return response.data ?? [];
        }
        catch (error) {
            this.logger.error('Failed to fetch earnings calendar:', error);
            return [];
        }
    }
    async getProfile(symbol) {
        if (!this.apiKey)
            return null;
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/profile/${symbol}`, {
                params: { apikey: this.apiKey },
                timeout: 10000,
            });
            return response.data?.[0] ?? null;
        }
        catch (error) {
            this.logger.error(`Failed to fetch profile for ${symbol}:`, error);
            return null;
        }
    }
    async getAnalystRecommendations(symbol) {
        if (!this.apiKey)
            return [];
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/analyst-stock-recommendations/${symbol}`, {
                params: { apikey: this.apiKey },
                timeout: 10000,
            });
            return response.data ?? [];
        }
        catch (error) {
            this.logger.error(`Failed to fetch analyst recommendations for ${symbol}:`, error);
            return [];
        }
    }
};
exports.FmpService = FmpService;
exports.FmpService = FmpService = FmpService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], FmpService);
//# sourceMappingURL=fmp.service.js.map