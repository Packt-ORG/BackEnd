import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { validateBody, validateQuery } from "../../middleware/validate";
import { createPactSchema, listPactsSchema, updatePactMetadataSchema } from "./pact.schemas";
import { pactService } from "./pact.service";

export const pactRouter = Router();

function routeParam(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

pactRouter.get(
  "/",
  validateQuery(listPactsSchema),
  asyncHandler(async (req, res) => {
    res.json(await pactService.list(req.query as never));
  })
);

pactRouter.post(
  "/",
  validateBody(createPactSchema),
  asyncHandler(async (req, res) => {
    const pact = await pactService.create(req.body);
    res.status(201).json({ data: pact });
  })
);

pactRouter.get(
  "/participants/:walletAddress/activity",
  asyncHandler(async (req, res) => {
    res.json({ data: await pactService.participantActivity(routeParam(req.params.walletAddress)) });
  })
);

pactRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    res.json({ data: await pactService.get(routeParam(req.params.id)) });
  })
);

pactRouter.patch(
  "/:id/metadata",
  validateBody(updatePactMetadataSchema),
  asyncHandler(async (req, res) => {
    res.json({ data: await pactService.updateMetadata(routeParam(req.params.id), req.body) });
  })
);

pactRouter.get(
  "/:id/settlements",
  asyncHandler(async (req, res) => {
    res.json({ data: await pactService.settlementHistory(routeParam(req.params.id)) });
  })
);
