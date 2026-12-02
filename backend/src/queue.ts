import 'dotenv/config'
import { Queue } from 'bullmq'
export const QUEUE_NAME = "minio-object-events"
export const SSE_CHANNEL = "sse-events"
import { Redis } from "ioredis";

export const client = new Redis({
  host: process.env.VALKEY_HOST || "127.0.0.1",
  port: Number(process.env.VALKEY_PORT || 6379),
  maxRetriesPerRequest: null,
});

export const minioEventsQueue = new Queue(QUEUE_NAME, {
    connection: client,
    defaultJobOptions: {
        attempts: 5,
        backoff: {
            type: "exponential",
            delay: 2000
        },
        removeOnComplete: 1000,
        removeOnFail: 5000
    }
})