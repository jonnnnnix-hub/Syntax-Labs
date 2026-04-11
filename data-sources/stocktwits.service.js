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
var StockTwitsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockTwitsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let StockTwitsService = StockTwitsService_1 = class StockTwitsService {
    config;
    logger = new common_1.Logger(StockTwitsService_1.name);
    accessToken;
    baseUrl = 'https://api.stocktwits.com/api/2';
    constructor(config) {
        this.config = config;
        this.accessToken = this.config.get('STOCKTWITS_ACCESS_TOKEN') ?? '';
    }
    async getMessages(symbol, limit = 30) {
        if (!this.accessToken) {
            this.logger.warn('STOCKTWITS_ACCESS_TOKEN not configured');
            return [];
        }
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/streams/symbol/${symbol}.json`, {
                params: {
                    access_token: this.accessToken,
                    limit,
                },
                timeout: 10000,
            });
            return response.data?.messages ?? [];
        }
        catch (error) {
            this.logger.error(`Failed to fetch StockTwits messages for ${symbol}:`, error);
            return [];
        }
    }
    async getTrending() {
        if (!this.accessToken)
            return [];
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/trending/symbols.json`, {
                params: {
                    access_token: this.accessToken,
                },
                timeout: 10000,
            });
            return response.data?.symbols ?? [];
        }
        catch (error) {
            this.logger.error('Failed to fetch trending symbols:', error);
            return [];
        }
    }
    calculateSentiment(messages) {
        if (!messages || messages.length === 0)
            return 0;
        let bullishCount = 0;
        let bearishCount = 0;
        messages.forEach((msg) => {
            if (msg.sentiment === 'bullish')
                bullishCount++;
            if (msg.sentiment === 'bearish')
                bearishCount++;
        });
        const total = bullishCount + bearishCount;
        if (total === 0)
            return 0;
        return (bullishCount - bearishCount) / total;
    }
};
exports.StockTwitsService = StockTwitsService;
exports.StockTwitsService = StockTwitsService = StockTwitsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], StockTwitsService);
//# sourceMappingURL=stocktwits.service.js.map