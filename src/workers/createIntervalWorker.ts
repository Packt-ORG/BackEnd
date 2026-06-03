import { logger } from "../utils/logger";

export function createIntervalWorker(name: string, intervalMs: number, job: () => Promise<unknown>) {
  let running = false;

  async function tick() {
    if (running) return;
    running = true;
    try {
      await job();
    } catch (err) {
      logger.error({ err, worker: name }, "worker pass failed");
    } finally {
      running = false;
    }
  }

  void tick();
  const timer = setInterval(() => void tick(), intervalMs);

  process.on("SIGINT", () => {
    clearInterval(timer);
    process.exit(0);
  });
  process.on("SIGTERM", () => {
    clearInterval(timer);
    process.exit(0);
  });
}
