import type { SorobanEvent } from "../infrastructure/stellar/sorobanRpc";

export const PAKCT_EVENT_TYPES = [
  "pact_created",
  "pact_accepted",
  "work_submitted",
  "pact_completed",
  "refund_processed",
  "dispute_opened"
] as const;

export type PakctEventType = (typeof PAKCT_EVENT_TYPES)[number];

export type NormalizedPakctEvent = {
  id: string;
  type: PakctEventType;
  contractId: string;
  ledger: number;
  txHash: string;
  onChainPactId?: bigint;
  actor?: string;
  tokenAddress?: string;
  amount?: string;
  proofRef?: string;
  submissionIndex?: number;
  evidenceUri?: string;
  raw: SorobanEvent;
};

function unwrapScVal(value: unknown): unknown {
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if ("sym" in record) return record.sym;
    if ("u64" in record) return BigInt(String(record.u64));
    if ("i128" in record) return String(record.i128);
    if ("str" in record) return record.str;
    if ("address" in record) return JSON.stringify(record.address);
    if ("vec" in record && Array.isArray(record.vec)) return record.vec.map(unwrapScVal);
  }
  return value;
}

export function normalizePakctEvent(event: SorobanEvent): NormalizedPakctEvent | null {
  const topic = event.topic.map(unwrapScVal);
  const type = topic.find((value): value is PakctEventType =>
    typeof value === "string" && PAKCT_EVENT_TYPES.includes(value as PakctEventType)
  );

  if (!type) return null;

  const pactTopic = topic.find((value) => typeof value === "bigint");
  const payload = unwrapScVal(event.value);
  const payloadItems = Array.isArray(payload) ? payload : [payload];

  const normalized: NormalizedPakctEvent = {
    id: event.id,
    type,
    contractId: event.contractId,
    ledger: event.ledger,
    txHash: event.txHash,
    onChainPactId: pactTopic,
    raw: event
  };

  switch (type) {
    case "pact_created":
      normalized.actor = String(payloadItems[0] ?? "");
      normalized.tokenAddress = String(payloadItems[1] ?? "");
      normalized.amount = String(payloadItems[2] ?? "0");
      break;
    case "pact_accepted":
      normalized.actor = String(payloadItems[0] ?? "");
      break;
    case "work_submitted":
      normalized.submissionIndex = typeof topic[2] === "bigint" ? Number(topic[2]) : undefined;
      normalized.actor = String(payloadItems[0] ?? "");
      normalized.proofRef = String(payloadItems[1] ?? "");
      break;
    case "pact_completed":
      normalized.actor = String(payloadItems[0] ?? "");
      normalized.amount = String(payloadItems[1] ?? "0");
      break;
    case "refund_processed":
      normalized.actor = String(payloadItems[0] ?? "");
      normalized.amount = String(payloadItems[1] ?? "0");
      break;
    case "dispute_opened":
      normalized.actor = String(payloadItems[0] ?? "");
      normalized.evidenceUri = String(payloadItems[1] ?? "");
      break;
  }

  return normalized;
}
