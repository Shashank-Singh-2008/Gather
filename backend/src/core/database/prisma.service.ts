import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  public isConnected = false;

  async onModuleInit() {
    try {
      await this.$connect();
      this.isConnected = true;
      this.logger.log('✅ PostgreSQL connection established via Prisma.');
    } catch (error: any) {
      this.isConnected = false;
      this.logger.warn(
        `⚠️ Could not connect to PostgreSQL at ${process.env.DATABASE_URL || 'default URL'}: ${error.message}. ` +
        `Ensure PostgreSQL is running locally or via 'docker compose up -d'. Application will operate with resilient fallbacks.`,
      );
    }
  }

  async onModuleDestroy() {
    if (this.isConnected) {
      await this.$disconnect();
    }
  }
}
