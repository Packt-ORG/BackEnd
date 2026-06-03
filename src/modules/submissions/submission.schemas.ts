import { z } from "zod";

export const createSubmissionSchema = z.object({
  submitterWallet: z.string().min(1),
  milestoneId: z.string().optional(),
  ipfsHash: z.string().min(1).optional(),
  metadataUri: z.string().url().optional(),
  proofRef: z.string().min(1),
  onChainIndex: z.coerce.number().int().min(0).optional(),
  txHash: z.string().optional()
});

export type CreateSubmissionInput = z.infer<typeof createSubmissionSchema>;
