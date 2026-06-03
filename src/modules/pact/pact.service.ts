import { ParticipantRole, Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { AppError } from "../../middleware/errors";
import { paginate } from "../../utils/pagination";
import { getOrCreateUser } from "../../services/userService";
import type { CreatePactInput, ListPactsInput, UpdatePactMetadataInput } from "./pact.schemas";

export class PactService {
  async create(input: CreatePactInput) {
    const initiator = await getOrCreateUser(input.initiatorWallet);
    const executor = input.executorWallet ? await getOrCreateUser(input.executorWallet) : null;

    return prisma.$transaction(async (tx) => {
      const pact = await tx.pact.create({
        data: {
          onChainPactId: input.onChainPactId,
          contractId: input.contractId,
          title: input.title,
          description: input.description,
          metadataUri: input.metadataUri,
          initiatorId: initiator.id,
          executorId: executor?.id,
          tokenAddress: input.tokenAddress,
          totalAmount: input.totalAmount,
          deadline: input.deadline,
          sourceLedger: input.sourceLedger,
          sourceTxHash: input.sourceTxHash,
          participants: {
            create: [
              { userId: initiator.id, role: ParticipantRole.INITIATOR },
              ...(executor ? [{ userId: executor.id, role: ParticipantRole.EXECUTOR }] : [])
            ]
          },
          milestones: {
            create: input.milestones.map((milestone) => ({
              index: milestone.index,
              amount: milestone.amount,
              deadline: milestone.deadline,
              metadataUri: milestone.metadataUri
            }))
          },
          escrowState: {
            create: {
              lockedAmount: input.totalAmount,
              tokenAddress: input.tokenAddress
            }
          }
        },
        include: pactInclude
      });

      return pact;
    });
  }

  async list(input: ListPactsInput) {
    const where: Prisma.PactWhereInput = {
      state: input.state,
      contractId: input.contractId,
      OR: input.participant
        ? [
            { initiator: { walletAddress: input.participant } },
            { executor: { walletAddress: input.participant } },
            { participants: { some: { user: { walletAddress: input.participant } } } }
          ]
        : undefined
    };

    const rows = await prisma.pact.findMany({
      where,
      take: input.limit + 1,
      cursor: input.cursor ? { id: input.cursor } : undefined,
      skip: input.cursor ? 1 : 0,
      orderBy: { createdAt: "desc" },
      include: pactInclude
    });

    return paginate(rows, input.limit);
  }

  async get(id: string) {
    const pact = await prisma.pact.findUnique({ where: { id }, include: pactInclude });
    if (!pact) throw new AppError(404, "Pact not found", "PACT_NOT_FOUND");
    return pact;
  }

  async updateMetadata(id: string, input: UpdatePactMetadataInput) {
    await this.get(id);
    return prisma.pact.update({
      where: { id },
      data: input,
      include: pactInclude
    });
  }

  async participantActivity(walletAddress: string, limit = 25) {
    return prisma.pactParticipant.findMany({
      where: { user: { walletAddress } },
      take: limit,
      orderBy: { joinedAt: "desc" },
      include: {
        user: true,
        pact: {
          include: {
            initiator: true,
            executor: true,
            settlements: { orderBy: { observedAt: "desc" }, take: 5 },
            submissions: { orderBy: { submittedAt: "desc" }, take: 5 }
          }
        }
      }
    });
  }

  async settlementHistory(id: string) {
    await this.get(id);
    return prisma.settlement.findMany({
      where: { pactId: id },
      orderBy: { observedAt: "desc" },
      include: { beneficiary: true, milestone: true }
    });
  }
}

const pactInclude = {
  initiator: true,
  executor: true,
  milestones: { orderBy: { index: "asc" } },
  escrowState: true,
  submissions: { orderBy: { submittedAt: "desc" }, take: 10 },
  settlements: { orderBy: { observedAt: "desc" }, take: 10 }
} satisfies Prisma.PactInclude;

export const pactService = new PactService();
