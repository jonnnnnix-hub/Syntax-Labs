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
var PushNotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PushNotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PushNotificationsService = PushNotificationsService_1 = class PushNotificationsService {
    prisma;
    logger = new common_1.Logger(PushNotificationsService_1.name);
    expo = null;
    constructor(prisma) {
        this.prisma = prisma;
        this.initExpo();
    }
    async initExpo() {
        const { Expo } = await import('expo-server-sdk');
        this.expo = new Expo();
    }
    async registerToken(userId, dto) {
        try {
            await this.prisma.pushtoken.upsert({
                where: {
                    userId_token: {
                        userId,
                        token: dto.token,
                    },
                },
                update: {
                    platform: dto.platform,
                },
                create: {
                    userId,
                    token: dto.token,
                    platform: dto.platform,
                },
            });
            this.logger.log(`Registered push token for user ${userId} on platform ${dto.platform}`);
            return { success: true };
        }
        catch (error) {
            this.logger.error(`Error registering push token: ${error.message}`);
            throw error;
        }
    }
    async unregisterToken(userId, token) {
        try {
            const pushToken = await this.prisma.pushtoken.findFirst({
                where: {
                    userId,
                    token,
                },
            });
            if (pushToken) {
                await this.prisma.pushtoken.delete({
                    where: { id: pushToken.id },
                });
                this.logger.log(`Unregistered push token for user ${userId}`);
            }
            else {
                this.logger.log(`Push token not found for user ${userId}`);
            }
            return { success: true };
        }
        catch (error) {
            this.logger.error(`Error unregistering push token: ${error.message}`);
            throw error;
        }
    }
    async sendHighConfidencePickNotifications(pickId) {
        try {
            const pick = await this.prisma.pick.findUnique({
                where: { id: pickId },
            });
            if (!pick) {
                this.logger.warn(`Pick ${pickId} not found for notification`);
                return;
            }
            if (pick.aiScore < 80) {
                this.logger.log(`Pick ${pickId} score ${pick.aiScore}% below notification threshold (80%)`);
                return;
            }
            const pushTokens = await this.prisma.pushtoken.findMany({
                include: {
                    user: true,
                },
            });
            if (!this.expo) {
                await this.initExpo();
            }
            const { Expo } = await import('expo-server-sdk');
            const validTokens = pushTokens.filter((pt) => Expo.isExpoPushToken(pt.token));
            if (validTokens.length === 0) {
                this.logger.log('No valid push tokens found');
                return;
            }
            const messages = validTokens.map((pt) => ({
                to: pt.token,
                sound: 'default',
                title: `🎯 High-Confidence Setup: ${pick.ticker}`,
                body: `${pick.strategy} | Score: ${pick.aiScore}% | Success Rate: ${pick.successRate}%`,
                data: {
                    pickId: pick.id,
                    ticker: pick.ticker,
                    strategy: pick.strategy,
                    aiScore: pick.aiScore,
                    successRate: pick.successRate,
                },
                priority: 'high',
            }));
            const chunks = this.expo.chunkPushNotifications(messages);
            const tickets = [];
            for (const chunk of chunks) {
                try {
                    const ticketChunk = await this.expo.sendPushNotificationsAsync(chunk);
                    tickets.push(...ticketChunk);
                }
                catch (error) {
                    this.logger.error(`Error sending notification chunk: ${error.message}`);
                }
            }
            this.logger.log(`Sent ${tickets.length} notifications for high-confidence pick ${pick.ticker} (${pick.aiScore}%)`);
            return { success: true, notificationsSent: tickets.length };
        }
        catch (error) {
            this.logger.error(`Error sending high-confidence pick notifications: ${error.message}`);
            throw error;
        }
    }
};
exports.PushNotificationsService = PushNotificationsService;
exports.PushNotificationsService = PushNotificationsService = PushNotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PushNotificationsService);
//# sourceMappingURL=push-notifications.service.js.map