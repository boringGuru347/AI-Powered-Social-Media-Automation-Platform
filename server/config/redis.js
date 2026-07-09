import IORedis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const connection = process.env.REDIS_URL
  ? new IORedis(process.env.REDIS_URL, {
      maxRetriesPerRequest: null,
    })
  : new IORedis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: null,
    });

connection.on("connect", () => {
  console.log("✅ Connected to Redis");
});

connection.on("error", (err) => {
  console.error("Redis Error:", err);
});

export default connection;