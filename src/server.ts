import { createServer } from "http";
import { createApp } from "./app";
import { env } from "./config/env";
import { disconnectPrisma } from "./database/prisma";
import { disconnectRedis } from "./infrastructure/redis/client";
import { logger } from "./utils/logger";

const app = createApp();
const server = createServer(app);

server.listen(env.API_PORT, () => {
  logger.info({ port: env.API_PORT }, "pakct backend listening");
});

async function shutdown(signal: string) {
  logger.info({ signal }, "shutting down pakct backend");
  server.close(async () => {
    await disconnectPrisma();
    await disconnectRedis();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
