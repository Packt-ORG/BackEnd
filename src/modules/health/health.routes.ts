import { Router } from "express";
import { prisma } from "../../database/prisma";
import { redis } from "../../infrastructure/redis/client";
import { sorobanRpc } from "../../infrastructure/stellar/sorobanRpc";
import { asyncHandler } from "../../utils/asyncHandler";

export const healthRouter = Router();

healthRouter.get("/live", (_req, res) => {
  res.json({ status: "ok" });
});

healthRouter.get(
  "/ready",
  asyncHandler(async (_req, res) => {
    const checks = await Promise.allSettled([
      prisma.$queryRaw`SELECT 1`,
      redis.ping(),
      sorobanRpc.getLatestLedger()
    ]);

    const ready = checks.every((check) => check.status === "fulfilled");
    res.status(ready ? 200 : 503).json({
      status: ready ? "ready" : "degraded",
      checks: {
        database: checks[0].status,
        redis: checks[1].status,
        sorobanRpc: checks[2].status
      }
    });
  })
);
