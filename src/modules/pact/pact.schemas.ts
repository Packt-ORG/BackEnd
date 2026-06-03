import { PactState } from "@prisma/client";
import { z } from "zod";
import { paginationSchema } from "../../utils/pagination";

export const createPactSchema = z.object({
  onChainPactId: z.coerce.bigint().optional(),
  contractId: z.string().min(1),
  title: z.string().min(1).max(160),
  description: z.string().max(2000).optional(),
  metadataUri: z.string().url().optional(),
  initiatorWallet: z.string().min(1),
  executorWallet: z.string().min(1).optional(),
  tokenAddress: z.string().min(1),
  totalAmount: z.string().regex(/^\d+(\.\d+)?$/),
  deadline: z.coerce.date(),
  sourceLedger: z.coerce.number().int().positive().optional(),
  sourceTxHash: z.string().optional(),
  milestones: z
    .array(
      z.object({
        index: z.coerce.number().int().min(0),
        amount: z.string().regex(/^\d+(\.\d+)?$/),
        deadline: z.coerce.date(),
        metadataUri: z.string().url().optional()
      })
    )
    .default([])
});

export const listPactsSchema = paginationSchema.extend({
  state: z.nativeEnum(PactState).optional(),
  participant: z.string().optional(),
  contractId: z.string().optional()
});

export const updatePactMetadataSchema = z.object({
  title: z.string().min(1).max(160).optional(),
  description: z.string().max(2000).optional(),
  metadataUri: z.string().url().optional()
});

export type CreatePactInput = z.infer<typeof createPactSchema>;
export type ListPactsInput = z.infer<typeof listPactsSchema>;
export type UpdatePactMetadataInput = z.infer<typeof updatePactMetadataSchema>;
