import { setTimeout as sleep } from "node:timers/promises";
import pg from "pg";

const DB_CONNECT_RETRY_DELAY_MS: number = Number(
  process.env.DB_CONNECT_RETRY_DELAY_MS ?? 3000,
);

export const pool: pg.Pool = new pg.Pool({
  connectionTimeoutMillis: 5000,
});

pool.on("error", (err: Error): void => {
  console.error(`Idle Postgres client error: ${err.message}`);
});

const errorMessage = (err: unknown): string =>
  err instanceof Error ? err.message : String(err);

export const waitForDb = async (): Promise<void> => {
  for (let attempt: number = 1; ; attempt++) {
    try {
      await pool.query("SELECT 1");
      console.log("Database ready");
      return;
    } catch (err: unknown) {
      console.error(
        `Database connection attempt ${attempt} failed: ${errorMessage(err)}. Retrying in ${DB_CONNECT_RETRY_DELAY_MS} ms`,
      );
      await sleep(DB_CONNECT_RETRY_DELAY_MS);
    }
  }
};
