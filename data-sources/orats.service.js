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
var OratsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OratsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let OratsService = OratsService_1 = class OratsService {
    config;
    logger = new common_1.Logger(OratsService_1.name);
    apiKey;
    baseUrl = 'https://api.orats.io/datav2';
    constructor(config) {
        this.config = config;
        this.apiKey = this.config.get('ORATS_API_KEY') ?? '';
    }
    async getStrikes(symbol) {
        if (!this.apiKey) {
            this.logger.warn('ORATS_API_KEY not configured');
            return [];
        }
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/strikes`, {
                params: {
                    token: this.apiKey,
                    ticker: symbol,
                },
                timeout: 15000,
            });
            return response.data?.data ?? [];
        }
        catch (error) {
            this.logger.error(`Failed to fetch strikes for ${symbol}:`, error);
            return [];
        }
    }
    async getIVRank(symbol) {
        if (!this.apiKey)
            return null;
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/hist/ivrank`, {
                params: {
                    token: this.apiKey,
                    ticker: symbol,
                },
                timeout: 10000,
            });
            const latest = response.data?.data?.[0];
            return latest?.ivRank ?? null;
        }
        catch (error) {
            this.logger.error(`Failed to fetch IV rank for ${symbol}:`, error);
            return null;
        }
    }
    async getVolatility(symbol) {
        if (!this.apiKey)
            return null;
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/hist/volatility`, {
                params: {
                    token: this.apiKey,
                    ticker: symbol,
                },
                timeout: 10000,
            });
            return response.data?.data?.[0] ?? null;
        }
        catch (error) {
            this.logger.error(`Failed to fetch volatility for ${symbol}:`, error);
            return null;
        }
    }
};
exports.OratsService = OratsService;
exports.OratsService = OratsService = OratsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], OratsService);
//# sourceMappingURL=orats.service.js.map