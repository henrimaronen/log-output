import express, { type Express } from "express";
import pg from "pg";

// Connection settings come from PGHOST, PGPORT, PGUSER, PGPASSWORD and PGDATABASE.
const pool = new pg.Pool();

export async function initDb(): Promise<void> {
  await pool.query(
    "CREATE TABLE IF NOT EXISTS pongs (id INT PRIMARY KEY, count INT NOT NULL)",
  );
  await pool.query(
    "INSERT INTO pongs (id, count) VALUES (1, 0) ON CONFLICT (id) DO NOTHING",
  );
}

export const app: Express = express();

app.get("/healthz", (_req, res): void => {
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
