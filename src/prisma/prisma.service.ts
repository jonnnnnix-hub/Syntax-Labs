import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const url = process.env.DATABASE_URL ?? "";
    const separator = url.includes("?") ? "&" : "?";
    const pooledUrl = url.includes("connection_limit")
      ? url
      : `${url}${separator}connection_limit=10&pool_timeout=30`;

    super({
      datasources: {
        db: { url: pooledUrl },
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log("Database connection pool initialized");
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
