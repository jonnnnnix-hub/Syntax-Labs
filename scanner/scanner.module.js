"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScannerModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const scanner_service_1 = require("./scanner.service");
const scanner_controller_1 = require("./scanner.controller");
const data_sources_module_1 = require("../data-sources/data-sources.module");
const prisma_module_1 = require("../prisma/prisma.module");
const push_notifications_module_1 = require("../push-notifications/push-notifications.module");
const ai_committee_module_1 = require("../ai-committee/ai-committee.module");
let ScannerModule = class ScannerModule {
};
exports.ScannerModule = ScannerModule;
exports.ScannerModule = ScannerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule,
            data_sources_module_1.DataSourcesModule,
            prisma_module_1.PrismaModule,
            push_notifications_module_1.PushNotificationsModule,
            ai_committee_module_1.AICommitteeModule,
        ],
        providers: [scanner_service_1.ScannerService],
        controllers: [scanner_controller_1.ScannerController],
        exports: [scanner_service_1.ScannerService],
    })
], ScannerModule);
//# sourceMappingURL=scanner.module.js.map