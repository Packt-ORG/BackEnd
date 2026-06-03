import { describe, expect, it } from "vitest";
import { normalizePakctEvent } from "../../src/events/contractEvents";

describe("normalizePakctEvent", () => {
  it("normalizes pact_completed events", () => {
    const event = normalizePakctEvent({
      id: "evt-1",
      ledger: 10,
      txHash: "tx-1",
      contractId: "contract-1",
      topic: [{ sym: "pact_completed" }, { u64: "7" }],
      value: { vec: [{ str: "GEXECUTOR" }, { i128: "1000" }] }
    });

    expect(event).toMatchObject({
      id: "evt-1",
      type: "pact_completed",
      onChainPactId: 7n,
      actor: "GEXECUTOR",
      amount: "1000"
    });
  });
});
