import { env } from "../config/env";
import { indexerService } from "../modules/indexing/indexer.service";
import { createIntervalWorker } from "./createIntervalWorker";

createIntervalWorker("contract-event-indexer", env.INDEXER_POLL_INTERVAL_MS, () => indexerService.runOnce());
