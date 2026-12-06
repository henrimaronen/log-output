import express, { type Express } from "express";
import { requestLogger } from "./middleware/request-logger.ts";
import { todosRouter } from "./routes/todos.routes.ts";

export const app: Express = express();

app.use(requestLogger);

app.use(express.json());
app.use(express.urlencoded());

app.get("/healthz", (_req, res): void => {
  res.sendStatus(200);
});

app.use(todosRouter);
