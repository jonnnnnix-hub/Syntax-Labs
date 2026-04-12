import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "../prisma/prisma.module";
import { DataSourcesModule } from "../data-sources/data-sources.module";
import { PaperTradingService } from "./paper-trading.service";
import { PaperTradingController } from "./paper-trading.controller";
import { AlpacaService } from "./alpaca.service";

@Module({
  imports: [ConfigModule, PrismaModule, DataSourcesModule],
  providers: [PaperTradingService, AlpacaService],
  controllers: [PaperTradingController],
  exports: [PaperTradingService],
})
export class PaperTradingModule {}
