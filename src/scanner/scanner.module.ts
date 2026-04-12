import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ScannerService } from "./scanner.service";
import { ScannerController } from "./scanner.controller";
import { DataSourcesModule } from "../data-sources/data-sources.module";
import { PrismaModule } from "../prisma/prisma.module";
import { PushNotificationsModule } from "../push-notifications/push-notifications.module";
import { AICommitteeModule } from "../ai-committee/ai-committee.module";
import { PaperTradingModule } from "../paper-trading/paper-trading.module";

@Module({
  imports: [
    ConfigModule,
    DataSourcesModule,
    PrismaModule,
    PushNotificationsModule,
    AICommitteeModule,
    PaperTradingModule,
  ],
  providers: [ScannerService],
  controllers: [ScannerController],
  exports: [ScannerService],
})
export class ScannerModule {}
