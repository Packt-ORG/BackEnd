import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { escrowService } from "./escrow.service";

export const escrowRouter = Router();

escrowRouter.get(
  "/states",
  asyncHandler(async (_req, res) => {
    res.json({ data: await escrowService.listStates() });
  })
);

escrowRouter.post(
  "/monitor",
  asyncHandler(async (_req, res) => {
    res.status(202).json({ data: await escrowService.monitorOpenEscrows() });
  })
);
