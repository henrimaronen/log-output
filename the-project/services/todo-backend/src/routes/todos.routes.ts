import { Router } from "express";
import { publishTodo } from "../messaging/nats.ts";
import * as todoRepository from "../repositories/todo.repository.ts";
import type { Todo } from "../types/todo.ts";

const TODO_APP_URL: string = process.env.TODO_APP_URL ?? "http://localhost:9000";

export const MAX_TITLE_LENGTH: number = 140;

// 18 digits always fit in the BIGINT id column.
const TODO_ID_PATTERN: RegExp = /^[1-9]\d{0,17}$/;

export const todosRouter: Router = Router();

todosRouter.post("/todos", async (req, res): Promise<void> => {
  const title: unknown = req.body?.title;
  if (typeof title !== "string" || title.trim() === "") {
    res.status(400).json({ error: "title is required" });
    return;
  }

  if ([...title].length > MAX_TITLE_LENGTH) {
    res
      .status(400)
      .json({ error: `title must be at most ${MAX_TITLE_LENGTH} characters` });
    return;
  }

  const todo: Todo = await todoRepository.create(title);
  publishTodo("created", todo);
  res.redirect(TODO_APP_URL);
});

todosRouter.get("/todos", async (_req, res): Promise<void> => {
  const todos: Todo[] = await todoRepository.fetchAll();
  res.json(todos);
});

todosRouter.put("/todos/:id", async (req, res): Promise<void> => {
  const { id } = req.params;
  if (!TODO_ID_PATTERN.test(id)) {
    res.status(400).json({ error: "id must be a positive integer" });
    return;
  }

  const completed: unknown = req.body?.completed;
  if (typeof completed !== "boolean") {
    res.status(400).json({ error: "completed must be a boolean" });
    return;
  }

  const todo: Todo | undefined = await todoRepository.updateCompleted(
    id,
    completed,
  );
  if (todo === undefined) {
    res.status(404).json({ error: "todo not found" });
    return;
  }

  publishTodo("updated", todo);
  res.json(todo);
});
