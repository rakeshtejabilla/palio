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
let lastWarning = 0;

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
      // At most one warning every 5 minutes while Redis stays down
      if (Date.now() - lastWarning > 5 * 60 * 1000) {
        lastWarning = Date.now();
        logger.warn(`Redis unavailable, caching in memory only: ${err.message}`);
      }
      redisDown = true;
      setTimeout(() => (redisDown = false), 30000).unref();
    });
  }
  return client;
}

/**
 * The value for `key`, loaded with `load()` at most every `seconds`.
 * shared: skip this process's memory, so a forget() in any backend process
 * applies everywhere at once (for values that must change immediately).
 */
// Connect at start-up, so the first locks find Redis ready
if (redisConfig) setImmediate(() => redis());

export async function cached<T>(
  key: string,
  seconds: number,
  load: () => Promise<T>,
  opts: { shared?: boolean } = {},
): Promise<T> {
  const now = Date.now();
  const hit = opts.shared && redis() ? undefined : memory.get(key);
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

// ─── Shared between backend processes ─────────────────────────────────────────
// With several backend processes (BACKEND_WORKERS), anything that must happen
// once, or that every process must know, lives in Redis. Without Redis these
// fall back to this process only, which is right when only one process runs.

const localLocks = new Map<string, string>();

/**
 * Redis for shared state: waits up to 5 s for the connection (a process that
 * has just started is not connected yet), so it does not fall back to a lock
 * of its own while the other processes use Redis.
 */
async function sharedRedis(): Promise<Redis | null> {
  const r = redis();
  if (!r) return null;
  if (r.status === 'ready') return r;
  const ready = await new Promise<boolean>((resolve) => {
    const t = setTimeout(() => resolve(false), 5000);
    r.once('ready', () => {
      clearTimeout(t);
      resolve(true);
    });
  });
  return ready ? r : null;
}

/** Takes a named lock for up to `seconds`; returns a token, or null if taken */
export async function tryLock(name: string, seconds: number): Promise<string | null> {
  const token = `${process.pid}-${Date.now()}-${Math.random()}`;
  const r = await sharedRedis();
  if (r) {
    try {
      const ok = await r.set(`palio:lock:${name}`, token, 'EX', seconds, 'NX');
      return ok === 'OK' ? token : null;
    } catch {
      /* Redis problem: fall back to this process */
    }
  }
  if (localLocks.has(name)) return null;
  localLocks.set(name, token);
  setTimeout(() => localLocks.get(name) === token && localLocks.delete(name), seconds * 1000).unref();
  return token;
}

/** Releases a lock taken with tryLock (only if this caller still holds it) */
export async function unlock(name: string, token: string): Promise<void> {
  if (localLocks.get(name) === token) localLocks.delete(name);
  const r = await sharedRedis();
  if (!r) return;
  await r
    .eval(
      "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end",
      1,
      `palio:lock:${name}`,
      token,
    )
    .catch(() => undefined);
}

/** Whether any process holds the lock */
export async function isLocked(name: string): Promise<boolean> {
  if (localLocks.has(name)) return true;
  const r = await sharedRedis();
  if (!r) return false;
  try {
    return (await r.exists(`palio:lock:${name}`)) === 1;
  } catch {
    return false;
  }
}

const tokenKey = (token: string) =>
  `palio:logout:${require('crypto').createHash('sha256').update(token).digest('hex')}`;

/** Remembers a logged-out token in every process until it would expire anyway */
export async function markLoggedOut(token: string, expiresAtSeconds?: number): Promise<void> {
  const r = await sharedRedis();
  if (!r) return;
  const left = expiresAtSeconds ? expiresAtSeconds - Math.floor(Date.now() / 1000) : 7 * 24 * 3600;
  if (left > 0) await r.set(tokenKey(token), '1', 'EX', left).catch(() => undefined);
}

export async function isLoggedOut(token: string): Promise<boolean> {
  const r = await sharedRedis();
  if (!r) return false;
  try {
    return (await r.exists(tokenKey(token))) === 1;
  } catch {
    return false;
  }
}
