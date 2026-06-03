import { Networks } from "@stellar/stellar-sdk";
import { env } from "./env";

export function networkPassphrase(): string {
  if (env.STELLAR_NETWORK_PASSPHRASE) {
    return env.STELLAR_NETWORK_PASSPHRASE;
  }

  switch (env.STELLAR_NETWORK) {
    case "mainnet":
      return Networks.PUBLIC;
    case "standalone":
      return "Standalone Network ; February 2017";
    case "futurenet":
      return Networks.FUTURENET;
    case "testnet":
    default:
      return Networks.TESTNET;
  }
}
