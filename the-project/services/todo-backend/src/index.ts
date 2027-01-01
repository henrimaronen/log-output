import { app } from "./app.ts";
import { errorMessage, waitForDb } from "./db/pool.ts";
import { connectToNats } from "./messaging/nats.ts";

const PORT: number = Number(process.env.PORT ?? 3000);

app.listen(PORT, (): void => {
  console.log(`Server listening on port ${PORT}`);
});

connectToNats().catch((err: unknown): void => {
  console.error(`NATS connection failed: ${errorMessage(err)}`);
});

await waitForDb();
