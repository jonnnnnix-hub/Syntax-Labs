"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DataSourcesModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const taapi_service_1 = require("./taapi.service");
const fmp_service_1 = require("./fmp.service");
const orats_service_1 = require("./orats.service");
const unusual_whales_service_1 = require("./unusual-whales.service");
const polygon_service_1 = require("./polygon.service");
const finnhub_service_1 = require("./finnhub.service");
const stocktwits_service_1 = require("./stocktwits.service");
const fred_service_1 = require("./fred.service");
const alpha_vantage_service_1 = require("./alpha-vantage.service");
let DataSourcesModule = class DataSourcesModule {
};
exports.DataSourcesModule = DataSourcesModule;
exports.DataSourcesModule = DataSourcesModule = __decorate([
    (0, common_1.Module)({
        imports: [config_1.ConfigModule],
        providers: [
            taapi_service_1.TaapiService,
            fmp_service_1.FmpService,
            orats_service_1.OratsService,
            unusual_whales_service_1.UnusualWhalesService,
            polygon_service_1.PolygonService,
            finnhub_service_1.FinnhubService,
            stocktwits_service_1.StockTwitsService,
            fred_service_1.FredService,
            alpha_vantage_service_1.AlphaVantageService,
        ],
        exports: [
            taapi_service_1.TaapiService,
            fmp_service_1.FmpService,
            orats_service_1.OratsService,
            unusual_whales_service_1.UnusualWhalesService,
            polygon_service_1.PolygonService,
            finnhub_service_1.FinnhubService,
            stocktwits_service_1.StockTwitsService,
            fred_service_1.FredService,
            alpha_vantage_service_1.AlphaVantageService,
        ],
    })
], DataSourcesModule);
//# sourceMappingURL=data-sources.module.js.map