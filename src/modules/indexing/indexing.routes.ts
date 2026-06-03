import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { indexerService } from "./indexer.service";

export const indexingRouter = Router();

indexingRouter.get(
  "/status",
  asyncHandler(async (_req, res) => {
    res.json({ data: await indexerService.status() });
  })
);

indexingRouter.post(
  "/run",
  asyncHandler(async (_req, res) => {
    res.status(202).json({ data: await indexerService.runOnce() });
  })
);
