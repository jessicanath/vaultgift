// src/lib/redis.ts — Redis client (singleton via ioredis)

import Redis from "ioredis";

declare global {
  // eslint-disable-next-line no-var
  var _redis: Redis | undefined;
}

function createClient(): Redis {
  const client = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  });
  client.on("error", (err) => console.error("[redis] error", err));
  return client;
}

export const redis: Redis =
  process.env.NODE_ENV === "production"
    ? createClient()
    : (global._redis ??= createClient());
