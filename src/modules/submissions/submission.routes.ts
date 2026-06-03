import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { validateBody } from "../../middleware/validate";
import { createSubmissionSchema } from "./submission.schemas";
import { submissionService } from "./submission.service";

export const submissionRouter = Router({ mergeParams: true });

function routeParam(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

submissionRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json({ data: await submissionService.listForPact(routeParam(req.params.pactId)) });
  })
);

submissionRouter.post(
  "/",
  validateBody(createSubmissionSchema),
  asyncHandler(async (req, res) => {
    const submission = await submissionService.create(routeParam(req.params.pactId), req.body);
    res.status(201).json({ data: submission });
  })
);
