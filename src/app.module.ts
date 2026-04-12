import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { PicksModule } from "./picks/picks.module";
import { WatchlistModule } from "./watchlist/watchlist.module";
import { PositionsModule } from "./positions/positions.module";
import { PreferencesModule } from "./preferences/preferences.module";
import { PerformanceModule } from "./performance/performance.module";
import { PushNotificationsModule } from "./push-notifications/push-notifications.module";
import { ScannerModule } from "./scanner/scanner.module";
import { DataSourcesModule } from "./data-sources/data-sources.module";
import { AnalyticsModule } from "./analytics/analytics.module";
import { AdminModule } from "./admin/admin.module";
import { AICommitteeModule } from "./ai-committee/ai-committee.module";
import { ScheduleModule } from "@nestjs/schedule";
import { PaperTradingModule } from "./paper-trading/paper-trading.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    PicksModule,
    WatchlistModule,
    PositionsModule,
    PreferencesModule,
    PerformanceModule,
    PushNotificationsModule,
    ScannerModule,
    DataSourcesModule,
    AnalyticsModule,
    AdminModule,
    AICommitteeModule,
    PaperTradingModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
