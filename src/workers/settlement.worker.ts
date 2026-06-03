import { env } from "../config/env";
import { settlementService } from "../modules/settlement/settlement.service";
import { createIntervalWorker } from "./createIntervalWorker";

createIntervalWorker("settlement-sync", env.SETTLEMENT_SYNC_INTERVAL_MS, () => settlementService.synchronizePending());
