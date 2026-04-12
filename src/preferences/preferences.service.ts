import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { UpdatePreferencesDto } from "./dto/update-preferences.dto";

@Injectable()
export class PreferencesService {
  private readonly logger = new Logger(PreferencesService.name);

  constructor(private prisma: PrismaService) {}

  async getPreferences(userId: string) {
    try {
      let preferences = await this.prisma.userpreferences.findUnique({
        where: { userId },
      });

      // Create default preferences if they don't exist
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
    } catch (error) {
      this.logger.error(`Error getting preferences: ${error.message}`);
      throw error;
    }
  }

  async updatePreferences(userId: string, dto: UpdatePreferencesDto) {
    try {
      // Ensure preferences exist
      let preferences = await this.prisma.userpreferences.findUnique({
        where: { userId },
      });

      if (!preferences) {
        // Create if doesn't exist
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
      } else {
        // Update existing
        const updateData: any = {};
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
    } catch (error) {
      this.logger.error(`Error updating preferences: ${error.message}`);
      throw error;
    }
  }
}
