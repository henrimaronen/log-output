import express, { type Express } from "express";
import { checkDbConnection, errorMessage } from "./db/pool.ts";
import { requestLogger } from "./middleware/request-logger.ts";
import { todosRouter } from "./routes/todos.routes.ts";

export const app: Express = express();

app.use(requestLogger);

app.use(express.json());
app.use(express.urlencoded());

let isHealthy: boolean = true;

app.post("/break", (_req, res): void => {
  isHealthy = false;
  console.error("App was broken on purpose");
  res.sendStatus(204);
});

app.get("/livez", (_req, res): void => {
  res.sendStatus(isHealthy ? 200 : 503);
});

app.get("/healthz", async (_req, res): Promise<void> => {
  if (!isHealthy) {
    res.sendStatus(503);
    return;
  }

  try {
    await checkDbConnection();
    res.sendStatus(200);
  } catch (err: unknown) {
    console.error(`Not ready: ${errorMessage(err)}`);
    res.sendStatus(503);
  }
});

app.use(todosRouter);
