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
var FredService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FredService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let FredService = FredService_1 = class FredService {
    config;
    logger = new common_1.Logger(FredService_1.name);
    apiKey;
    baseUrl = 'https://api.stlouisfed.org/fred';
    constructor(config) {
        this.config = config;
        this.apiKey = this.config.get('FRED_API_KEY') ?? '';
    }
    async getSeries(seriesId) {
        if (!this.apiKey) {
            this.logger.warn('FRED_API_KEY not configured');
            return null;
        }
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/series/observations`, {
                params: {
                    api_key: this.apiKey,
                    series_id: seriesId,
                    file_type: 'json',
                    sort_order: 'desc',
                    limit: 1,
                },
                timeout: 10000,
            });
            const latest = response.data?.observations?.[0];
            return latest?.value ? parseFloat(latest.value) : null;
        }
        catch (error) {
            this.logger.error(`Failed to fetch FRED series ${seriesId}:`, error);
            return null;
        }
    }
    async getFedFundsRate() {
        return this.getSeries('DFF');
    }
    async getCPI() {
        return this.getSeries('CPIAUCSL');
    }
    async getUnemploymentRate() {
        return this.getSeries('UNRATE');
    }
    async getGDPGrowth() {
        return this.getSeries('A191RL1Q225SBEA');
    }
    async getVIX() {
        return this.getSeries('VIXCLS');
    }
    async getTreasuryYield() {
        return this.getSeries('DGS10');
    }
};
exports.FredService = FredService;
exports.FredService = FredService = FredService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], FredService);
//# sourceMappingURL=fred.service.js.map