import { createServer } from "node:http";
import type { NatsConnection } from "@nats-io/transport-node";

export const startHealthServer = (nc: NatsConnection, port: number): void => {
  createServer(async (req, res): Promise<void> => {
    if (req.url === "/livez") {
      res.writeHead(nc.isClosed() ? 503 : 200).end();
      return;
    }

    if (req.url === "/healthz") {
      try {
        await nc.rtt();
        res.writeHead(200).end();
      } catch {
        res.writeHead(503).end();
      }
      return;
    }

    res.writeHead(404).end();
  }).listen(port, (): void => {
    console.log(`Health server listening on port ${port}`);
  });
};
