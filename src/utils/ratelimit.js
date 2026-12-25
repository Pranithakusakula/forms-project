import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "60 s"),
  prefix: "ratelimit",
});

export async function checkRateLimit(ip) {
  try {
    const { success } = await ratelimit.limit(ip);
    return success;
  } catch (err) {
    console.error("Rate limit check failed, allowing request:", err.message);
    return true;
  }
}

export default redis;
