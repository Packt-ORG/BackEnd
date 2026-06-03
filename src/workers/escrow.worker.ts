import { env } from "../config/env";
import { escrowService } from "../modules/escrow/escrow.service";
import { createIntervalWorker } from "./createIntervalWorker";

createIntervalWorker("escrow-monitor", env.ESCROW_MONITOR_INTERVAL_MS, () => escrowService.monitorOpenEscrows());
