import { Router } from "express";
import * as todoRepository from "../repositories/todo.repository.ts";
import type { Todo } from "../types/todo.ts";

const TODO_APP_URL: string = process.env.TODO_APP_URL ?? "http://localhost:9000";

export const todosRouter: Router = Router();

todosRouter.post("/todos", async (req, res): Promise<void> => {
  const title: unknown = req.body?.title;
  if (typeof title !== "string" || title.trim() === "") {
    res.status(400).json({ error: "title is required" });
    return;
  }
  await todoRepository.create(title);
  res.redirect(TODO_APP_URL);
});

todosRouter.get("/todos", async (_req, res): Promise<void> => {
  const todos: Todo[] = await todoRepository.fetchAll();
  res.json(todos);
});
