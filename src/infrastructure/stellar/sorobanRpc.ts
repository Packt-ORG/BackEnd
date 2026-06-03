import { env } from "../../config/env";
import { logger } from "../../utils/logger";
import { randomUUID } from "crypto";

export type SorobanEvent = {
  id: string;
  pagingToken?: string;
  ledger: number;
  txHash: string;
  contractId: string;
  topic: unknown[];
  value: unknown;
};

type JsonRpcResponse<T> = {
  result?: T;
  error?: { code: number; message: string; data?: unknown };
};

export class SorobanRpcClient {
  constructor(private readonly rpcUrl = env.SOROBAN_RPC_URL) {}

  async getLatestLedger(): Promise<number> {
    const response = await this.call<{ sequence: number }>("getLatestLedger", {});
    return response.sequence;
  }

  async getEvents(params: {
    contractIds: string[];
    cursor?: string | null;
    startLedger?: number;
    limit?: number;
  }): Promise<{ cursor?: string; events: SorobanEvent[] }> {
    const filters = params.contractIds.map((contractId) => ({
      type: "contract",
      contractIds: [contractId]
    }));

    const response = await this.call<{
      latestLedger: number;
      cursor?: string;
      events?: Array<{
        id?: string;
        pagingToken?: string;
        ledger: number;
        txHash: string;
        contractId: string;
        topic: unknown[];
        value: unknown;
      }>;
    }>("getEvents", {
      startLedger: params.cursor ? undefined : params.startLedger,
      cursor: params.cursor ?? undefined,
      filters,
      pagination: { limit: params.limit ?? 100 }
    });

    return {
      cursor: response.cursor,
      events: (response.events ?? []).map((event) => ({
        id: event.id ?? event.pagingToken ?? `${event.txHash}:${event.ledger}:${JSON.stringify(event.topic)}`,
        pagingToken: event.pagingToken,
        ledger: event.ledger,
        txHash: event.txHash,
        contractId: event.contractId,
        topic: event.topic,
        value: event.value
      }))
    };
  }

  async call<T>(method: string, params: unknown): Promise<T> {
    const response = await fetch(this.rpcUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: randomUUID(),
        method,
        params
      })
    });

    if (!response.ok) {
      throw new Error(`Soroban RPC HTTP ${response.status}`);
    }

    const payload = (await response.json()) as JsonRpcResponse<T>;
    if (payload.error) {
      logger.warn({ method, error: payload.error }, "soroban rpc returned error");
      throw new Error(`Soroban RPC ${payload.error.code}: ${payload.error.message}`);
    }

    if (!payload.result) {
      throw new Error(`Soroban RPC ${method} returned no result`);
    }

    return payload.result;
  }
}

export const sorobanRpc = new SorobanRpcClient();
