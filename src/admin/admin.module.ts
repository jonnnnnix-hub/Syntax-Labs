import { Module } from "@nestjs/common";
import { AdminController } from "./admin.controller";
import { AnalyticsModule } from "../analytics/analytics.module";
import { PrismaModule } from "../prisma/prisma.module";

@Module({
  imports: [PrismaModule, AnalyticsModule],
  controllers: [AdminController],
})
export class AdminModule {}
