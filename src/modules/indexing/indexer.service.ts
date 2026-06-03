import { prisma } from "../../database/prisma";
import { pakctContract } from "../../infrastructure/stellar/contracts";
import { sorobanRpc } from "../../infrastructure/stellar/sorobanRpc";
import { normalizePakctEvent } from "../../events/contractEvents";
import { eventProcessor } from "../../events/eventProcessor";
import { logger } from "../../utils/logger";

export class IndexerService {
  private readonly cursorName = "pakct-contract-events";

  async runOnce(): Promise<{ processed: number; cursor?: string }> {
    const cursor = await prisma.indexerCursor.upsert({
      where: {
        contractId_name: {
          contractId: pakctContract.id,
          name: this.cursorName
        }
      },
      create: {
        contractId: pakctContract.id,
        name: this.cursorName
      },
      update: {}
    });

    const response = await sorobanRpc.getEvents({
      contractIds: [pakctContract.id],
      cursor: cursor.cursor,
      startLedger: cursor.lastLedger ? cursor.lastLedger + 1 : undefined,
      limit: 100
    });

    let processed = 0;
    let lastLedger = cursor.lastLedger ?? undefined;

    for (const rawEvent of response.events) {
      const normalized = normalizePakctEvent(rawEvent);
      if (!normalized) continue;
      await eventProcessor.process(normalized);
      processed += 1;
      lastLedger = Math.max(lastLedger ?? rawEvent.ledger, rawEvent.ledger);
    }

    await prisma.indexerCursor.update({
      where: {
        contractId_name: {
          contractId: pakctContract.id,
          name: this.cursorName
        }
      },
      data: {
        cursor: response.cursor ?? cursor.cursor,
        lastLedger
      }
    });

    logger.info({ processed, cursor: response.cursor }, "contract event indexing pass complete");
    return { processed, cursor: response.cursor };
  }

  async status() {
    return prisma.indexerCursor.findUnique({
      where: {
        contractId_name: {
          contractId: pakctContract.id,
          name: this.cursorName
        }
      }
    });
  }
}

export const indexerService = new IndexerService();
