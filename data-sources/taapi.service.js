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
var TaapiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaapiService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let TaapiService = TaapiService_1 = class TaapiService {
    config;
    logger = new common_1.Logger(TaapiService_1.name);
    apiKey;
    baseUrl = 'https://api.taapi.io';
    constructor(config) {
        this.config = config;
        this.apiKey = this.config.get('TAAPI_API_KEY') ?? '';
    }
    async getRSI(symbol, interval = '1h') {
        if (!this.apiKey) {
            this.logger.warn('TAAPI_API_KEY not configured');
            return null;
        }
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/rsi`, {
                params: {
                    secret: this.apiKey,
                    exchange: 'binance',
                    symbol: `${symbol}/USD`,
                    interval,
                },
                timeout: 10000,
            });
            return response.data?.value ?? null;
        }
        catch (error) {
            this.logger.error(`Failed to fetch RSI for ${symbol}:`, error);
            return null;
        }
    }
    async getMACD(symbol, interval = '1h') {
        if (!this.apiKey)
            return null;
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/macd`, {
                params: {
                    secret: this.apiKey,
                    exchange: 'binance',
                    symbol: `${symbol}/USD`,
                    interval,
                },
                timeout: 10000,
            });
            return {
                macd: response.data?.valueMACD ?? 0,
                signal: response.data?.valueMACDSignal ?? 0,
                histogram: response.data?.valueMACDHist ?? 0,
            };
        }
        catch (error) {
            this.logger.error(`Failed to fetch MACD for ${symbol}:`, error);
            return null;
        }
    }
    async getBollingerBands(symbol, interval = '1h') {
        if (!this.apiKey)
            return null;
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/bbands`, {
                params: {
                    secret: this.apiKey,
                    exchange: 'binance',
                    symbol: `${symbol}/USD`,
                    interval,
                },
                timeout: 10000,
            });
            return {
                upper: response.data?.valueUpperBand ?? 0,
                middle: response.data?.valueMiddleBand ?? 0,
                lower: response.data?.valueLowerBand ?? 0,
            };
        }
        catch (error) {
            this.logger.error(`Failed to fetch Bollinger Bands for ${symbol}:`, error);
            return null;
        }
    }
    async getEMA(symbol, period = 20, interval = '1h') {
        if (!this.apiKey)
            return null;
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/ema`, {
                params: {
                    secret: this.apiKey,
                    exchange: 'binance',
                    symbol: `${symbol}/USD`,
                    interval,
                    period,
                },
                timeout: 10000,
            });
            return response.data?.value ?? null;
        }
        catch (error) {
            this.logger.error(`Failed to fetch EMA for ${symbol}:`, error);
            return null;
        }
    }
};
exports.TaapiService = TaapiService;
exports.TaapiService = TaapiService = TaapiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], TaapiService);
//# sourceMappingURL=taapi.service.js.map