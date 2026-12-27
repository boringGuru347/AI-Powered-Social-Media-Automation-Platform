import crypto from "crypto";
import redis from "../config/redis.js";

const RELEASE_LOCK_SCRIPT = `
  if redis.call("get", KEYS[1]) == ARGV[1] then
    return redis.call("del", KEYS[1])
  else
    return 0
  end
`;

export async function acquirePostLock(postId, ttlMs = 30000) {
  const key = `lock:post:${postId}`;
  const token = crypto.randomUUID();

  const result = await redis.set(key, token, "PX", ttlMs, "NX");
  if (result !== "OK") {
    return null;
  }

  return token;
}

export async function releasePostLock(postId, token) {
  const key = `lock:post:${postId}`;
  await redis.eval(RELEASE_LOCK_SCRIPT, 1, key, token);
}
