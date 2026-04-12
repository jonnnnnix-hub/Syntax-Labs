import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterTokenDto } from "./dto/register-token.dto";

@Injectable()
export class PushNotificationsService implements OnModuleInit {
  private readonly logger = new Logger(PushNotificationsService.name);
  private expo: any = null;
  private expoInitPromise: Promise<void>;

  constructor(private prisma: PrismaService) {
    this.expoInitPromise = this.initExpo();
  }

  async onModuleInit() {
    await this.expoInitPromise;
  }

  private async initExpo() {
    const { Expo } = await import("expo-server-sdk");
    this.expo = new Expo();
  }

  async registerToken(userId: string, dto: RegisterTokenDto) {
    try {
      // Upsert the push token (handles duplicates)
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

      this.logger.log(
        `Registered push token for user ${userId} on platform ${dto.platform}`,
      );

      return { success: true };
    } catch (error) {
      this.logger.error(`Error registering push token: ${error.message}`);
      throw error;
    }
  }

  async unregisterToken(userId: string, token: string) {
    try {
      // Find and delete the token if it exists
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
      } else {
        this.logger.log(`Push token not found for user ${userId}`);
      }

      return { success: true };
    } catch (error) {
      this.logger.error(`Error unregistering push token: ${error.message}`);
      throw error;
    }
  }

  /**
   * Send notifications for high-confidence AI picks (≥80% score)
   * This method should be called when new picks are generated
   */
  async sendHighConfidencePickNotifications(pickId: string) {
    try {
      // Get the pick details
      const pick = await this.prisma.pick.findUnique({
        where: { id: pickId },
      });

      if (!pick) {
        this.logger.warn(`Pick ${pickId} not found for notification`);
        return;
      }

      // Only send notifications for high-confidence picks (80%+)
      if (pick.aiScore < 80) {
        this.logger.log(
          `Pick ${pickId} score ${pick.aiScore}% below notification threshold (80%)`,
        );
        return;
      }

      // Get push tokens only for users who opted in
      const pushTokens = await this.prisma.pushtoken.findMany({
        where: {
          user: {
            preferences: {
              pushEnabled: true,
              newPicksNotify: true,
            },
          },
        },
        include: {
          user: {
            include: {
              preferences: true,
            },
          },
        },
      });

      // Filter out users who have disabled push notifications or new picks notifications
      const enabledTokens = pushTokens.filter((pt) => {
        const prefs = pt.user.preferences;
        if (!prefs) return true; // Default to sending if no preferences set
        return prefs.pushEnabled && prefs.newPicksNotify;
      });

      // Ensure expo is initialized
      await this.expoInitPromise;

      // Filter for valid Expo tokens
      const { Expo } = await import("expo-server-sdk");
      const validTokens = enabledTokens.filter((pt) =>
        Expo.isExpoPushToken(pt.token),
      );

      if (validTokens.length === 0) {
        this.logger.log("No valid push tokens found");
        return;
      }

      // Create notification messages
      const messages: any[] = validTokens.map((pt) => ({
        to: pt.token,
        sound: "default",
        title: `🎯 High-Confidence Setup: ${pick.ticker}`,
        body: `${pick.strategy} | Score: ${pick.aiScore}% | Success Rate: ${pick.successRate}%`,
        data: {
          pickId: pick.id,
          ticker: pick.ticker,
          strategy: pick.strategy,
          aiScore: pick.aiScore,
          successRate: pick.successRate,
        },
        priority: "high",
      }));

      // Send notifications in chunks
      const chunks = this.expo.chunkPushNotifications(messages);
      const tickets = [];

      for (const chunk of chunks) {
        try {
          const ticketChunk = await this.expo.sendPushNotificationsAsync(chunk);
          tickets.push(...ticketChunk);
        } catch (error) {
          this.logger.error(
            `Error sending notification chunk: ${error.message}`,
          );
        }
      }

      this.logger.log(
        `Sent ${tickets.length} notifications for high-confidence pick ${pick.ticker} (${pick.aiScore}%)`,
      );

      return { success: true, notificationsSent: tickets.length };
    } catch (error) {
      this.logger.error(
        `Error sending high-confidence pick notifications: ${error.message}`,
      );
      throw error;
    }
  }
}
