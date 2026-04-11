import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { PicksModule } from './picks/picks.module';
import { WatchlistModule } from './watchlist/watchlist.module';
import { PositionsModule } from './positions/positions.module';
import { PreferencesModule } from './preferences/preferences.module';
import { PerformanceModule } from './performance/performance.module';
import { PushNotificationsModule } from './push-notifications/push-notifications.module';
import { ScannerModule } from './scanner/scanner.module';
import { DataSourcesModule } from './data-sources/data-sources.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AdminModule } from './admin/admin.module';
import { AICommitteeModule } from './ai-committee/ai-committee.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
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
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
