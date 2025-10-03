// src/redisClient.ts
import { createClient } from "redis";
import dotenv from "dotenv";

dotenv.config();

export const redisClient = createClient({
  url: process.env.REDIS_URL,
});

export const redisSubscriber = redisClient.duplicate(); // here maked duplicate client for --> subscriptions

redisClient.on("error", (err) => console.error("Redis Client Error:", err));
redisSubscriber.on("error", (err) => console.error("Redis Subscriber Error:", err));

export async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.log("Connected to Redis (main client)");
  }

  if (!redisSubscriber.isOpen) {
    await redisSubscriber.connect();
    console.log("Connected to Redis (subscriber)");
  }
}
