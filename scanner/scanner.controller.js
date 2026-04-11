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
var ScannerController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScannerController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const scanner_service_1 = require("./scanner.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const push_notifications_service_1 = require("../push-notifications/push-notifications.service");
let ScannerController = ScannerController_1 = class ScannerController {
    scannerService;
    pushNotificationsService;
    logger = new common_1.Logger(ScannerController_1.name);
    constructor(scannerService, pushNotificationsService) {
        this.scannerService = scannerService;
        this.pushNotificationsService = pushNotificationsService;
    }
    async runScan() {
        this.logger.log('Manual scan triggered');
        const results = await this.scannerService.scanMarket();
        await this.scannerService.savePicksToDatabase(results);
        const highConfidencePicks = await this.scannerService.getRecentHighConfidencePicks();
        if (highConfidencePicks.length > 0) {
            this.logger.log(`Sending push notifications for ${highConfidencePicks.length} high-confidence picks`);
            for (const pick of highConfidencePicks) {
                try {
                    await this.pushNotificationsService.sendHighConfidencePickNotifications(pick.id);
                }
                catch (error) {
                    this.logger.error(`Failed to send notification for pick ${pick.id}:`, error);
                }
            }
        }
        return {
            success: true,
            totalScanned: 70,
            setupsFound: results.length,
            highConfidence: highConfidencePicks.length,
            picks: results.slice(0, 10),
        };
    }
    async getStatus() {
        return {
            status: 'ready',
            scanUniverse: 70,
            dataSources: {
                taapi: '✓',
                fmp: '✓',
                orats: '✓',
                unusualWhales: '✓',
                polygon: '✓',
                finnhub: '✓',
                stocktwits: '✓',
                fred: '✓ (FREE)',
                alphaVantage: '✓ (FREE)',
            },
            aiModel: 'Abacus AI GPT-4o',
            minSuccessRate: 65,
            pushNotificationThreshold: 80,
        };
    }
};
exports.ScannerController = ScannerController;
__decorate([
    (0, common_1.Post)('run'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Run market scanner',
        description: 'Scans the market for high-probability options setups and saves them as picks',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ScannerController.prototype, "runScan", null);
__decorate([
    (0, common_1.Get)('status'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get scanner status' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ScannerController.prototype, "getStatus", null);
exports.ScannerController = ScannerController = ScannerController_1 = __decorate([
    (0, swagger_1.ApiTags)('Scanner'),
    (0, common_1.Controller)('scanner'),
    __metadata("design:paramtypes", [scanner_service_1.ScannerService,
        push_notifications_service_1.PushNotificationsService])
], ScannerController);
//# sourceMappingURL=scanner.controller.js.map