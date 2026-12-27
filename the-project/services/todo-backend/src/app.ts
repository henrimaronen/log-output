import express, { type Express } from "express";
import { checkDbConnection, errorMessage } from "./db/pool.ts";
import { requestLogger } from "./middleware/request-logger.ts";
import { todosRouter } from "./routes/todos.routes.ts";

export const app: Express = express();

app.use(requestLogger);

app.use(express.json());
app.use(express.urlencoded());

app.get("/healthz", async (_req, res): Promise<void> => {
  try {
    await checkDbConnection();
    res.sendStatus(200);
  } catch (err: unknown) {
    console.error(`Not ready: ${errorMessage(err)}`);
    res.sendStatus(503);
  }
});

app.use(todosRouter);
