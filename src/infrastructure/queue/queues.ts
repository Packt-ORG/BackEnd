import { Queue } from "bullmq";
import { env } from "../../config/env";

const connection = { url: env.REDIS_URL };

export const queues = {
  indexing: new Queue("pakct.indexing", { connection }),
  escrow: new Queue("pakct.escrow", { connection }),
  settlement: new Queue("pakct.settlement", { connection }),
  retry: new Queue("pakct.retry", { connection })
};

export type QueueName = keyof typeof queues;
