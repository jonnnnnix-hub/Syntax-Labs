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
var PreferencesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PreferencesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PreferencesService = PreferencesService_1 = class PreferencesService {
    prisma;
    logger = new common_1.Logger(PreferencesService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getPreferences(userId) {
        try {
            let preferences = await this.prisma.userpreferences.findUnique({
                where: { userId },
            });
            if (!preferences) {
                preferences = await this.prisma.userpreferences.create({
                    data: {
                        userId,
                        successRateThreshold: 65,
                        pushEnabled: true,
                        newPicksNotify: true,
                        portfolioAlertsNotify: true,
                    },
                });
                this.logger.log(`Created default preferences for user ${userId}`);
            }
            return {
                id: preferences.id,
                userId: preferences.userId,
                defaultBroker: preferences.defaultBroker,
                successRateThreshold: preferences.successRateThreshold,
                pushEnabled: preferences.pushEnabled,
                newPicksNotify: preferences.newPicksNotify,
                portfolioAlertsNotify: preferences.portfolioAlertsNotify,
            };
        }
        catch (error) {
            this.logger.error(`Error getting preferences: ${error.message}`);
            throw error;
        }
    }
    async updatePreferences(userId, dto) {
        try {
            let preferences = await this.prisma.userpreferences.findUnique({
                where: { userId },
            });
            if (!preferences) {
                preferences = await this.prisma.userpreferences.create({
                    data: {
                        userId,
                        successRateThreshold: dto.successRateThreshold ?? 65,
                        pushEnabled: dto.pushEnabled ?? true,
                        newPicksNotify: dto.newPicksNotify ?? true,
                        portfolioAlertsNotify: dto.portfolioAlertsNotify ?? true,
                        defaultBroker: dto.defaultBroker || null,
                    },
                });
            }
            else {
                const updateData = {};
                if (dto.defaultBroker !== undefined)
                    updateData.defaultBroker = dto.defaultBroker;
                if (dto.successRateThreshold !== undefined)
                    updateData.successRateThreshold = dto.successRateThreshold;
                if (dto.pushEnabled !== undefined)
                    updateData.pushEnabled = dto.pushEnabled;
                if (dto.newPicksNotify !== undefined)
                    updateData.newPicksNotify = dto.newPicksNotify;
                if (dto.portfolioAlertsNotify !== undefined)
                    updateData.portfolioAlertsNotify = dto.portfolioAlertsNotify;
                preferences = await this.prisma.userpreferences.update({
                    where: { userId },
                    data: updateData,
                });
            }
            this.logger.log(`User ${userId} updated preferences`);
            return {
                id: preferences.id,
                userId: preferences.userId,
                defaultBroker: preferences.defaultBroker,
                successRateThreshold: preferences.successRateThreshold,
                pushEnabled: preferences.pushEnabled,
                newPicksNotify: preferences.newPicksNotify,
                portfolioAlertsNotify: preferences.portfolioAlertsNotify,
            };
        }
        catch (error) {
            this.logger.error(`Error updating preferences: ${error.message}`);
            throw error;
        }
    }
};
exports.PreferencesService = PreferencesService;
exports.PreferencesService = PreferencesService = PreferencesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PreferencesService);
//# sourceMappingURL=preferences.service.js.map