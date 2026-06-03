import { EscrowStatus, PactState } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { sorobanRpc } from "../../infrastructure/stellar/sorobanRpc";
import { logger } from "../../utils/logger";

export class EscrowService {
  async monitorOpenEscrows(limit = 100): Promise<{ checked: number; markedExpired: number }> {
    const now = new Date();
    const escrows = await prisma.escrowState.findMany({
      where: {
        status: EscrowStatus.LOCKED,
        pact: { state: { in: [PactState.CREATED, PactState.ACCEPTED, PactState.SUBMITTED] } }
      },
      include: { pact: true },
      take: limit,
      orderBy: { updatedAt: "asc" }
    });

    let markedExpired = 0;
    await sorobanRpc.getLatestLedger().catch((err) => {
      logger.warn({ err }, "could not read latest ledger during escrow pass");
      return null;
    });

    for (const escrow of escrows) {
      if (escrow.pact.deadline < now && escrow.pact.state !== PactState.SUBMITTED) {
        await prisma.$transaction([
          prisma.pact.update({ where: { id: escrow.pactId }, data: { state: PactState.EXPIRED } }),
          prisma.escrowState.update({
            where: { id: escrow.id },
            data: { status: EscrowStatus.EXPIRED, lastCheckedAt: now }
          })
        ]);
        markedExpired += 1;
        continue;
      }

      await prisma.escrowState.update({
        where: { id: escrow.id },
        data: { lastCheckedAt: now }
      });
    }

    logger.info({ checked: escrows.length, markedExpired }, "escrow monitor pass complete");
    return { checked: escrows.length, markedExpired };
  }

  async listStates() {
    return prisma.escrowState.findMany({
      orderBy: { updatedAt: "desc" },
      include: { pact: true }
    });
  }
}

export const escrowService = new EscrowService();
