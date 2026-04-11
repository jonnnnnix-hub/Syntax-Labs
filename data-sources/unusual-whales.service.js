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
var UnusualWhalesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnusualWhalesService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let UnusualWhalesService = UnusualWhalesService_1 = class UnusualWhalesService {
    config;
    logger = new common_1.Logger(UnusualWhalesService_1.name);
    apiKey;
    baseUrl = 'https://api.unusualwhales.com/api';
    constructor(config) {
        this.config = config;
        this.apiKey = this.config.get('UNUSUAL_WHALES_API_KEY') ?? '';
    }
    async getOptionsFlow(symbol) {
        if (!this.apiKey) {
            this.logger.warn('UNUSUAL_WHALES_API_KEY not configured');
            return [];
        }
        try {
            const params = {};
            if (symbol)
                params.symbol = symbol;
            const response = await axios_1.default.get(`${this.baseUrl}/options-flow`, {
                headers: {
                    Authorization: `Bearer ${this.apiKey}`,
                },
                params,
                timeout: 15000,
            });
            return response.data ?? [];
        }
        catch (error) {
            this.logger.error('Failed to fetch options flow:', error);
            return [];
        }
    }
    async getDarkPoolPrints(symbol) {
        if (!this.apiKey)
            return [];
        try {
            const params = {};
            if (symbol)
                params.symbol = symbol;
            const response = await axios_1.default.get(`${this.baseUrl}/darkpool`, {
                headers: {
                    Authorization: `Bearer ${this.apiKey}`,
                },
                params,
                timeout: 15000,
            });
            return response.data ?? [];
        }
        catch (error) {
            this.logger.error('Failed to fetch dark pool prints:', error);
            return [];
        }
    }
    async getInsiderTrades(symbol) {
        if (!this.apiKey)
            return [];
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/insider-trades/${symbol}`, {
                headers: {
                    Authorization: `Bearer ${this.apiKey}`,
                },
                timeout: 10000,
            });
            return response.data ?? [];
        }
        catch (error) {
            this.logger.error(`Failed to fetch insider trades for ${symbol}:`, error);
            return [];
        }
    }
};
exports.UnusualWhalesService = UnusualWhalesService;
exports.UnusualWhalesService = UnusualWhalesService = UnusualWhalesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UnusualWhalesService);
//# sourceMappingURL=unusual-whales.service.js.map