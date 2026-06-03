import type { NextFunction, Request, Response } from "express";
import { redis } from "../infrastructure/redis/client";
import { AppError } from "./errors";
import { sha256 } from "../utils/idempotency";

const IDEMPOTENCY_TTL_SECONDS = 60 * 60 * 24;

export async function idempotencyMiddleware(req: Request, _res: Response, next: NextFunction) {
  const key = req.header("Idempotency-Key");
  if (!key || !["POST", "PUT", "PATCH"].includes(req.method)) {
    next();
    return;
  }

  const digest = sha256({ method: req.method, path: req.path, body: req.body });
  const redisKey = `idempotency:${req.method}:${req.path}:${key}`;
  const inserted = await redis.set(redisKey, digest, "EX", IDEMPOTENCY_TTL_SECONDS, "NX");
  if (!inserted) {
    const existing = await redis.get(redisKey);
    if (existing !== digest) {
      throw new AppError(409, "Idempotency key was already used with a different request", "IDEMPOTENCY_CONFLICT");
    }
  }

  next();
}
