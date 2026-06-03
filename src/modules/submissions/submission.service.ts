import { PactState } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { AppError } from "../../middleware/errors";
import { getOrCreateUser } from "../../services/userService";
import type { CreateSubmissionInput } from "./submission.schemas";

export class SubmissionService {
  async create(pactId: string, input: CreateSubmissionInput) {
    const pact = await prisma.pact.findUnique({ where: { id: pactId } });
    if (!pact) throw new AppError(404, "Pact not found", "PACT_NOT_FOUND");
    const terminalStates: PactState[] = [PactState.COMPLETED, PactState.REFUNDED, PactState.CANCELLED];
    if (terminalStates.includes(pact.state)) {
      throw new AppError(409, "Cannot submit work to a terminal pact", "PACT_TERMINAL");
    }

    const submitter = await getOrCreateUser(input.submitterWallet);
    return prisma.$transaction(async (tx) => {
      const submission = await tx.submission.create({
        data: {
          pactId,
          milestoneId: input.milestoneId,
          submitterId: submitter.id,
          ipfsHash: input.ipfsHash,
          metadataUri: input.metadataUri,
          proofRef: input.proofRef,
          onChainIndex: input.onChainIndex,
          txHash: input.txHash
        },
        include: { submitter: true, milestone: true }
      });

      await tx.pact.update({ where: { id: pactId }, data: { state: PactState.SUBMITTED } });
      return submission;
    });
  }

  async listForPact(pactId: string) {
    return prisma.submission.findMany({
      where: { pactId },
      orderBy: { submittedAt: "desc" },
      include: { submitter: true, milestone: true }
    });
  }
}

export const submissionService = new SubmissionService();
