import { Prisma, PactState, SettlementStatus, SettlementType, EscrowStatus } from "@prisma/client";
import { prisma } from "../database/prisma";
import type { NormalizedPakctEvent } from "./contractEvents";

export class EventProcessor {
  async process(event: NormalizedPakctEvent): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.indexedEvent.findUnique({ where: { eventId: event.id } });
      if (existing) {
        await tx.indexedEvent.update({
          where: { eventId: event.id },
          data: { replayCount: { increment: 1 } }
        });
        return;
      }

      const pact = event.onChainPactId
        ? await tx.pact.findUnique({ where: { onChainPactId: event.onChainPactId } })
        : null;

      await tx.indexedEvent.create({
        data: {
          eventId: event.id,
          contractId: event.contractId,
          type: event.type,
          ledger: event.ledger,
          txHash: event.txHash,
          topic: event.raw.topic as Prisma.InputJsonValue,
          payload: event.raw.value as Prisma.InputJsonValue,
          normalized: sanitizeEvent(event) as Prisma.InputJsonValue,
          pactId: pact?.id
        }
      });

      if (!pact) return;

      if (event.type === "pact_accepted") {
        await tx.pact.update({
          where: { id: pact.id },
          data: { state: PactState.ACCEPTED, acceptedAt: new Date() }
        });
      }

      if (event.type === "work_submitted") {
        await tx.pact.update({ where: { id: pact.id }, data: { state: PactState.SUBMITTED } });
      }

      if (event.type === "pact_completed") {
        await tx.pact.update({
          where: { id: pact.id },
          data: { state: PactState.COMPLETED, completedAt: new Date() }
        });
        await tx.escrowState.updateMany({
          where: { pactId: pact.id },
          data: {
            status: EscrowStatus.RELEASED,
            releasedAmount: pact.totalAmount,
            lastTxHash: event.txHash,
            lastCheckedAt: new Date()
          }
        });
        await tx.settlement.create({
          data: {
            pactId: pact.id,
            type: SettlementType.RELEASE,
            status: SettlementStatus.CONFIRMED,
            amount: event.amount ?? pact.totalAmount,
            tokenAddress: pact.tokenAddress,
            txHash: event.txHash,
            ledger: event.ledger,
            confirmedAt: new Date()
          }
        });
      }

      if (event.type === "refund_processed") {
        await tx.pact.update({ where: { id: pact.id }, data: { state: PactState.REFUNDED } });
        await tx.escrowState.updateMany({
          where: { pactId: pact.id },
          data: {
            status: EscrowStatus.REFUNDED,
            refundedAmount: event.amount ?? pact.totalAmount,
            lastTxHash: event.txHash,
            lastCheckedAt: new Date()
          }
        });
        await tx.settlement.create({
          data: {
            pactId: pact.id,
            type: SettlementType.REFUND,
            status: SettlementStatus.CONFIRMED,
            amount: event.amount ?? pact.totalAmount,
            tokenAddress: pact.tokenAddress,
            txHash: event.txHash,
            ledger: event.ledger,
            confirmedAt: new Date()
          }
        });
      }
    });
  }
}

function sanitizeEvent(event: NormalizedPakctEvent) {
  return {
    ...event,
    onChainPactId: event.onChainPactId?.toString(),
    raw: undefined
  };
}

export const eventProcessor = new EventProcessor();
