import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  public isConnected = false;
  private connectPromise: Promise<boolean> | null = null;

  constructor() {
    super({
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });
  }

  async ensureConnected(): Promise<boolean> {
    if (this.isConnected) return true;
    if (this.connectPromise) return this.connectPromise;

    this.connectPromise = (async () => {
      try {
        await this.$connect();
        this.isConnected = true;
        this.logger.log('✅ Connected to PostgreSQL database via Prisma');
        return true;
      } catch (error: any) {
        this.isConnected = false;
        this.logger.warn(
          `⚠️ PostgreSQL database connection not established (${error.message || 'connection failed'}). Using resilient fallback state store for local development until live DATABASE_URL is configured.`
        );
        return false;
      }
    })();

    return this.connectPromise;
  }

  /**
   * Retries a Prisma operation once if Neon serverless closed an idle socket.
   */
  async withRetry<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (
        msg.includes('Closed') ||
        msg.includes('P1017') ||
        msg.includes('Server has closed the connection')
      ) {
        await this.$connect().catch(() => {});
        return await operation();
      }
      throw err;
    }
  }

  async onModuleInit() {
    await this.ensureConnected();
  }

  async onModuleDestroy() {
    if (this.isConnected) {
      await this.$disconnect();
    }
  }
}
