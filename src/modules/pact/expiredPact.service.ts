import { PactState, EscrowStatus } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { logger } from "../../utils/logger";

export class ExpiredPactService {
  async scan(limit = 100): Promise<{ expired: number }> {
    const now = new Date();
    const pacts = await prisma.pact.findMany({
      where: {
        deadline: { lt: now },
        state: { in: [PactState.CREATED, PactState.ACCEPTED] }
      },
      take: limit,
      orderBy: { deadline: "asc" }
    });

    for (const pact of pacts) {
      await prisma.$transaction([
        prisma.pact.update({ where: { id: pact.id }, data: { state: PactState.EXPIRED } }),
        prisma.escrowState.updateMany({
          where: { pactId: pact.id },
          data: { status: EscrowStatus.EXPIRED, lastCheckedAt: now }
        })
      ]);
    }

    logger.info({ expired: pacts.length }, "expired pact scan complete");
    return { expired: pacts.length };
  }
}

export const expiredPactService = new ExpiredPactService();
