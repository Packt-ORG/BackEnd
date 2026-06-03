import { env } from "../config/env";
import { expiredPactService } from "../modules/pact/expiredPact.service";
import { createIntervalWorker } from "./createIntervalWorker";

createIntervalWorker("expired-pact-scanner", env.EXPIRED_PACT_SCAN_INTERVAL_MS, () => expiredPactService.scan());
