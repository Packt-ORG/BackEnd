import { SettlementStatus } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { sorobanRpc } from "../../infrastructure/stellar/sorobanRpc";
import { logger } from "../../utils/logger";

export class SettlementService {
  async synchronizePending(limit = 100): Promise<{ checked: number }> {
    const pending = await prisma.settlement.findMany({
      where: { status: SettlementStatus.PENDING },
      take: limit,
      orderBy: { observedAt: "asc" }
    });

    await sorobanRpc.getLatestLedger().catch((err) => {
      logger.warn({ err }, "could not read latest ledger during settlement sync");
      return null;
    });

    return { checked: pending.length };
  }

  async list(limit = 100) {
    return prisma.settlement.findMany({
      take: limit,
      orderBy: { observedAt: "desc" },
      include: { pact: true, beneficiary: true, milestone: true }
    });
  }
}

export const settlementService = new SettlementService();
