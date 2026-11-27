import { IndexerService } from "../../frontend/lib/backend/indexer.service";
import { LoggerService } from "../../frontend/lib/backend/logger.service";

/**
 * DSM COIN BLOCKCHAIN EVENT LISTENER & PERSISTENCE WORKER
 * Periodically polls BSC RPC, tracks checkpoints in database,
 * and idempotently indexes and reconciles state for all 4 DSM contracts.
 */
async function startWorker() {
  console.log("===============================================================");
  console.log("       DSM COIN DATABASE-BACKED BLOCKCHAIN INDEXER             ");
  console.log("===============================================================");

  const intervalMs = Number(process.env.INDEXER_INTERVAL_MS || 15_000);

  const runCycle = async () => {
    try {
      const result = await IndexerService.sync();
      if (result.indexedCount > 0) {
        LoggerService.info(`Indexer processed ${result.indexedCount} events up to block #${result.lastBlock}`);
      }
    } catch (err) {
      LoggerService.error("Indexer polling cycle failed", err);
    }
  };

  await runCycle();
  setInterval(runCycle, intervalMs);
}

if (require.main === module) {
  startWorker().catch((err) => {
    console.error("Fatal worker error:", err);
    process.exit(1);
  });
}

export { startWorker };
