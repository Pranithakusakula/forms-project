import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export async function checkRateLimit(ip) {
  try {
    const key = `ratelimit:${ip}`;
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.expire(key, 60);
    }
    return count <= 10;
  } catch (err) {
    console.error("Rate limit check failed, allowing request:", err.message);
    return true;
  }
}

export default redis;