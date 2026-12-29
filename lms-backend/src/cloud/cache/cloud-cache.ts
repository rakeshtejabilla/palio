import { Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { redisConfig } from '../../config/redis.config';

/**
 * Short-lived cache for data that many students read and that rarely changes:
 * the curriculum, each school's allocations and each user's enrollments.
 *
 * Two levels:
 *  1. this process's memory, for up to 10 seconds (no network, no parsing);
 *  2. Redis, for the time given (shared if more backend processes run).
 *
 * A change made on the cloud shows within that time (at most a minute). If
 * Redis is down, values are read from the database as before; nothing fails.
 * Callers must not change the objects they get back: they are shared.
 */
const MEMORY_SECONDS = 10;
const PREFIX = 'palio:cache:';
const logger = new Logger('CloudCache');

const memory = new Map<string, { until: number; value: unknown }>();
const pending = new Map<string, Promise<unknown>>();
let client: Redis | null = null;
let redisDown = false;

function redis(): Redis | null {
  if (!redisConfig || redisDown) return null;
  if (!client) {
    client = new Redis({
      ...redisConfig,
      lazyConnect: false,
      enableOfflineQueue: false, // fail at once while not connected
      commandTimeout: 300,
      maxRetriesPerRequest: 1,
    });
    client.on('error', (err) => {
      if (!redisDown) logger.warn(`Redis unavailable, caching in memory only: ${err.message}`);
      redisDown = true;
      setTimeout(() => (redisDown = false), 30000).unref();
    });
  }
  return client;
}

export async function cached<T>(key: string, seconds: number, load: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = memory.get(key);
  if (hit && hit.until > now) return hit.value as T;

  // Many requests for the same key at once: load it only once
  const running = pending.get(key);
  if (running) return running as Promise<T>;

  const job = (async () => {
    const r = redis();
    if (r) {
      try {
        const raw = await r.get(PREFIX + key);
        if (raw != null) {
          const value = JSON.parse(raw) as T;
          remember(key, value, seconds);
          return value;
        }
      } catch {
        /* Redis problem: read from the database instead */
      }
    }
    const value = await load();
    remember(key, value, seconds);
    if (r) r.set(PREFIX + key, JSON.stringify(value), 'EX', seconds).catch(() => undefined);
    return value;
  })();
  pending.set(key, job);
  try {
    return await job;
  } finally {
    pending.delete(key);
  }
}

function remember(key: string, value: unknown, seconds: number) {
  memory.set(key, { until: Date.now() + Math.min(seconds, MEMORY_SECONDS) * 1000, value });
  if (memory.size > 5000) {
    const now = Date.now();
    for (const [k, v] of memory) if (v.until <= now) memory.delete(k);
    if (memory.size > 5000) memory.clear();
  }
}

/** Drops a value at once, here and in Redis (for changes that must show now) */
export async function forget(key: string): Promise<void> {
  memory.delete(key);
  const r = redis();
  if (r) await r.del(PREFIX + key).catch(() => undefined);
}
