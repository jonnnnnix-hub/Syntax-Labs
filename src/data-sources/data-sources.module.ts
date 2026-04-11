import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TaapiService } from './taapi.service';
import { FmpService } from './fmp.service';
import { OratsService } from './orats.service';
import { UnusualWhalesService } from './unusual-whales.service';
import { PolygonService } from './polygon.service';
import { FinnhubService } from './finnhub.service';
import { StockTwitsService } from './stocktwits.service';
import { FredService } from './fred.service';
import { AlphaVantageService } from './alpha-vantage.service';

@Module({
  imports: [ConfigModule],
  providers: [
    TaapiService,
    FmpService,
    OratsService,
    UnusualWhalesService,
    PolygonService,
    FinnhubService,
    StockTwitsService,
    FredService,
    AlphaVantageService,
  ],
  exports: [
    TaapiService,
    FmpService,
    OratsService,
    UnusualWhalesService,
    PolygonService,
    FinnhubService,
    StockTwitsService,
    FredService,
    AlphaVantageService,
  ],
})
export class DataSourcesModule {}
