import { app } from "./app.ts";
import { waitForDb } from "./db/pool.ts";

const PORT: number = Number(process.env.PORT ?? 3000);

await waitForDb();

app.listen(PORT, (): void => {
  console.log(`Server listening on port ${PORT}`);
});
