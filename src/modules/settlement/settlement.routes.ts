import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { settlementService } from "./settlement.service";

export const settlementRouter = Router();

settlementRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json({ data: await settlementService.list() });
  })
);

settlementRouter.post(
  "/sync",
  asyncHandler(async (_req, res) => {
    res.status(202).json({ data: await settlementService.synchronizePending() });
  })
);
