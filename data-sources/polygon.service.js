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
var PolygonService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PolygonService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let PolygonService = PolygonService_1 = class PolygonService {
    config;
    logger = new common_1.Logger(PolygonService_1.name);
    apiKey;
    baseUrl = 'https://api.polygon.io';
    constructor(config) {
        this.config = config;
        this.apiKey = this.config.get('POLYGON_API_KEY') ?? '';
    }
    async getQuote(symbol) {
        if (!this.apiKey) {
            this.logger.warn('POLYGON_API_KEY not configured');
            return null;
        }
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/v2/last/trade/${symbol}`, {
                params: { apiKey: this.apiKey },
                timeout: 10000,
            });
            return response.data?.results ?? null;
        }
        catch (error) {
            this.logger.error(`Failed to fetch quote for ${symbol}:`, error);
            return null;
        }
    }
    async getOptionsChain(symbol, expirationDate) {
        if (!this.apiKey)
            return [];
        try {
            const params = {
                apiKey: this.apiKey,
                'underlying_asset': symbol,
            };
            if (expirationDate) {
                params.expiration_date = expirationDate;
            }
            const response = await axios_1.default.get(`${this.baseUrl}/v3/snapshot/options/${symbol}`, {
                params,
                timeout: 15000,
            });
            return response.data?.results ?? [];
        }
        catch (error) {
            this.logger.error(`Failed to fetch options chain for ${symbol}:`, error);
            return [];
        }
    }
    async getHistoricalBars(symbol, from, to, timespan = 'day') {
        if (!this.apiKey)
            return [];
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/v2/aggs/ticker/${symbol}/range/1/${timespan}/${from}/${to}`, {
                params: { apiKey: this.apiKey },
                timeout: 15000,
            });
            return response.data?.results ?? [];
        }
        catch (error) {
            this.logger.error(`Failed to fetch historical bars for ${symbol}:`, error);
            return [];
        }
    }
};
exports.PolygonService = PolygonService;
exports.PolygonService = PolygonService = PolygonService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], PolygonService);
//# sourceMappingURL=polygon.service.js.map