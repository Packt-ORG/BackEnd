import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { logger } from "./utils/logger";
import { errorHandler, notFoundHandler } from "./middleware/errors";
import { idempotencyMiddleware } from "./middleware/idempotency";
import { healthRouter } from "./modules/health/health.routes";
import { pactRouter } from "./modules/pact/pact.routes";
import { submissionRouter } from "./modules/submissions/submission.routes";
import { indexingRouter } from "./modules/indexing/indexing.routes";
import { escrowRouter } from "./modules/escrow/escrow.routes";
import { settlementRouter } from "./modules/settlement/settlement.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { openApiSpec } from "./modules/openapi";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));
  app.use(
    pinoHttp({
      logger,
      customLogLevel: (_req, res, err) => {
        if (err || res.statusCode >= 500) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
      }
    })
  );
  app.use(
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      limit: env.RATE_LIMIT_MAX,
      standardHeaders: true,
      legacyHeaders: false
    })
  );
  app.use(idempotencyMiddleware);

  app.use("/health", healthRouter);
  app.get("/api/v1/openapi.json", (_req, res) => res.json(openApiSpec));
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/pacts/:pactId/submissions", submissionRouter);
  app.use("/api/v1/pacts", pactRouter);
  app.use("/api/v1/indexing", indexingRouter);
  app.use("/api/v1/escrow", escrowRouter);
  app.use("/api/v1/settlements", settlementRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
