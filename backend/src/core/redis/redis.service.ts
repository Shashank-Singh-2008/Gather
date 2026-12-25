import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  public isRedisConnected = false;

  // In-memory fallback stores for local offline development
  private memoryStore = new Map<string, { value: string; expiresAt?: number }>();
  private memorySortedSets = new Map<string, Map<string, number>>();

  onModuleInit() {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    try {
      this.client = new Redis(redisUrl, {
        maxRetriesPerRequest: 1,
        retryStrategy: (times) => (times > 2 ? null : 1000),
        lazyConnect: true,
      });

      this.client.connect().then(() => {
        this.isRedisConnected = true;
        this.logger.log('✅ Connected to Redis cache & lock service.');
      }).catch((err) => {
        this.isRedisConnected = false;
        this.logger.warn(`⚠️ Redis not reachable at ${redisUrl}. Utilizing resilient in-memory lock & cache fallback.`);
      });
    } catch (err: any) {
      this.isRedisConnected = false;
      this.logger.warn(`⚠️ Redis initialization notice: ${err.message}. Using in-memory fallback.`);
    }
  }

  onModuleDestroy() {
    if (this.client && this.isRedisConnected) {
      this.client.disconnect();
    }
  }

  async get(key: string): Promise<string | null> {
    if (this.isRedisConnected && this.client) {
      return this.client.get(key);
    }
    const item = this.memoryStore.get(key);
    if (!item) return null;
    if (item.expiresAt && Date.now() > item.expiresAt) {
      this.memoryStore.delete(key);
      return null;
    }
    return item.value;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<'OK'> {
    if (this.isRedisConnected && this.client) {
      if (ttlSeconds) {
        return this.client.set(key, value, 'EX', ttlSeconds) as Promise<'OK'>;
      }
      return this.client.set(key, value) as Promise<'OK'>;
    }
    this.memoryStore.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined,
    });
    return 'OK';
  }

  async del(key: string): Promise<number> {
    if (this.isRedisConnected && this.client) {
      return this.client.del(key);
    }
    const deleted = this.memoryStore.delete(key);
    return deleted ? 1 : 0;
  }

  // Atomic lock acquisition with TTL
  async acquireLock(resource: string, ttlSeconds = 10): Promise<boolean> {
    const lockKey = `lock:${resource}`;
    if (this.isRedisConnected && this.client) {
      const res = await this.client.set(lockKey, 'locked', 'EX', ttlSeconds, 'NX');
      return res === 'OK';
    }
    const item = this.memoryStore.get(lockKey);
    if (item && (!item.expiresAt || Date.now() <= item.expiresAt)) {
      return false;
    }
    this.memoryStore.set(lockKey, {
      value: 'locked',
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
    return true;
  }

  async releaseLock(resource: string): Promise<void> {
    const lockKey = `lock:${resource}`;
    await this.del(lockKey);
  }

  // Sorted sets for Live Hackathon Leaderboard
  async zadd(key: string, score: number, member: string): Promise<number> {
    if (this.isRedisConnected && this.client) {
      return this.client.zadd(key, score, member);
    }
    if (!this.memorySortedSets.has(key)) {
      this.memorySortedSets.set(key, new Map());
    }
    const set = this.memorySortedSets.get(key)!;
    set.set(member, score);
    return 1;
  }

  async zrevrangeWithScores(key: string, start = 0, stop = -1): Promise<{ member: string; score: number }[]> {
    if (this.isRedisConnected && this.client) {
      const raw = await this.client.zrevrange(key, start, stop, 'WITHSCORES');
      const results: { member: string; score: number }[] = [];
      for (let i = 0; i < raw.length; i += 2) {
        results.push({ member: raw[i], score: parseFloat(raw[i + 1]) });
      }
      return results;
    }
    const set = this.memorySortedSets.get(key);
    if (!set) return [];
    const sorted = Array.from(set.entries())
      .map(([member, score]) => ({ member, score }))
      .sort((a, b) => b.score - a.score);
    const end = stop === -1 ? sorted.length : stop + 1;
    return sorted.slice(start, end);
  }
}
