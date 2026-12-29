import type { Todo } from "../types/todo.ts";

const TODO_BACKEND_URL: string =
  process.env.TODO_BACKEND_URL ?? "http://localhost:3000";

export const getTodos = async (): Promise<Todo[]> => {
  const url: string = `${TODO_BACKEND_URL}/todos`;
  const response: Response = await fetch(url);
  if (!response.ok) {
    console.error(
      `Failed to fetch todos from ${url}: ${response.status} ${response.statusText}`,
    );
    throw new Error(`Todo fetch failed with status ${response.status}`);
  }
  return (await response.json()) as Todo[];
};

export const completeTodo = async (id: string): Promise<void> => {
  const url: string = `${TODO_BACKEND_URL}/todos/${encodeURIComponent(id)}`;
  const response: Response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed: true }),
  });
  if (!response.ok) {
    throw new Error(`Todo update failed with status ${response.status}`);
  }
};

export const breakBackend = async (): Promise<void> => {
  const url: string = `${TODO_BACKEND_URL}/break`;
  const response: Response = await fetch(url, { method: "POST" });
  if (!response.ok) {
    throw new Error(`Break request failed with status ${response.status}`);
  }
};
