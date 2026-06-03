import { describe, expect, it } from "vitest";
import { ExpiredPactService } from "../../src/modules/pact/expiredPact.service";

describe("ExpiredPactService", () => {
  it("is constructable for worker wiring", () => {
    expect(new ExpiredPactService()).toBeInstanceOf(ExpiredPactService);
  });
});
