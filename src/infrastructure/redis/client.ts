import Redis from "ioredis";
import { env } from "../../config/env";
import { logger } from "../../utils/logger";

export const redis = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 3,
  enableReadyCheck: true
});

redis.on("error", (err) => logger.error({ err }, "redis error"));

export async function ensureRedisConnected(): Promise<void> {
  if (redis.status === "end" || redis.status === "close") {
    await redis.connect();
  }
  if (redis.status === "wait") {
    await redis.connect();
  }
}

export async function disconnectRedis(): Promise<void> {
  redis.disconnect();
}
