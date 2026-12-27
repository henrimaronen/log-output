import { setTimeout as sleep } from "node:timers/promises";
import express, { type Express } from "express";
import pg from "pg";

// Connection settings come from PGHOST, PGPORT, PGUSER, PGPASSWORD and PGDATABASE.
const pool = new pg.Pool({ connectionTimeoutMillis: 2000 });

pool.on("error", (err: Error): void => {
  console.error("Lost database connection:", err.message);
});

async function initDb(): Promise<void> {
  await pool.query(
    "CREATE TABLE IF NOT EXISTS pongs (id INT PRIMARY KEY, count INT NOT NULL)",
  );
  await pool.query(
    "INSERT INTO pongs (id, count) VALUES (1, 0) ON CONFLICT (id) DO NOTHING",
  );
}

export async function initDbWithRetry(): Promise<void> {
  while (true) {
    try {
      await initDb();
      return;
    } catch (err) {
      console.error("Database init failed, retrying:", err);
      await sleep(2000);
    }
  }
}

export const app: Express = express();

app.get("/healthz", async (_req, res): Promise<void> => {
  await pool.query("SELECT count FROM pongs WHERE id = 1");
  res.sendStatus(200);
});

app.get(["/", "/pingpong"], async (_req, res): Promise<void> => {
  const { rows } = await pool.query<{ previous: number }>(
    "UPDATE pongs SET count = count + 1 WHERE id = 1 RETURNING count - 1 AS previous",
  );
  res.type("text/plain").send(`pong ${rows[0]?.previous}`);
});

app.get("/pings", async (_req, res): Promise<void> => {
  const { rows } = await pool.query<{ count: number }>(
    "SELECT count FROM pongs WHERE id = 1",
  );
  res.json({ pings: rows[0]?.count });
});
