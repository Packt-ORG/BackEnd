import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().default("redis://localhost:6379"),
  SOROBAN_RPC_URL: z.string().url(),
  STELLAR_NETWORK: z.enum(["testnet", "mainnet", "futurenet", "standalone"]).default("testnet"),
  STELLAR_NETWORK_PASSPHRASE: z.string().min(1).optional(),
  PAKCT_CONTRACT_ID: z.string().min(1),
  INDEXER_POLL_INTERVAL_MS: z.coerce.number().int().positive().default(10000),
  ESCROW_MONITOR_INTERVAL_MS: z.coerce.number().int().positive().default(30000),
  SETTLEMENT_SYNC_INTERVAL_MS: z.coerce.number().int().positive().default(30000),
  EXPIRED_PACT_SCAN_INTERVAL_MS: z.coerce.number().int().positive().default(60000),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),
  LOG_LEVEL: z.string().default("info")
});

export const env = envSchema.parse(process.env);

export type AppEnv = typeof env;
